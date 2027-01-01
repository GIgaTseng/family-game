(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const L = CatLogic;
    const COLORS = [
        ['珊瑚色', '#f79c94'], ['檸檬黃', '#fbe67e'], ['天空藍', '#93bdf3'], ['薄荷綠', '#93d6ab'],
        ['粉紅色', '#fcc6de'], ['蜜桃橘', '#fdbd82'], ['薰衣草紫', '#c3a5ec'], ['水藍色', '#aeeaf2'],
        ['灰色', '#bfc1cc'], ['抹茶綠', '#d0e88f'], ['可可色', '#c9a088'], ['奶油白', '#fdf7e8'],
    ];

    // ---- 紀錄 ----
    // levels 以盤面文字當鍵，之後增減關卡也不會對錯。best 秒數、marks 進行中的盤面
    const KEY = 'family-cats';
    let save = { levels: {}, auto: true, seen: false };
    try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY))); } catch (e) { /* 沒有紀錄 */ }
    function store() {
        try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* 無痕模式 */ }
    }
    const record = i => save.levels[CAT_LEVELS[i]] || (save.levels[CAT_LEVELS[i]] = {});
    const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

    // ---- 選關 ----
    function showMenu() {
        leave();
        level = -1;
        $('play').hidden = $('back').hidden = true;
        $('menu').hidden = $('home').hidden = false;
        const sizes = new Map();
        CAT_LEVELS.forEach((text, i) => {
            const n = Math.sqrt(text.length);
            sizes.set(n, [...(sizes.get(n) || []), i]);
        });
        const done = i => (save.levels[CAT_LEVELS[i]] || {}).best !== undefined;
        $('total').textContent = `共 ${CAT_LEVELS.length} 關，已完成 ${CAT_LEVELS.filter((_, i) => done(i)).length} 關。可以從任何一關開始。`;
        $('groups').replaceChildren(...[...sizes].flatMap(([n, list]) => {
            const head = document.createElement('h2'), grid = document.createElement('div'), note = document.createElement('span');
            note.textContent = `完成 ${list.filter(done).length} / ${list.length}`;
            head.append(`${n} × ${n}`, note);
            grid.className = 'levels';
            for (const i of list) {
                const b = document.createElement('button'), small = document.createElement('small');
                const r = save.levels[CAT_LEVELS[i]] || {};
                small.textContent = r.best !== undefined ? '✓ ' + clock(r.best) : r.marks ? '進行中' : '';
                b.className = r.best !== undefined ? 'done' : r.marks ? 'going' : '';
                b.append(String(i + 1), small);
                b.onclick = () => open(i);
                grid.append(b);
            }
            return [head, grid];
        }));
        scrollTo(0, 0);
    }

    // ---- 遊戲 ----
    let level = -1, board, answer, cells = [];
    let marks = [];         // 每格 '.' 空白、'x' 打叉、'c' 貓
    let history = [], seconds = 0, won = false, advice = null;

    function open(i) {
        leave();
        level = i;
        board = L.parse(CAT_LEVELS[i]);
        answer = new Set(L.solve(board, 1)[0]);
        const r = record(i), n = board.n;
        marks = r.marks ? [...r.marks] : Array(n * n).fill('.');
        seconds = r.seconds || 0;
        history = [];
        won = false;
        advice = null;
        $('menu').hidden = $('home').hidden = true;
        $('play').hidden = $('back').hidden = false;
        $('title').textContent = `第 ${i + 1} 關`;
        $('board').style.gridTemplate = `repeat(${n}, 1fr) / repeat(${n}, 1fr)`;
        cells = board.color.map((k, c) => {
            const el = document.createElement('button');
            el.style.setProperty('--c', COLORS[k][1]);
            el.style.setProperty('--r', Math.floor(c / n));
            el.tabIndex = c ? -1 : 0;
            el.edge = (c >= n && board.color[c - n] !== k ? ' top' : '') + (c % n && board.color[c - 1] !== k ? ' left' : '');
            el.innerHTML = '<svg class="cross"><use href="#cross"/></svg><svg class="face"><use href="#cat"/></svg>';
            return el;
        });
        $('board').replaceChildren(...cells);
        tick();
        draw();
        scrollTo(0, 0);
    }

    function leave() {
        if (level < 0 || won) return;
        const r = record(level), empty = marks.every(m => m === '.');
        if (empty) { delete r.marks; delete r.seconds; }
        else { r.marks = marks.join(''); r.seconds = Math.floor(seconds); }
        store();
    }

    const catsNow = () => marks.flatMap((m, c) => m === 'c' ? [c] : []);

    function draw() {
        const n = board.n, cats = catsNow();
        const bad = new Set(cats.filter(a => cats.some(b => L.clash(board, a, b))));
        cells.forEach((el, c) => {
            const m = marks[c];
            const auto = m === '.' && save.auto && cats.some(cat => L.clash(board, cat, c));
            el.className = 'cell' + el.edge + (m === 'c' ? ' cat' : m === 'x' ? ' x' : auto ? ' auto' : '') +
                (bad.has(c) ? ' bad' : '') + (advice && advice.look.includes(c) ? ' look' : '');
            el.setAttribute('aria-label', `第 ${Math.floor(c / n) + 1} 列第 ${c % n + 1} 行，${COLORS[board.color[c]][0]}，` +
                (m === 'c' ? '貓' : m === 'x' || auto ? '叉' : '空白') + (bad.has(c) ? '，違規' : ''));
        });
        $('count').textContent = `貓 ${cats.length} / ${n}`;
        $('undo').disabled = !history.length;
        $('clear').disabled = marks.every(m => m === '.');
        $('hint').textContent = advice && advice.apply ? '照提示做' : '提示';
        if (!won && cats.length === n && !bad.size) win();
        $('board').classList.toggle('won', won);
        $('tools').hidden = $('auto').hidden = won;
        $('after').hidden = !won;
        $('next').hidden = level + 1 >= CAT_LEVELS.length;
        if (won) return;
        $('say').textContent = advice ? advice.text
            : bad.size ? '紅框的貓互相衝突：同列、同行、同顏色或相鄰。'
                : cats.length || history.length ? '' : '點一下打叉，再點一下放貓。';
    }

    function win() {
        won = true;
        advice = null;
        const r = record(level), used = Math.floor(seconds), old = r.best;
        r.best = old === undefined ? used : Math.min(old, used);
        delete r.marks;
        delete r.seconds;
        store();
        cells.forEach(el => el.classList.remove('look'));
        $('say').innerHTML = `<b>完成！</b>花了 ${clock(used)}。` +
            (old === undefined ? '' : used < old ? `打破之前的 ${clock(old)}！` : `最快紀錄 ${clock(old)}。`);
    }

    function change(next) {
        history.push(marks.slice());
        marks = next;
        advice = null;
    }

    function cycle(c) {
        if (won) return;
        const next = marks.slice();
        const cats = catsNow();
        const auto = save.auto && cats.some(cat => L.clash(board, cat, c));
        // 已經自動打叉的格子，下一步直接是放貓
        next[c] = marks[c] === 'c' ? '.' : marks[c] === 'x' || auto ? 'c' : 'x';
        change(next);
        draw();
    }

    // 點一下換狀態；從空白格按住滑動是連續打叉，從叉開始滑是連續擦掉
    let drag = null;
    function cellAt(e) {
        const box = $('board').getBoundingClientRect(), n = board.n;
        const x = Math.floor((e.clientX - box.left) / box.width * n), y = Math.floor((e.clientY - box.top) / box.height * n);
        return x < 0 || y < 0 || x >= n || y >= n ? -1 : y * n + x;
    }
    $('board').addEventListener('pointerdown', e => {
        if (won || e.button || !e.isPrimary) return;
        const c = cellAt(e);
        if (c < 0) return;
        drag = { start: c, last: c, moved: false, paint: marks[c] === '.' ? 'x' : marks[c] === 'x' ? '.' : null };
        $('board').setPointerCapture(e.pointerId);
    });
    $('board').addEventListener('pointermove', e => {
        if (!drag) return;
        const c = cellAt(e);
        if (c < 0 || c === drag.last) return;
        if (!drag.moved) {
            drag.moved = true;
            if (drag.paint) { change(marks.slice()); marks[drag.start] = drag.paint; }
        }
        // 滑太快會跳格，把中間經過的格子補上
        const n = board.n, x0 = drag.last % n, y0 = Math.floor(drag.last / n), dx = c % n - x0, dy = Math.floor(c / n) - y0;
        const steps = Math.max(Math.abs(dx), Math.abs(dy));
        for (let i = 1; drag.paint && i <= steps; i++) {
            const p = Math.round(y0 + dy * i / steps) * n + Math.round(x0 + dx * i / steps);
            if (marks[p] !== 'c') marks[p] = drag.paint;
        }
        drag.last = c;
        draw();
    });
    $('board').addEventListener('pointerup', () => {
        const d = drag;
        drag = null;
        if (d && !d.moved) cycle(d.start);
    });
    $('board').addEventListener('pointercancel', () => { drag = null; });
    $('board').addEventListener('contextmenu', e => e.preventDefault());
    $('board').addEventListener('keydown', e => {
        const n = board.n, c = cells.indexOf(document.activeElement);
        if (c < 0) return;
        const to = { ArrowUp: c - n, ArrowDown: c + n, ArrowLeft: c % n ? c - 1 : -1, ArrowRight: c % n < n - 1 ? c + 1 : -1 }[e.key];
        if (to !== undefined) {
            e.preventDefault();
            if (!cells[to]) return;
            cells[c].tabIndex = -1;
            cells[to].tabIndex = 0;
            cells[to].focus();
        } else if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            if (!e.repeat) cycle(c);
        }
    });

    // ---- 提示：先抓錯，再講出下一步的理由 ----
    function unitName([type, i]) {
        return type === 0 ? `第 ${i + 1} 橫列` : type === 1 ? `第 ${i + 1} 直行` : COLORS[i][0];
    }
    const unitNames = ([type, list]) => list.map(i => unitName([type, i])).join('、');

    function advise() {
        const cats = new Set(catsNow());
        const wrong = [...cats].filter(c => !answer.has(c));
        if (wrong.length) return { text: '框起來的貓放錯了，先拿掉。', look: wrong, apply: '.' };
        const lost = [...answer].filter(c => marks[c] === 'x');
        if (lost.length) return { text: '框起來的格子不該打叉，先擦掉。', look: lost, apply: '.' };
        const crosses = new Set(marks.flatMap((m, c) => m === 'x' ? [c] : []));
        const step = L.nextStep(board, cats, crosses);
        if (!step) return null;
        if (step.kind === 'cat') {
            return { text: `${unitName(step.unit)}只剩這一格能放貓。`, look: step.cells, apply: 'c' };
        }
        if (step.kind === 'block') {
            return { text: `這一格放了貓，${unitName(step.unit)}就沒地方放了，所以打叉。`, look: step.cells, apply: 'x' };
        }
        const many = step.from[1].length > 1;
        return {
            text: `${unitNames(step.from)}的貓一定在${unitNames(step.to)}裡${many ? `，這 ${step.from[1].length} 隻剛好把位置用完` : ''}，所以框起來的格子打叉。`,
            look: step.cells, apply: 'x',
        };
    }

    $('hint').onclick = () => {
        if (advice && advice.apply) {
            const { look, apply } = advice, next = marks.slice();
            look.forEach(c => { next[c] = apply; });
            change(next);
        } else {
            advice = advise();
        }
        draw();
    };
    $('undo').onclick = () => { marks = history.pop(); advice = null; draw(); };
    $('clear').onclick = () => { change(marks.map(() => '.')); draw(); };
    $('again').onclick = () => open(level);
    $('next').onclick = () => open(level + 1);
    $('list').onclick = $('back').onclick = showMenu;

    const auto = $('auto').querySelector('input');
    auto.checked = save.auto;
    auto.onchange = () => { save.auto = auto.checked; store(); draw(); };

    function tick() { $('time').textContent = clock(seconds); }
    setInterval(() => {
        if (level < 0 || won || document.hidden || $('rules').open) return;
        seconds++;
        tick();
    }, 1000);
    document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
    addEventListener('pagehide', leave);

    $('help').onclick = () => $('rules').showModal();
    $('ok').onclick = () => $('rules').close();
    $('rules').addEventListener('close', () => { save.seen = true; store(); });
    showMenu();
    if (!save.seen) $('rules').showModal();
})();
