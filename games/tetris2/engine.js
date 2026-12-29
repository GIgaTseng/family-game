// 遊戲規則（不含畫面）。y 往下遞增；最上面 HIDDEN 列在畫面外。
const COLS = 10;
const ROWS = 24;
const HIDDEN = 4;
const LOCK_DELAY = 500;      // 落地後可再移動或旋轉的時間（毫秒）
const MAX_LOCK_RESETS = 15;  // 避免一直旋轉而永遠不固定
const CLEAR_TIME = 220;
const SOFT_DROP_INTERVAL = 70;  // 加速下降每格的時間，要慢到途中還能移動和旋轉

const SHAPES = {
    I: ['....', 'XXXX', '....', '....'],
    J: ['X..', 'XXX', '...'],
    L: ['..X', 'XXX', '...'],
    O: ['XX', 'XX'],
    S: ['.XX', 'XX.', '...'],
    T: ['.X.', 'XXX', '...'],
    Z: ['XX.', '.XX', '...'],
};

function rotateRight(m) {
    return m.map((_, y) => m.map((_, x) => m[m.length - 1 - x][y]));
}

// PIECES[type][rot] = 四個 [x, y]。rot：0 初始、1 右、2 倒立、3 左
const PIECES = {};
for (const type of Object.keys(SHAPES)) {
    let m = SHAPES[type].map(row => [...row].map(c => c === 'X'));
    PIECES[type] = [0, 1, 2, 3].map(() => {
        const cells = [];
        m.forEach((row, y) => row.forEach((v, x) => { if (v) cells.push([x, y]); }));
        m = rotateRight(m);
        return cells;
    });
}

// SRS 踢牆表（y 往上為正，使用時反向）。T-Spin Triple 就是靠最後一個位移轉進去的。
const KICKS = {
    '01': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
    '10': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
    '12': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
    '21': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
    '23': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
    '32': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    '30': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    '03': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
};
const KICKS_I = {
    '01': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
    '10': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
    '12': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
    '21': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
    '23': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
    '32': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
    '30': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
    '03': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
};

const BASE_SCORE = {
    none: [0, 100, 300, 500, 800],
    mini: [100, 200, 400],
    full: [400, 800, 1200, 1600],
};
// 對戰時送給對手的垃圾行數，索引是消除行數
const ATTACK = {
    none: [0, 0, 1, 2, 4],
    mini: [0, 0, 1],
    full: [0, 2, 4, 6],
};
const COMBO_ATTACK = [0, 0, 1, 1, 2, 2, 3, 3, 4];
const MAX_GARBAGE = 8;  // 一次最多升起幾行
const CLEAR_NAMES = ['', 'Single', 'Double', 'Triple', 'Tetris'];

class Game {
    constructor(random = Math.random) {
        this.random = random;
        this.onClear = () => {};
        this.onLock = () => {};
        this.onAttack = () => {};
        this.garbage = [];  // 等著升起的垃圾，每個數字是一次攻擊的行數
        this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
        this.queue = [];
        this.hold = null;
        this.score = 0;
        this.lines = 0;
        this.tspins = 0;
        this.combo = -1;
        this.backToBack = false;
        this.clearing = null;
        this.over = false;
        this.softDrop = false;
        this.spawn();
    }

    get level() { return Math.floor(this.lines / 10) + 1; }

    gravity() {
        const l = Math.min(this.level, 20) - 1;
        const normal = 1000 * Math.pow(0.8 - l * 0.007, l);
        return this.softDrop ? Math.min(normal, SOFT_DROP_INTERVAL) : normal;
    }

    fillQueue() {
        while (this.queue.length < 6) {
            const bag = Object.keys(SHAPES);
            for (let i = bag.length - 1; i > 0; i--) {
                const j = Math.floor(this.random() * (i + 1));
                [bag[i], bag[j]] = [bag[j], bag[i]];
            }
            this.queue.push(...bag);
        }
    }

    spawn(type) {
        if (!type) {
            this.fillQueue();
            type = this.queue.shift();
            this.fillQueue();
            this.canHold = true;
        }
        this.piece = { type, rot: 0, x: type === 'O' ? 4 : 3, y: HIDDEN - 2 };
        this.dropTimer = 0;
        this.lockTimer = 0;
        this.lockResets = 0;
        this.lastKick = -1;  // 最後一個動作是旋轉時，記錄用了第幾個踢牆位移
        if (!this.fits(this.piece)) {
            this.over = true;
            return;
        }
        this.moveBy(0, 1);
    }

    blocked(x, y) {
        return x < 0 || x >= COLS || y >= ROWS || (y >= 0 && this.board[y][x] !== null);
    }

    cells(p) {
        return PIECES[p.type][p.rot].map(([x, y]) => [x + p.x, y + p.y]);
    }

    fits(p) {
        return this.cells(p).every(([x, y]) => !this.blocked(x, y));
    }

    active() { return !this.over && !this.clearing; }

    grounded() { return !this.fits({ ...this.piece, y: this.piece.y + 1 }); }

    moveBy(dx, dy) {
        const p = { ...this.piece, x: this.piece.x + dx, y: this.piece.y + dy };
        if (!this.fits(p)) return false;
        this.piece = p;
        this.lastKick = -1;
        if (dy) this.lockTimer = 0;
        return true;
    }

    delayLock() {
        if (this.lockTimer > 0 && this.lockResets < MAX_LOCK_RESETS) {
            this.lockTimer = 0;
            this.lockResets++;
        }
    }

    move(dx) {
        if (!this.active() || !this.moveBy(dx, 0)) return false;
        this.delayLock();
        return true;
    }

