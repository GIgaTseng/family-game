// 產生貓咪數獨的關卡：node tools/make_cat_levels.js > games/cats/levels.js
// 每一關都只有一組解，而且不用猜就能推理出來。同一個尺寸內由易到難。
// 太簡單（分數低於 n - 3）的盤面不收。
const { solve, grade, parse } = require('../games/cats/logic.js');
const PLAN = [[5, 6], [6, 8], [7, 8], [8, 8], [9, 8], [10, 6], [12, 6]];

let seed = 20270101;
function random() {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
const pick = list => list[Math.floor(random() * list.length)];
const shuffle = list => list.map(x => [random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

function sides(n, c) {
    const out = [];
    if (c >= n) out.push(c - n);
    if (c < n * n - n) out.push(c + n);
    if (c % n) out.push(c - 1);
    if (c % n < n - 1) out.push(c + 1);
    return out;
}

function placeCats(n) {
    for (;;) {
        const cols = shuffle([...Array(n).keys()]);
        if (cols.every((c, r) => !r || Math.abs(c - cols[r - 1]) > 1)) return cols.map((c, r) => r * n + c);
    }
}

function connected(n, color, k) {
    const cells = color.flatMap((x, c) => x === k ? [c] : []);
    const seen = new Set([cells[0]]), queue = [cells[0]];
    while (queue.length) {
        for (const s of sides(n, queue.pop())) if (color[s] === k && !seen.has(s)) { seen.add(s); queue.push(s); }
    }
    return seen.size === cells.length;
}

function attempt(n) {
    const cats = placeCats(n), color = Array(n * n).fill(-1);
    const weight = cats.map(() => .15 + random() ** 2);
    cats.forEach((c, k) => { color[c] = k; });
    for (let empty = n * n - n; empty;) {
        const c = pick(color.flatMap((k, i) => k < 0 && sides(n, i).some(s => color[s] >= 0) ? [i] : []));
        const k = pick(sides(n, c).map(s => color[s]).filter(x => x >= 0));
        if (random() < weight[k]) { color[c] = k; empty--; }
    }
    // 有其他解時，把那組解的一格改成鄰居的顏色，讓它不成立
    for (let i = 0; i < 150; i++) {
        const other = solve({ n, color }, 2).find(s => s.some((c, r) => c !== cats[r]));
        if (!other) return color;
        const moves = [];
        for (const c of other) {
            if (cats.includes(c)) continue;
            for (const k of new Set(sides(n, c).map(s => color[s]))) {
                if (k === color[c]) continue;
                const next = color.slice();
                next[c] = k;
                if (connected(n, next, color[c])) moves.push([c, k]);
            }
        }
        if (!moves.length) return null;
        const [c, k] = pick(moves);
        color[c] = k;
    }
    return null;
}

const levels = [];
for (const [n, count] of PLAN) {
    const found = new Map();
    while (found.size < count * 3) {
        const color = attempt(n);
        if (!color) continue;
        const score = grade({ n, color });
        // 顏色編號隨機排，遊戲用編號對應顏色
        const names = shuffle([...Array(n).keys()]);
        if (score >= n - 3) found.set(color.map(k => String.fromCharCode(97 + names[k])).join(''), score);
    }
    const sorted = [...found].sort((a, b) => a[1] - b[1]);
    const chosen = Array.from({ length: count }, (_, i) => sorted[Math.round(i * (sorted.length - 1) / (count - 1))]);
    for (const [text, score] of chosen) {
        const answers = solve(parse(text), 2);
        if (answers.length !== 1) throw new Error('not unique: ' + text);
        levels.push(text);
        console.error(n, score);
    }
}
console.log('// 由 tools/make_cat_levels.js 產生，請不要手動修改。\nconst CAT_LEVELS = [\n' +
    levels.map(t => `    '${t}',`).join('\n') + '\n];');
