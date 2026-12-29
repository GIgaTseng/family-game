"""Tetris T-Spin 線上對戰的配對伺服器。

瀏覽器各自跑自己的遊戲，這裡只負責配對、轉送攻擊與盤面、判定勝負。
資料都在記憶體裡，不儲存任何東西。

瀏覽器 → 伺服器：join{name}、leave、attack{lines}、board{cells}、lost
伺服器 → 瀏覽器：waiting、matched{opponent, seed}、garbage{lines}、board{cells}、
                 result{win, reason}（reason：topout、left、stalled）
"""

import asyncio
import json
import logging
import os
import re
import secrets
import time
import unicodedata

from websockets.asyncio.server import broadcast, serve
from websockets.exceptions import ConnectionClosed

HOST = "127.0.0.1"
PORT = int(os.environ.get("PORT", "8090"))
ORIGINS = os.environ.get("ORIGINS", "https://familygame.app,https://www.familygame.app").split(",")
MAX_PLAYERS = 200
MAX_NAME = 12
MAX_ATTACK = 20
MAX_MESSAGES_PER_SECOND = 40
STALL_SECONDS = 10  # 對戰中這麼久沒有任何訊息（例如切到別的 App）就判輸
START_GRACE = 5     # 開場倒數期間不算
BOARD = re.compile(r"[.IJLOSTZG]{200}")

log = logging.getLogger("tetris")


class Player:
    def __init__(self, ws):
        self.ws = ws
        self.name = ""
        self.opponent = None
        self.last_seen = 0.0

    def send(self, kind, **data):
        # broadcast 不會等待對方收完，一個慢的連線不會拖住另一位玩家
        broadcast([self.ws], json.dumps({"type": kind, **data}, ensure_ascii=False))


class Lobby:
    def __init__(self):
        self.players = set()
        self.waiting = None

    def join(self, player, name):
        if player.opponent or self.waiting is player:
            return
        player.name = clean_name(name)
        if self.waiting is None:
            self.waiting = player
            player.send("waiting")
            return
        other, self.waiting = self.waiting, None
        player.opponent, other.opponent = other, player
        seed = secrets.randbits(32)  # 兩邊用同一個種子，拿到的方塊順序相同
        for p in (player, other):
            p.last_seen = time.monotonic() + START_GRACE
            p.send("matched", opponent=p.opponent.name, seed=seed)
        log.info("match started, %d online", len(self.players))

    def finish(self, loser, reason):
        winner = loser.opponent
        if winner is None:
            return
        loser.opponent = winner.opponent = None
        winner.send("result", win=True, reason=reason)
        loser.send("result", win=False, reason=reason)

    def leave(self, player):
        if self.waiting is player:
            self.waiting = None
        self.finish(player, "left")

    def handle(self, player, message):
        kind = message.get("type")
        if kind == "join":
            self.join(player, message.get("name"))
        elif kind == "leave":
            self.leave(player)
        elif player.opponent is None:
            return  # 對戰剛結束時還在路上的訊息
        elif kind == "lost":
            self.finish(player, "topout")
        elif kind == "attack":
            lines = message.get("lines")
            if type(lines) is int and 1 <= lines <= MAX_ATTACK:
                player.opponent.send("garbage", lines=lines)
        elif kind == "board":
            cells = message.get("cells")
            if isinstance(cells, str) and BOARD.fullmatch(cells):
                player.opponent.send("board", cells=cells)

    def drop_stalled(self):
        limit = time.monotonic() - STALL_SECONDS
        for player in list(self.players):
            if player.opponent and player.last_seen < limit:
                self.finish(player, "stalled")


def clean_name(name):
    if not isinstance(name, str):
        name = ""
    # 去掉控制字元和會改變文字方向的隱形字元
    name = "".join(c for c in name if unicodedata.category(c)[0] != "C")
    return " ".join(name.split())[:MAX_NAME] or "玩家"


async def connection(lobby, ws):
    if len(lobby.players) >= MAX_PLAYERS:
        await ws.close(1013, "server full")
        return
    player = Player(ws)
    lobby.players.add(player)
    window, count = 0, 0
    try:
        async for raw in ws:
            now = time.monotonic()
            if int(now) != window:
                window, count = int(now), 0
            count += 1
            if count > MAX_MESSAGES_PER_SECOND:
                await ws.close(1008, "too many messages")
                break
            player.last_seen = max(player.last_seen, now)
            try:
                message = json.loads(raw)
            except (ValueError, RecursionError):
                continue
            if isinstance(message, dict):
                lobby.handle(player, message)
    except ConnectionClosed:
        pass
    finally:
        lobby.players.discard(player)
        lobby.leave(player)


async def main():
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    logging.getLogger("websockets").setLevel(logging.WARNING)
    lobby = Lobby()
    async with serve(
        lambda ws: connection(lobby, ws), HOST, PORT,
        origins=ORIGINS, max_size=1024, ping_interval=10, ping_timeout=10, close_timeout=2, server_header=None,
    ):
        log.info("listening on %s:%d", HOST, PORT)
        while True:
            await asyncio.sleep(1)
            lobby.drop_stalled()


if __name__ == "__main__":
    asyncio.run(main())