    rotate(dir) {
        if (!this.active() || this.piece.type === 'O') return false;
        const from = this.piece.rot;
        const to = (from + dir + 4) % 4;
        const kicks = (this.piece.type === 'I' ? KICKS_I : KICKS)[`${from}${to}`];
        for (let i = 0; i < kicks.length; i++) {
            const p = { ...this.piece, rot: to, x: this.piece.x + kicks[i][0], y: this.piece.y - kicks[i][1] };
            if (this.fits(p)) {
                this.piece = p;
                this.lastKick = i;
                this.delayLock();
                return true;
            }
        }
        return false;
    }

    ghostY() {
        const p = { ...this.piece };
        while (this.fits({ ...p, y: p.y + 1 })) p.y++;
        return p.y;
    }

    hardDrop() {
        if (!this.active()) return false;
        const distance = this.ghostY() - this.piece.y;
        if (distance > 0) this.moveBy(0, distance);
        this.score += distance * 2;
        this.lock(true);
        return true;
    }

    holdPiece() {
        if (!this.active() || !this.canHold) return false;
        const previous = this.hold;
        this.hold = this.piece.type;
        this.spawn(previous);
        this.canHold = false;
        return true;
    }

    // T-Spin：最後一個動作是旋轉，而且 T 中心的四個斜角至少三個被佔住。
    // 尖端那側的兩角都被佔住（或用了最後一個踢牆位移）是完整 T-Spin，否則是 Mini。
    detectTSpin() {
        const { type, rot, x, y } = this.piece;
        if (type !== 'T' || this.lastKick < 0) return 'none';
        // 從左上角起順時針；rot 剛好是尖端側第一個角的索引
        const corners = [[x, y], [x + 2, y], [x + 2, y + 2], [x, y + 2]]
            .map(([cx, cy]) => this.blocked(cx, cy));
        if (corners.filter(Boolean).length < 3) return 'none';
        const front = corners[rot] && corners[(rot + 1) % 4];
        return front || this.lastKick === 4 ? 'full' : 'mini';
    }

    lock(hard = false) {
        const spin = this.detectTSpin();
        const cells = this.cells(this.piece);
        for (const [x, y] of cells) if (y >= 0) this.board[y][x] = this.piece.type;
        const rows = [];
        this.board.forEach((row, y) => { if (row.every(Boolean)) rows.push(y); });
        this.onLock(hard);
        this.award(spin, rows.length);
        if (rows.length) {
            this.clearing = { rows, time: 0 };
            this.piece = null;
        } else if (cells.every(([, y]) => y < HIDDEN) || !this.raiseGarbage()) {
            this.over = true;
        } else {
            this.spawn();
        }
    }

    get pendingGarbage() { return this.garbage.reduce((sum, lines) => sum + lines, 0); }

    // 攻擊先抵銷自己等著升起的垃圾，剩下的才送給對手
    attack(lines) {
        while (lines > 0 && this.garbage.length) {
            const cancelled = Math.min(lines, this.garbage[0]);
            lines -= cancelled;
            this.garbage[0] -= cancelled;
            if (!this.garbage[0]) this.garbage.shift();
        }
        if (lines > 0) this.onAttack(lines);
    }

    // 垃圾從底部升起，同一次攻擊的缺口在同一欄。方塊被頂出最上面時回傳 false
    raiseGarbage() {
        let room = MAX_GARBAGE;
        while (room > 0 && this.garbage.length) {
            const lines = Math.min(room, this.garbage[0]);
            const hole = Math.floor(Math.random() * COLS);
            for (let i = 0; i < lines; i++) {
                if (this.board.shift().some(Boolean)) return false;
                this.board.push(Array.from({ length: COLS }, (_, x) => (x === hole ? null : 'G')));
            }
            room -= lines;
            this.garbage[0] -= lines;
            if (!this.garbage[0]) this.garbage.shift();
        }
        return true;
    }

    award(spin, count) {
        const level = this.level;
        let points = BASE_SCORE[spin][count] * level;
        let bonus = false;
        if (count) {
            const difficult = count === 4 || spin !== 'none';
            bonus = difficult && this.backToBack;
            if (bonus) points *= 1.5;
            this.backToBack = difficult;
            this.combo++;
            points += 50 * this.combo * level;
            const comboAttack = COMBO_ATTACK[Math.min(this.combo, COMBO_ATTACK.length - 1)];
            this.attack(ATTACK[spin][count] + (bonus ? 1 : 0) + comboAttack);
        } else {
            this.combo = -1;
        }
        if (spin !== 'none') this.tspins++;
        this.score += points;
        this.lines += count;
        if (points) {
            const name = { none: '', mini: 'T-Spin Mini ', full: 'T-Spin ' }[spin] + CLEAR_NAMES[count];
            this.onClear({ name: name.trim(), spin, count, points, combo: this.combo, backToBack: bonus });
        }
    }

    tick(dt) {
        if (this.over) return;
        if (this.clearing) {
            this.clearing.time += dt;
            if (this.clearing.time < CLEAR_TIME) return;
            const { rows } = this.clearing;
            this.board = this.board.filter((_, y) => !rows.includes(y));
            while (this.board.length < ROWS) this.board.unshift(Array(COLS).fill(null));
            this.clearing = null;
            this.spawn();
            return;
        }
        if (this.grounded()) {
            this.dropTimer = 0;
            this.lockTimer += dt;
            if (this.lockTimer >= LOCK_DELAY) this.lock();
            return;
        }
        const interval = this.gravity();
        // 剛按下加速時，先前累積的時間最多只算一格，否則會一次掉很多格
        this.dropTimer = Math.min(this.dropTimer, interval) + dt;
        while (this.dropTimer >= interval && this.moveBy(0, 1)) {
            this.dropTimer -= interval;
            if (this.softDrop) this.score++;
        }
    }
}
