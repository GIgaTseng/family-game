// 貓咪數獨的規則與推理。遊戲和 tools/make_cat_levels.js 共用。
// 盤面 = { n, color: [每格的顏色編號] }，格子編號 = 橫列 * n + 直行。
(function (root) {
    'use strict';

    function parse(text) {
        const n = Math.sqrt(text.length);
        return { n, color: [...text].map(c => c.charCodeAt(0) - 97) };
    }

    function touching(n, a, b) {
        return a !== b && Math.abs(Math.floor(a / n) - Math.floor(b / n)) <= 1 && Math.abs(a % n - b % n) <= 1;
    }

    // 兩隻貓放在 a 和 b 是否違規
    function clash(board, a, b) {
        const n = board.n;
        return a !== b && (Math.floor(a / n) === Math.floor(b / n) || a % n === b % n ||
            board.color[a] === board.color[b] || touching(n, a, b));
    }

    // 最多找 limit 組解，每組解是各橫列的貓所在的格子
    function solve(board, limit) {
        const { n, color } = board, found = [], cats = [];
        (function place(row, cols, colors) {
            if (row === n) { found.push(cats.slice()); return; }
            for (let c = 0; c < n && found.length < limit; c++) {
                const cell = row * n + c;
                if (cols >> c & 1 || colors >> color[cell] & 1) continue;
                if (row && Math.abs(cats[row - 1] % n - c) <= 1) continue;
                cats[row] = cell;
                place(row + 1, cols | 1 << c, colors | 1 << color[cell]);
            }
            cats.length = row;
        })(0, 0, 0);
        return found;
    }

    // units[0] 橫列、units[1] 直行、units[2] 顏色
    function unitsOf(board) {
        const { n, color } = board;
        const units = [0, 1, 2].map(() => Array.from({ length: n }, () => []));
        color.forEach((k, cell) => {
            units[0][Math.floor(cell / n)].push(cell);
            units[1][cell % n].push(cell);
            units[2][k].push(cell);
        });
        return units;
    }

    function subsets(items, size) {
        if (!size) return [[]];
        return items.flatMap((x, i) => subsets(items.slice(i + 1), size - 1).map(s => [x, ...s]));
    }

    // 從目前的貓和打叉推出下一步，推不出來就回傳 null。
    // { kind: 'cat', cells: [格子], unit: [種類, 編號] }
    // { kind: 'group', cells: 可打叉的格子, from: [種類, 編號們], to: [種類, 編號們] }
    // { kind: 'block', cells: [格子], unit: 放了貓之後就沒位置的那一組 }
    function nextStep(board, cats, crosses) {
        const { n, color } = board, units = unitsOf(board);
        const indexIn = [c => Math.floor(c / n), c => c % n, c => color[c]];
        const open = color.map((_, cell) => !crosses.has(cell) && !cats.has(cell));
        for (const cat of cats) for (let c = 0; c < n * n; c++) if (clash(board, cat, c)) open[c] = false;

        const left = [];    // 還沒有貓的組：[種類, 編號, 可放的格子]
        units.forEach((group, type) => group.forEach((cells, i) => {
            if (!cells.some(c => cats.has(c))) left.push([type, i, cells.filter(c => open[c])]);
        }));
        for (const [type, i, cells] of left) {
            if (cells.length === 1) return { kind: 'cat', cells, unit: [type, i], level: 1 };
        }

        function group(size) {
            for (const [a, b] of [[2, 0], [2, 1], [0, 2], [1, 2], [0, 1], [1, 0]]) {
                for (const set of subsets(left.filter(u => u[0] === a && u[2].length), size)) {
                    const inside = new Set(set.flatMap(u => u[2]));
                    const to = new Set([...inside].map(indexIn[b]));
                    if (to.size !== size) continue;
                    const cells = left.filter(u => u[0] === b && to.has(u[1]))
                        .flatMap(u => u[2]).filter(c => !inside.has(c));
                    if (cells.length) {
                        return { kind: 'group', cells, from: [a, set.map(u => u[1])], to: [b, [...to]], level: size * 2 };
                    }
                }
            }
            return null;
        }
        function block() {
            for (let c = 0; c < n * n; c++) {
                if (!open[c]) continue;
                const hit = left.find(u => u[2].length && !u[2].includes(c) && u[2].every(x => clash(board, c, x)));
                if (hit) return { kind: 'block', cells: [c], unit: [hit[0], hit[1]], level: 3 };
            }
            return null;
        }
        return group(1) || block() || group(2) || group(3);
    }

    // 不用猜就能解完時回傳難度分數，否則回傳 0
    function grade(board) {
        const cats = new Set(), crosses = new Set();
        let score = 0;
        while (cats.size < board.n) {
            const step = nextStep(board, cats, crosses);
            if (!step) return 0;
            step.cells.forEach(c => (step.kind === 'cat' ? cats : crosses).add(c));
            if (step.kind !== 'cat') score += step.level;
        }
        return score + 1;
    }

    const api = { parse, clash, touching, solve, unitsOf, nextStep, grade };
    if (typeof module !== 'undefined') module.exports = api;
    else root.CatLogic = api;
})(this);
