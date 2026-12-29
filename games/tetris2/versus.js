// 線上對戰的連線。伺服器程式在 server/tetris/server.py
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const SERVER_URL = LOCAL ? 'ws://127.0.0.1:8090/ws/tetris' : `wss://${location.host}/ws/tetris`;
const BOARD_INTERVAL = 150;   // 盤面有變化時，最多多久送一次
const HEARTBEAT = 2000;       // 盤面沒變也要定期送，否則伺服器會當成離開

class Versus {
    // onMessage(message) 收到伺服器訊息；onClose() 連線失敗或中斷
    constructor(onMessage, onClose) {
        this.onMessage = onMessage;
        this.onClose = onClose;
        this.ws = null;
    }

    join(name) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.send('join', { name });
            return;
        }
        this.close();
        const ws = new WebSocket(SERVER_URL);
        this.ws = ws;
        ws.onopen = () => this.send('join', { name });
        ws.onmessage = e => { if (this.ws === ws) this.onMessage(JSON.parse(e.data)); };
        ws.onclose = () => {
            if (this.ws !== ws) return;
            this.ws = null;
            this.onClose();
        };
    }

    send(type, data = {}) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify({ type, ...data }));
    }

    startMatch() {
        this.lastCells = '';
        this.lastSent = 0;
    }

    sendBoard(game, now) {
        if (now - this.lastSent < BOARD_INTERVAL) return;
        const cells = encodeBoard(game);
        if (cells === this.lastCells && now - this.lastSent < HEARTBEAT) return;
        this.lastCells = cells;
        this.lastSent = now;
        this.send('board', { cells });
    }

    close() {
        const ws = this.ws;
        this.ws = null;
        if (ws) ws.close();
    }
}

// 可見的 20 列，由上到下、由左到右，每格一個字元
function encodeBoard(game) {
    const cells = game.board.slice(HIDDEN).flat().map(type => type || '.');
    if (game.piece) {
        for (const [x, y] of game.cells(game.piece)) {
            if (y >= HIDDEN) cells[(y - HIDDEN) * COLS + x] = game.piece.type;
        }
    }
    return cells.join('');
}

// 同一個種子會產生同樣的方塊順序（mulberry32）
function seededRandom(seed) {
    return () => {
        seed = (seed + 0x6D2B79F5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
        t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
