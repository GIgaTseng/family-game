"""對真的執行中的伺服器測試：python test_server.py（會自己開一個在 8099 埠）"""
import asyncio
import json
import os
import sys
import time

from websockets.asyncio.client import connect
from websockets.exceptions import ConnectionClosed, InvalidStatus

ORIGIN = "http://test.localhost"
URL = "ws://127.0.0.1:8099/ws/tetris"


class Client:
    async def open(self, name=None):
        self.ws = await connect(URL, origin=ORIGIN)
        if name is not None:
            await self.send("join", name=name)
        return self

    async def send(self, kind, **data):
        await self.ws.send(json.dumps({"type": kind, **data}))

    async def get(self, kind, timeout=2):
        message = json.loads(await asyncio.wait_for(self.ws.recv(), timeout))
        assert message["type"] == kind, message
        return message

    async def quiet(self):
        try:
            message = await asyncio.wait_for(self.ws.recv(), 0.2)
        except asyncio.TimeoutError:
            return
        raise AssertionError(f"unexpected {message}")


async def pair(a="小明", b="Amy"):
    one = await Client().open(a)
    await one.get("waiting")
    two = await Client().open(b)
    return one, two, await one.get("matched"), await two.get("matched")


async def run():
    one, two, m1, m2 = await pair()
    assert (m1["opponent"], m2["opponent"]) == ("Amy", "小明") and m1["seed"] == m2["seed"]

    # 攻擊和盤面只送給對手；不合法的內容被丟掉
    await one.send("attack", lines=4)
    assert (await two.get("garbage"))["lines"] == 4
    for bad in (0, -1, 999, "4", True, None, 1.5):
        await one.send("attack", lines=bad)
    await one.send("board", cells="x" * 200)
    await one.send("board", cells="." * 199)
    await one.ws.send("not json")
    await one.ws.send("[1]")
    await two.quiet()
    await one.send("board", cells="." * 199 + "G")
    assert (await two.get("board"))["cells"].endswith("G")
    await one.quiet()

    # 輸了之後可以用同一條連線再配對，第三人不受影響
    await one.send("lost")
    assert (await one.get("result")) == {"type": "result", "win": False, "reason": "topout"}
    assert (await two.get("result"))["win"] is True
    await two.send("lost")
    await one.quiet()
    await one.send("join", name="小明")
    await one.get("waiting")
    await one.send("join", name="小明")  # 重複加入不會跟自己配對
    await one.quiet()
    await two.send("join", name="Amy")
    await one.get("matched"), await two.get("matched")

    # 對手斷線就獲勝
    await one.ws.close()
    assert (await two.get("result")) == {"type": "result", "win": True, "reason": "left"}

    # 等待中離開，不會留下空位被配對
    await two.send("join", name="Amy")
    await two.get("waiting")
    await two.send("leave")
    three = await Client().open("  a\u202eb\n " + "長" * 30)
    await three.get("waiting")
    four = await Client().open("")
    assert (await four.get("matched"))["opponent"] == "ab " + "長" * 9
    assert (await three.get("matched"))["opponent"] == "玩家"

    # 送太快或太大會被斷線
    for flood in (True, False):
        c = await Client().open()
        try:
            if flood:
                for _ in range(200):
                    await c.send("board", cells="")
            else:
                await c.ws.send("x" * 5000)
            await asyncio.wait_for(c.ws.recv(), 5)
            raise AssertionError("not closed")
        except ConnectionClosed:
            pass

    # 其他網站不能連
    try:
        await connect(URL, origin="https://evil.example")
        raise AssertionError("origin accepted")
    except InvalidStatus as e:
        assert e.response.status_code == 403

    # 一方停住就判輸，另一方有持續送訊息
    start = time.monotonic()
    while True:
        await three.send("board", cells="." * 200)
        try:
            result = json.loads(await asyncio.wait_for(three.ws.recv(), 1))
            break
        except asyncio.TimeoutError:
            assert time.monotonic() - start < 20
    assert result == {"type": "result", "win": True, "reason": "stalled"}
    print("all passed")


async def main():
    server = await asyncio.create_subprocess_exec(
        sys.executable, os.path.join(os.path.dirname(__file__), "server.py"),
        env={**os.environ, "PORT": "8099", "ORIGINS": ORIGIN})
    try:
        await asyncio.sleep(1)
        await run()
    finally:
        server.terminate()
        await server.wait()


asyncio.run(main())
