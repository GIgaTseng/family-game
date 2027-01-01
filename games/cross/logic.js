// 過馬路的規則，不碰畫面，所以可以用 node 直接模擬。
// 單位是「格」：x 往右 0～COLS，y 往下 0～ROWS，第 0 排是終點，最後一排是起點。
const COLS = 9, ROWS = 11;
const HOP_TIME = 0.17;      // 青蛙跳一格的秒數
const HOP_REST = 0.07;      // 落地後多久才能再跳
const HOP_REPEAT = 0.3;     // 按住多久才會連續跳
const DINO_SPEED = 3.1;     // 恐龍每秒走幾格

// len 車長，from 第幾關開始出現，max 只出現在比這個慢的車道
const CARS = {
    bicycle:   { len: 1.0, from: 1, max: 2.4 },
    scooter:   { len: 1.05, from: 1 },
    motorbike: { len: 1.25, from: 1 },
    mini:      { len: 1.3, from: 1 },
    sedan:     { len: 1.7, from: 1 },
    taxi:      { len: 1.7, from: 1 },
    van:       { len: 1.8, from: 1 },
    bus:       { len: 2.8, from: 1 },
    delivery:  { len: 1.3, from: 2 },
    pickup:    { len: 1.9, from: 2 },
    police:    { len: 1.7, from: 2 },
    truck:     { len: 2.7, from: 2 },
    ambulance: { len: 2.0, from: 3 },
    mixer:     { len: 2.4, from: 3 },
    racebike:  { len: 1.3, from: 4 },
    sports:    { len: 1.8, from: 4 },
    fire:      { len: 2.9, from: 4 },
};
const PAINT = ['#ef5b5b', '#3f8ee8', '#f4f4f0', '#8d6ad6', '#2fae86', '#f58f3c', '#ec79b0', '#4a5568'];

// 每一關的難度：車速越來越快，車距越來越短，車道越來越多
function difficulty(level) {
    return {
        speed: Math.min(3.9, 1.2 + 0.22 * (level - 1)),
        gap: Math.max(3.6, 7.5 * Math.pow(0.92, level - 1)),
        lanes: level < 3 ? 5 : level < 6 ? 6 : 7,
    };
}

class Cross {
    constructor(hero, rand = Math.random) {
        this.hero = hero;
        this.rand = rand;
        this.score = 0;
        this.lives = 3;
        this.events = [];
        this.startLevel(1);
    }

    pick(list) { return list[Math.floor(this.rand() * list.length)]; }

    startLevel(level) {
        this.level = level;
        this.best = ROWS - 1;   // 這一關到過最前面的一排，同一排不會重複加分
        const d = difficulty(level);

        // 中間的 ROWS-2 排分給馬路和分隔島。分隔島不相鄰、不靠邊，而且最多連續 3 條車道就有一座可以休息
        let plan;
        do {
            plan = Array.from({ length: ROWS - 2 }, (_, i) => i < d.lanes);
            for (let i = plan.length - 1; i > 0; i--) {
                const j = Math.floor(this.rand() * (i + 1));
                [plan[i], plan[j]] = [plan[j], plan[i]];
            }
        } while (!/^(r{1,3}i)+r{1,3}$/.test(plan.map(road => road ? 'r' : 'i').join('')));

        const first = this.rand() < 0.5 ? 1 : -1;
        this.rows = [{ type: 'goal' }, ...plan.map((road, i) => {
            if (!road) return { type: 'island', seed: this.rand() };
            const row = {
                type: 'road',
                dir: i % 2 ? first : -first,
                speed: d.speed * (0.75 + this.rand() * 0.5),
                gap: d.gap,
                cars: [],
                wait: 0,
            };
            // 先讓車流跑滿整條路
            for (let t = 0; t < (COLS + 8) / row.speed; t += 0.05) this.drive(row, 0.05);
            return row;
        }), { type: 'start' }];
        this.respawn();
    }

    respawn() {
        this.state = 'play';
        this.timer = 0;
        this.p = { x: COLS / 2, y: ROWS - 0.5, face: 1, walk: 0, moving: false, hop: null, rest: 0 };
        this.want = null;
        this.held = null;
        this.heldFor = 0;
    }

