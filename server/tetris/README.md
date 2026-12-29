# Tetris T-Spin 對戰伺服器

`games/tetris2/` 線上對戰用的 WebSocket 配對伺服器。資料只在記憶體裡，重新啟動會中斷進行中的對戰。

## 本機開發

```bash
python3 -m venv venv && venv/bin/pip install --require-hashes -r server/tetris/requirements.txt
ORIGINS=http://127.0.0.1:8123 venv/bin/python server/tetris/server.py
python3 -m http.server 8123 --bind 127.0.0.1   # 另一個終端機，在 repo 根目錄
```

用兩個視窗打開 http://127.0.0.1:8123/games/tetris2/tetris2.html 就能對戰。
測試（需要 Python 3.12）：`venv/bin/python server/tetris/test_server.py`

## 正式環境（giga-accounting）

- 程式在 `/srv/tetris-versus/`，由 `tetris-versus.service` 執行，只聽 `127.0.0.1:8090`
- Caddy 的 familygame.app 區塊有 `reverse_proxy /ws/tetris 127.0.0.1:8090`
- 更新：複製 `server.py` 後執行 `systemctl restart tetris-versus`
- 紀錄：`journalctl -u tetris-versus`
