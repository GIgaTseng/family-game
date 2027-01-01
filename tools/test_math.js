// 檢查數學夜市題庫：node tools/test_math.js
// 每個題型、每種難度出很多題，重算詳解裡的每個等式，並確認答案、選項和錯誤診斷沒有矛盾。
const Bank = require('../games/math/questions.js');
const assert = require('assert');

let seed = 7;
const rng = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const value = s => Function(`return (${s.replace(/\{(\d+)\/(\d+)\}/g, '($1/$2)').replace(/×/g, '*').replace(/÷/g, '/').replace(/:/g, '/')})`)();
let total = 0, equations = 0;

for (const id of Object.keys(Bank.SKILLS)) for (const tier of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const q = Bank.make(id, tier, rng), where = `${id}/${tier}: ${q.q}\n${q.sol.join('\n')}`;
    total++;
    const all = JSON.stringify({ ...q, traps: null, ans: 0 }).replace('"traps":null', '');
    assert(!/NaN|undefined|Infinity|null|\d\.\d{5,}/.test(all), '怪數字 ' + where);
    assert(q.hints.length === 2 && q.sol.length, '缺提示或詳解 ' + where);

    for (const text of [...q.sol, ...q.hints]) for (const m of text.match(/[\d.{}()][\d.{}()\/+\-×÷:= ]*=[\d.{}()\/+\-×÷:= ]*/g) || []) {
        const sides = m.trim().split('=').map(s => s.trim());
        if (sides.some(s => !s)) continue;
        // 「360 - 90 = 270」這類算式逐項重算
        const v = sides.map(value);
        v.forEach(x => assert(Math.abs(x - v[0]) < 1e-6, `等式不成立 ${m}\n${where}`));
        equations++;
    }

    if (q.kind === 'choice') {
        assert(q.ans >= 0 && new Set(q.choices).size === q.choices.length, '選項重複 ' + where + q.choices);
        q.choices.forEach((_, k) => assert(k === q.ans ? Bank.check(q, k).ok : !Bank.check(q, k).ok && q.msgs[k], '選項 ' + where));
        continue;
    }
    const right = q.kind === 'ratio' ? q.ans.join(':') : q.ansText ? q.ansText.replace(/[{}]/g, '') : String(q.ans);
    assert(Bank.check(q, right).ok, '正確答案被判錯 ' + where);
    if (q.kind === 'num') {
        assert(q.ans > 0, '答案不是正數 ' + where);
        if (!q.ansText) assert(/^\d+(\.\d{1,4})?$/.test(String(q.ans)), '小數太長 ' + q.ans + where);
        const shown = (q.sol.join(' ').match(/\{\d+\/\d+\}|[\d.]+/g) || []).map(s => s.replace(/\.$/, '')).map(value);
        assert(shown.some(x => Math.abs(x - q.ans) < 1e-6), '詳解沒有出現答案 ' + where);
    }
    for (const [v, msg] of q.traps) assert(!Bank.check(q, Array.isArray(v) ? v.join(':') : String(v)).ok, `錯誤答案被判對 ${v} ${msg} ${where}`);
}

const used = new Set();
for (const e of Object.keys(Bank.EDITIONS)) {
    for (const u of Bank.EDITIONS[e].units) for (const id of Bank.skillsOf(u)) { assert(Bank.SKILLS[id], '沒有這個題型 ' + id); used.add(id); }
    for (let i = 0; i < 200; i++) assert.strictEqual(Bank.exam(e, rng).length, 25);
}
assert.deepStrictEqual(Object.keys(Bank.SKILLS).filter(id => !used.has(id)), [], '有題型沒放進任何版本');
assert.strictEqual(Bank.parse('1又3/4'), 1.75);
for (const s of ['', '1/0', '3/', '1.2.3', '2又5']) assert.strictEqual(Bank.parse(s), null);

console.log(`OK：${Object.keys(Bank.SKILLS).length} 種題型，${total} 題，重算 ${equations} 個等式`);
if (process.argv[2] === 'show') for (const id of Object.keys(Bank.SKILLS)) for (const t of [1, 2, 3]) { const q = Bank.make(id, t, Math.random); console.log(`\n[${id} ${t}] ${q.q}\n  答 ${Bank.answerText(q)}｜${q.sol.join('｜')}`); }