    drive(row, dt) {
        for (const car of row.cars) car.x += row.dir * row.speed * dt;
        row.cars = row.cars.filter(c => row.dir > 0 ? c.x - c.len / 2 < COLS + 0.5 : c.x + c.len / 2 > -0.5);
        row.wait -= row.speed * dt;
        if (row.wait > 0) return;
        const kinds = Object.keys(CARS).filter(k => CARS[k].from <= this.level && !(row.speed > CARS[k].max) && k !== row.last);
        const kind = this.pick(kinds), len = CARS[kind].len;
        row.last = kind;
        row.cars.push({ kind, len, color: this.pick(PAINT), x: row.dir > 0 ? -len / 2 - 0.3 : COLS + len / 2 + 0.3 });
        row.wait = len + row.gap * (1 + this.rand() * 0.6);
    }

    // 青蛙：press 記住要跳的方向，release 放開。恐龍只看 step 傳進來的方向
    press(dx, dy) { this.want = this.held = [dx, dy]; this.heldFor = 0; }
    release() { this.held = null; }

    step(dt, dx = 0, dy = 0) {
        for (const row of this.rows) if (row.type === 'road') this.drive(row, dt);
        this.timer += dt;
        if (this.state === 'hit' && this.timer > 1.1) {
            if (this.lives > 0) this.respawn();
            else { this.state = 'over'; this.events.push('over'); }
        } else if (this.state === 'clear' && this.timer > 1.3) {
            this.startLevel(this.level + 1);
            this.events.push('level');
        }
        if (this.state !== 'play') return;

        if (this.hero === 'frog') this.moveFrog(dt); else this.moveDino(dt, dx, dy);
        this.progress();
        if (this.state === 'play' && this.touching()) {
            this.state = 'hit';
            this.timer = 0;
            this.lives--;
            this.events.push('hit');
        }
    }

    moveFrog(dt) {
        const p = this.p;
        if (this.held) this.heldFor += dt;
        if (p.hop) {
            p.hop.t = Math.min(1, p.hop.t + dt / HOP_TIME);
            p.x = p.hop.x + p.hop.dx * p.hop.t;
            p.y = p.hop.y + p.hop.dy * p.hop.t;
            if (p.hop.t === 1) { p.hop = null; p.rest = HOP_REST; }
            return;
        }
        p.rest -= dt;
        if (p.rest > 0) return;
        const go = this.want || (this.heldFor > HOP_REPEAT ? this.held : null);
        this.want = null;
        if (!go) return;
        const [dx, dy] = go;
        if (dx) p.face = dx;
        if (p.x + dx < 0 || p.x + dx > COLS || p.y + dy > ROWS) return;
        p.hop = { x: p.x, y: p.y, dx, dy, t: 0 };
        this.events.push('hop');
    }

    moveDino(dt, dx, dy) {
        const p = this.p, size = Math.hypot(dx, dy);
        p.moving = size > 0;
        if (!p.moving) return;
        if (Math.abs(dx) > 0.2) p.face = Math.sign(dx);
        p.x = Math.min(COLS - 0.45, Math.max(0.45, p.x + dx / size * DINO_SPEED * dt));
        p.y = Math.min(ROWS - 0.5, p.y + dy / size * DINO_SPEED * dt);
        const before = Math.floor(p.walk);
        p.walk += DINO_SPEED * dt * 1.6;    // 一個整數是一步
        if (Math.floor(p.walk) !== before) this.events.push('walk');
    }

    // 每到新的一排加 10×關數，過關再加 100×關數，所以越後面的關卡分數越高
    progress() {
        const p = this.p;
        if (p.hop) return;
        const row = this.hero === 'frog' ? Math.floor(p.y) : Math.max(0, Math.ceil(p.y - 0.75));
        if (row < this.best) {
            this.score += (this.best - row) * 10 * this.level;
            this.best = row;
        }
        if (row === 0) {
            this.score += 100 * this.level;
            this.state = 'clear';
            this.timer = 0;
            p.moving = false;
            this.events.push('clear');
        }
    }

    // 判定比畫面上的車小一點，恐龍可以站在兩條車道中間的線上閃車
    touching() {
        const p = this.p;
        return this.rows.some((row, i) => row.type === 'road' && Math.abs(p.y - (i + 0.5)) < 0.46 &&
            row.cars.some(c => Math.abs(p.x - c.x) < c.len / 2 + 0.2));
    }
}

if (typeof module !== 'undefined') module.exports = { Cross, difficulty, CARS, COLS, ROWS };
