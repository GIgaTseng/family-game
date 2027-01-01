// 數學夜市：畫面、進度、闖關、模擬考。題目在 questions.js，教學在 learn.js。
(function () {
    const { EDITIONS, SKILLS, skillsOf, make, check, answerText, exam: makeExam } = Bank;
    const app = document.getElementById('app'), ask = document.getElementById('ask');
    const KEY = 'math-market-v1', EXAM_MIN = 40;

    /* ── 進度 ── */
    const fresh = () => ({ edition: 'nani', sound: true, skills: {}, stars: {}, wrong: [], exams: [], days: {}, speed: 0, date: '', exam: null });
    let st = fresh();
    try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* 存檔壞了就重新開始 */ }
    if (!EDITIONS[st.edition]) st.edition = 'nani';
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 無痕模式不能存檔 */ } };
    const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const units = () => EDITIONS[st.edition].units;
    const lessons = () => units().flatMap(u => u.lessons);
    const lessonOf = learn => lessons().find(l => l.learn === learn);
    const skill = id => st.skills[id] || { m: 0, n: 0, ok: 0, run: 0, last: 0 };
    const tierOf = id => { const m = skill(id).m; return m < 35 ? 1 : m < 70 ? 2 : 3; };
    const mastery = ids => Math.round(ids.reduce((s, id) => s + skill(id).m, 0) / ids.length);

    // how: 2 第一次就對、1 看提示或第二次才對、0 沒答對
    function record(q, how, mine) {
        const s = { ...skill(q.skill) };
        s.n++; s.last = Date.now();
        if (how === 2) { s.ok++; s.run++; s.m += (100 - s.m) * [0, .25, .35, .45][q.tier]; } else { s.run = 0; s.m = how ? s.m + (60 - s.m) * .12 * (s.m < 60) : s.m * .75; }
        st.skills[q.skill] = s;
        st.days[day()] = (st.days[day()] || 0) + 1;
        if (how === 0) { st.wrong.unshift({ q, mine, at: Date.now() }); st.wrong.length = Math.min(st.wrong.length, 60); }
        if (s.run >= 2) st.wrong = st.wrong.filter(w => w.q.skill !== q.skill);
        save();
    }

    // 該複習的排前面：不熟的、很久沒練的
    const weakest = k => lessons().flatMap(l => l.skills).filter((id, i, a) => a.indexOf(id) === i)
        .map(id => { const s = skill(id); return { id, w: s.n ? 100 - s.m + Math.min(40, (Date.now() - s.last) / 864e5 * 8) : 45 + Math.random() * 20 }; })
        .sort((a, b) => b.w - a.w).slice(0, k).map(x => x.id);

    /* ── 小工具 ── */
    const fmt = s => String(s).replace(/\{([^{}/]+)\/([^{}/]+)\}/g, '<span class="frac"><i>$1</i><i>$2</i></span>');
    const $ = s => app.querySelector(s), on = (s, f) => app.querySelectorAll(s).forEach(e => e.addEventListener('click', () => f(e)));
    const show = html => { stopAll(); app.innerHTML = html; window.scrollTo(0, 0); };
    let timers = [], keyFn = null;
    const every = (f, ms) => timers.push(setInterval(f, ms));
    const stopAll = () => { timers.forEach(clearInterval); timers = []; keyFn = null; };
    const go = h => { if (location.hash === h) route(); else location.hash = h; };
    const top = (title, back = '#home') => `<div class="top"><a href="${back}" aria-label="返回">‹ 返回</a><b>${title}</b><span class="sp"></span></div>`;
    const list = a => `<ol>${a.map(x => `<li>${fmt(x)}</li>`).join('')}</ol>`;
    function confirmBox(text, yes, fn) {
        ask.innerHTML = `<p>${text}</p><div class="acts"><button value="no">取消</button><button class="main" value="yes">${yes}</button></div>`;
        ask.querySelectorAll('button').forEach(b => b.onclick = () => { ask.close(); if (b.value === 'yes') fn(); });
        ask.showModal();
    }
    let audio;
    function beep(ok) {
        if (!st.sound) return;
        try {
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            audio.resume();
            (ok ? [660, 880] : [240]).forEach((f, i) => {
                const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .1;
                o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .22);
                o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .24);
            });
        } catch (e) { /* 沒有聲音也能玩 */ }
    }

    /* ── 圖案 ── */
    const I = '#1d2b45';
    const lamp = on => `<svg viewBox="0 0 34 48" aria-hidden="true"><path d="M17 2V9M17 39V46" stroke="${on ? '#b0632a' : '#9aa7bd'}" stroke-width="3"/><ellipse cx="17" cy="24" rx="14" ry="14.5" fill="${on ? '#e0503f' : '#dfe7f2'}"/><path d="M11 11Q7 24 11 37M17 10V38M23 11Q27 24 23 37" stroke="${on ? '#ffcf4a' : '#b4c0d3'}" stroke-width="2" fill="none"/></svg>`;
    const lamps = k => `<span class="lamps" role="img" aria-label="${k} 盞燈籠，滿分 3 盞">${[1, 2, 3].map(i => lamp(i <= k)).join('')}</span>`;
    const ICON = {
        tea: `<path d="M18 20H46L42 58H22Z" fill="#d98a4a"/><path d="M19.500 32H44.500L42 58H22Z" fill="#c06f30" stroke="none"/><path d="M14 14H50V21H14Z" fill="#fff"/><path d="M34 14L40 2" fill="none"/><circle cx="28" cy="52" r="3" fill="${I}"/><circle cx="36" cy="52" r="3" fill="${I}"/><circle cx="32" cy="45" r="3" fill="${I}"/>`,
        pizza: '<circle cx="32" cy="32" r="27" fill="#e9a94b"/><circle cx="32" cy="32" r="21" fill="#ffd66b"/><path d="M32 32L32 5M32 32L55 45M32 32L9 45" fill="none"/><circle cx="22" cy="24" r="4.500" fill="#d8402f"/><circle cx="43" cy="24" r="4.500" fill="#d8402f"/><circle cx="32" cy="45" r="4.500" fill="#d8402f"/>',
        wheel: `<circle cx="32" cy="32" r="27" fill="#3d4b66"/><circle cx="32" cy="32" r="19" fill="#eef3fa"/><path d="M32 13V51M13 32H51M19 19L45 45M45 19L19 45" fill="none"/><circle cx="32" cy="32" r="5" fill="#ffcf4a"/>`,
        race: '<path d="M4 44V34L14 30L22 18H40L49 30L60 34V44Z" fill="#3f83d1"/><path d="M19 30L25 22H31V30ZM35 30V22H39L44 30Z" fill="#dff0fb"/><circle cx="18" cy="45" r="7" fill="#1d2b45"/><circle cx="46" cy="45" r="7" fill="#1d2b45"/>',
        lamp: '<path d="M2 10Q32 20 62 10" fill="none"/><path d="M14 13V22M32 15V24M50 13V22" fill="none"/><rect x="6" y="22" width="16" height="22" rx="7" fill="#e0503f"/><rect x="24" y="24" width="16" height="22" rx="7" fill="#ffcf4a"/><rect x="42" y="22" width="16" height="22" rx="7" fill="#3fa66b"/>'
    };
    const COLOR = { tea: '#c8622b', pizza: '#d8402f', wheel: '#7a4fa8', race: '#2f6fbd', lamp: '#1f7a55' };
    const STALL = { tea: '奶茶攤', pizza: '披薩攤', wheel: '車輪攤', race: '賽車攤', lamp: '燈籠攤' };
    const icon = k => `<svg viewBox="0 0 64 64" aria-hidden="true" stroke="${I}" stroke-width="2.500" stroke-linejoin="round">${ICON[k]}</svg>`;
    // 排隊的客人：耳朵和顏色不同的小動物
    const EARS = ['<path d="M9 17L10 3L21 10ZM39 17L38 3L27 10Z"/>', '<circle cx="11" cy="11" r="7"/><circle cx="37" cy="11" r="7"/>', '<path d="M14 14Q8 -6 15 1Q21 6 21 12ZM34 14Q40 -6 33 1Q27 6 27 12Z"/>', '<circle cx="14" cy="10" r="7" fill="#fff"/><circle cx="34" cy="10" r="7" fill="#fff"/>'];
    const guest = (i, cls, food) => `<svg class="${cls}" viewBox="0 0 48 52" aria-hidden="true" stroke="${I}" stroke-width="2" stroke-linejoin="round"><g fill="${['#f4b26b', '#b98a63', '#f1f3f8', '#86c96b'][i % 4]}">${EARS[i % 4]}<ellipse cx="24" cy="26" rx="19" ry="16"/></g><circle cx="17" cy="24" r="2" fill="${I}"/><circle cx="31" cy="24" r="2" fill="${I}"/><path d="M19 31Q24 ${cls.includes('ok') ? 38 : 33} 29 31" fill="none"/>${cls.includes('ok') ? `<g transform="translate(25 26) scale(.36)">${ICON[food]}</g>` : ''}</svg>`;

    /* ── 首頁 ── */
    function home() {
        const todo = lessons().find(l => !st.stars[l.learn]), left = lessons().filter(l => (st.stars[l.learn] || 0) < 2).length;
        const now = st.days[day()] || 0, live = st.exam && !st.exam.done;
        let count = '';
        if (st.date) { const [y, m, d] = st.date.split('-').map(Number), t = new Date(); const k = Math.round((new Date(y, m - 1, d) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5); count = k > 0 ? `還有 ${k} 天，${left ? `每天練 ${Math.ceil(left / k)} 課就來得及。` : '每課都有 2 盞燈籠以上，做模擬考保持手感。'}` : k === 0 ? '今天考試，加油！' : '考完了，辛苦了！'; }
        show(`<div class="top"><a href="/">‹ 遊戲首頁</a><span class="sp"></span><button class="mini" id="snd" aria-pressed="${st.sound}">${st.sound ? '音效：開' : '音效：關'}</button></div>
        <section class="hero"><div><h1>數學夜市</h1><p>六上數學期末範圍，第 5 到 8 單元。答對就能幫客人出餐，點亮每一攤的燈籠。</p>
            <div class="seg" role="group" aria-label="課本版本">${Object.keys(EDITIONS).map(k => `<button data-ed="${k}" aria-pressed="${k === st.edition}">${EDITIONS[k].name}</button>`).join('')}</div></div>
            <div class="next"><div><h2>${todo ? `下一課：${todo.name}` : '每一課都開張了'}</h2><p>${now ? `今天已經答了 ${now} 題。` : '今天還沒開始練習。'}</p></div>
            <div class="row">${todo ? `<button class="main" id="go">${Object.keys(st.skills).length ? '繼續學習' : '開始學習'}</button>` : ''}<button id="rev" class="${todo ? '' : 'main'}">幫我挑 10 題</button></div>
            <label class="date">期末考日期 <input type="date" id="date" value="${st.date}"></label>${count ? `<p>${count}</p>` : ''}</div></section>
        <section class="stalls">${units().map(u => `<article class="stall" style="--c:${COLOR[u.stall]}"><div class="awning"></div><header>${icon(u.stall)}<div><small>第 ${u.id} 單元・${STALL[u.stall]}</small><h2>${u.name}</h2></div></header>
            <ul>${u.lessons.map(l => `<li><button data-learn="${l.learn}"><span>${l.name}</span>${lamps(st.stars[l.learn] || 0)}</button></li>`).join('')}</ul></article>`).join('')}</section>
        <section class="tools"><button data-to="#exam">${live ? '繼續模擬考' : '模擬考'}<small>25 題、${EXAM_MIN} 分鐘</small></button><button data-to="#wrong">錯題本<small>${st.wrong.length ? `${st.wrong.length} 題要再練` : '目前沒有錯題'}</small></button><button data-to="#speed">3.14 快手<small>60 秒，最高 ${st.speed} 題</small></button><button data-to="#report">學習紀錄<small>看哪裡熟、哪裡不熟</small></button></section>`);
        on('[data-ed]', b => { st.edition = b.dataset.ed; save(); home(); $(`[data-ed=${st.edition}]`).focus(); });
        on('[data-learn]', b => go('#learn-' + b.dataset.learn));
        on('[data-to]', b => go(b.dataset.to));
        on('#go', () => go('#learn-' + todo.learn));
        on('#rev', () => go('#review'));
        on('#snd', b => { st.sound = !st.sound; save(); b.textContent = st.sound ? '音效：開' : '音效：關'; b.setAttribute('aria-pressed', st.sound); beep(true); });
        $('#date').onchange = e => { st.date = e.target.value; save(); home(); };
    }

    /* ── 教學 ── */
    function learn(key) {
        const l = lessonOf(key), L = Learn[key], u = units().find(x => x.lessons.includes(l));
        const v = Object.fromEntries(L.controls.map(c => [c.k, c.val]));
        show(`${top(`第 ${u.id} 單元・${u.name}`)}<div class="two"><section class="paper stage"><h1>${l.name}</h1><p>${L.goal}</p><div id="draw"></div><p class="say" id="say" aria-live="polite"></p>
            ${L.controls.map(c => `<label class="slide">${c.label}<output id="o-${c.k}"></output><input type="range" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.val}"></label>`).join('')}
            ${L.play ? '<div class="acts"><button id="play">播放</button></div>' : ''}</section>
            <div class="two" style="grid-template-columns:minmax(0,1fr)"><section class="paper"><h2>重點</h2><ul>${L.points.map(p => `<li>${fmt(p)}</li>`).join('')}</ul><p class="trap"><b>小心：</b>${fmt(L.trap)}</p></section>
            <section class="paper"><h2>例題</h2><p>${fmt(L.example[0])}</p><ol id="steps"></ol><div class="acts"><button id="step">看第 1 步</button></div></section>
            <button class="main" id="start">開始練習，服務 8 位客人</button></div></div>`);
        const draw = () => { const r = L.draw(v); $('#draw').innerHTML = r.svg; $('#say').innerHTML = fmt(r.text); L.controls.forEach(c => { $('#o-' + c.k).textContent = c.label.includes('換一種') ? `${v[c.k]} / ${c.max}` : v[c.k]; }); };
        app.querySelectorAll('[data-k]').forEach(i => i.oninput = () => { stopAll(); v[i.dataset.k] = Number(i.value); draw(); });
        draw();
        on('#play', () => {
            stopAll();
            const c = L.controls.find(x => x.k === L.play), input = $(`[data-k=${c.k}]`), steps = (c.max - c.min) / c.step, jump = Math.max(1, Math.round(steps / 60)) * c.step;
            v[c.k] = c.min; draw();
            every(() => { v[c.k] = Math.min(c.max, v[c.k] + jump); input.value = v[c.k]; draw(); if (v[c.k] >= c.max) stopAll(); }, steps > 50 ? 40 : 450);
        });
        let n = 0;
        on('#step', b => { const s = L.example[1]; $('#steps').insertAdjacentHTML('beforeend', `<li>${fmt(s[n++])}</li>`); if (n === s.length) b.parentNode.remove(); else b.textContent = `看第 ${n + 1} 步`; });
        on('#start', () => go('#go-' + key));
    }

    /* ── 作答元件：練習和考試共用 ── */
    const keys = kind => ['7', '8', '9', '⌫', '4', '5', '6', kind === 'ratio' ? ':' : '/', '1', '2', '3', kind === 'ratio' ? '/' : '又', '0', '.'];
    const pad = (q, label) => `<div class="pad">${keys(q.kind).map(k => `<button data-key="${k}"${k === '⌫' ? ' aria-label="刪除"' : ''}>${k}</button>`).join('')}<button class="main" style="grid-column:span 2" data-key="ok">${label}</button></div>`;
    const body = q => `<p class="q">${fmt(q.q)}</p>${q.fig || ''}${q.kind === 'choice' ? '' : `<div class="ans"><output id="in" data-hint="${q.kind === 'ratio' ? '例如 3:5' : '輸入答案'}"></output>${q.unit ? `<b>${q.unit}</b>` : ''}</div>${q.note ? `<p class="muted">${q.note}</p>` : ''}`}`;
    const pretty = s => fmt(String(s).replace(/(\d+)\/(\d+)/g, '{$1/$2}').replace(/:/g, ' : '));
    function typing(value, change, ok) {
        const set = v => { value = v; $('#in').innerHTML = pretty(v); change(v); };
        $('#in').innerHTML = pretty(value);
        const press = k => { if (k === 'ok') ok(value); else if (k === '⌫') set(value.slice(0, -1)); else if (value.length < 12) set(value + k); };
        on('[data-key]', b => press(b.dataset.key));
        keyFn = e => {
            if (ask.open || e.ctrlKey || e.metaKey || e.altKey) return;
            const k = { Enter: 'ok', Backspace: '⌫', '：': ':', ';': ':' }[e.key] || e.key;
            if (k === 'ok' && e.target.closest('button,a')) return;
            if (k === 'ok' || k === '⌫' || /^[\d./:]$/.test(k)) { e.preventDefault(); press(k); }
        };
    }
    // 計算紙：直接寫在題目上面
    function scratch() {
        const sheet = $('.sheet');
        if (sheet.querySelector('canvas')) { sheet.querySelectorAll('canvas,.penbar').forEach(e => e.remove()); return; }
        sheet.insertAdjacentHTML('beforeend', '<canvas aria-label="計算紙"></canvas><div class="penbar"><button>擦掉</button><button>收起來</button></div>');
        const c = sheet.querySelector('canvas'), r = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d');
        c.width = c.clientWidth * r; c.height = c.clientHeight * r; g.scale(r, r); g.lineWidth = 2.5; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#2456a8';
        c.onpointerdown = e => { c.setPointerCapture(e.pointerId); g.beginPath(); g.moveTo(e.offsetX, e.offsetY); g.lineTo(e.offsetX + .1, e.offsetY); g.stroke(); };
        c.onpointermove = e => { if (c.hasPointerCapture(e.pointerId)) { g.lineTo(e.offsetX, e.offsetY); g.stroke(); } };
        const [wipe, close] = sheet.querySelectorAll('.penbar button');
        wipe.onclick = () => g.clearRect(0, 0, c.width, c.height); close.onclick = scratch;
    }

    /* ── 練習 ── */
    function practice({ title, ids, need, food, lesson, back = '#home' }) {
        const S = { served: 0, first: 0, turn: 0, again: [], bag: [] };
        const nextId = () => {
            // 沒答對的題型，隔一題之後再出一次
            const i = S.again.findIndex(a => a.at <= S.turn);
            if (i >= 0) return S.again.splice(i, 1)[0].id;
            if (!S.bag.length) S.bag = ids.slice().sort(() => Math.random() - .5);
            return S.bag.pop();
        };
        function ask1() {
            if (S.served >= need) return finish();
            S.turn++;
            const id = nextId(), q = make(id, tierOf(id));
            let miss = 0, hint = 0, over = false;
            const choice = q.kind === 'choice';
            show(`${top(title, back)}<div class="queue" role="img" aria-label="已服務 ${S.served} 位，共 ${need} 位客人">${Array.from({ length: need }, (_, i) => guest(i, i < S.served ? 'ok' : i === S.served ? 'now' : '', food)).join('')}</div>
                <div class="two"><section class="paper sheet"><div class="tag"><span>${SKILLS[id].name}</span><span>${['', '基本', '進階', '挑戰'][q.tier]}</span></div>${body(q)}
                ${choice ? `<div class="opts">${q.choices.map((c, i) => `<button data-i="${i}">${fmt(c)}</button>`).join('')}</div>` : ''}<div id="fb" aria-live="polite"></div></section>
                <div class="side${choice ? '' : ' keys'}"><div class="acts" style="margin:0 0 8px"><button id="hint">提示</button><button id="pen">計算紙</button></div>${choice ? '' : pad(q, '出餐')}</div></div>`);
            const fb = (cls, html) => { $('#fb').innerHTML = `<div class="note ${cls}">${html}</div>`; $('#fb').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
            const end = (cls, html) => {
                over = true;
                app.querySelector('.side').innerHTML = `<button class="main" id="next" style="width:100%">${S.served >= need ? '看結果' : '下一位客人'}</button>`;
                fb(cls, html); on('#next', ask1); $('#next').focus({ preventScroll: true });
                keyFn = null;
            };
            const answer = a => {
                if (over || (a === '' && !choice)) return;
                const r = check(q, a);
                if (r.bad) return fb('', r.msg);
                beep(r.ok);
                if (r.ok) {
                    const clean = !miss && !hint;
                    S.served++; if (clean) S.first++;
                    record(q, clean ? 2 : 1);
                    const g = app.querySelectorAll('.queue svg')[S.served - 1]; g.outerHTML = guest(S.served - 1, 'ok', food);
                    if (choice) $(`[data-i="${a}"]`).classList.add('yes');
                    return end('good', `<b>${clean ? '答對了，出餐！' : '答對了，客人等到餐點了。'}</b><details><summary>看解法</summary>${list(q.sol)}</details>`);
                }
                miss++;
                if (choice) { const b = $(`[data-i="${a}"]`); b.classList.add('no'); b.disabled = true; }
                if (miss === 1) return fb('bad', `<b>再想一下。</b> ${fmt(r.msg || q.hints[0])}`);
                record(q, 0, choice ? q.choices[a] : a);
                S.again.push({ id, at: S.turn + 2 });
                if (choice) $(`[data-i="${q.ans}"]`).classList.add('yes');
                end('bad', `${r.msg ? `<p>${fmt(r.msg)}</p>` : ''}<b>正確答案是 ${fmt(answerText(q))}</b>${list(q.sol)}<p>等一下會再出一題類似的，到時候試試看。</p>`);
            };
            if (choice) on('[data-i]', b => answer(Number(b.dataset.i))); else typing('', () => {}, answer);
            on('#pen', scratch);
            on('#hint', b => { hint = Math.min(2, hint + 1); fb('', `<b>提示 ${hint}</b><br>${fmt(q.hints[hint - 1])}`); b.textContent = hint < 2 ? '再給一個提示' : '提示用完了'; b.disabled = hint === 2; });
        }
        function finish() {
            const r = S.first / need, k = r >= .85 ? 3 : r >= .6 ? 2 : 1;
            if (lesson) { st.stars[lesson] = Math.max(st.stars[lesson] || 0, k); save(); }
            const all = lessons(), i = all.findIndex(l => l.learn === lesson), nx = i >= 0 && all[i + 1];
            show(`${top(title, back)}<section class="paper center" style="max-width:520px;margin:0 auto"><h1>${k === 3 ? '生意興隆！' : k === 2 ? '客人都吃飽了' : '順利收攤'}</h1>${lesson ? lamps(k) : ''}
                <p>${need} 位客人都拿到餐點。有 ${S.first} 題是第一次就答對、沒有看提示。</p>${lesson && k < 3 ? `<p class="muted">${Math.ceil(need * .85)} 題一次就對，就能點亮 3 盞燈籠。</p>` : ''}
                <div class="acts"><button id="more">再來一輪</button>${nx ? '<button class="main" id="nx">下一課</button>' : '<button class="main" id="hm">回夜市</button>'}</div></section>`);
            on('#more', () => practice({ title, ids, need, food, lesson, back }));
            on('#nx', () => go('#learn-' + nx.learn)); on('#hm', () => go('#home'));
        }
        ask1();
    }

    /* ── 模擬考 ── */
    const leftMs = () => st.exam.start + EXAM_MIN * 6e4 - Date.now();
    function examHome() {
        if (st.exam && !st.exam.done) return examPage();
        show(`${top('模擬考')}<section class="paper" style="max-width:560px;margin:0 auto"><h1>${EDITIONS[st.edition].name}版期末模擬考</h1><ul><li>25 題，每題 4 分，第 5 到 8 單元都會考。</li><li>時間 ${EXAM_MIN} 分鐘，時間到會自動交卷。</li><li>考試時沒有提示，交卷後才看詳解。</li><li>每次題目都不一樣，可以重複練習。</li></ul>
            <div class="acts"><button class="main" id="s">開始考試</button>${st.exam ? '<button id="last">看上次的考卷</button>' : ''}</div></section>`);
        on('#s', () => { const qs = makeExam(st.edition); st.exam = { edition: st.edition, qs, ans: qs.map(() => ''), cur: 0, start: Date.now(), done: false }; save(); examPage(); });
        on('#last', () => examReport());
    }
    function examPage() {
        const E = st.exam;
        if (leftMs() <= 0) return submit();
        const q = E.qs[E.cur], choice = q.kind === 'choice', last = E.cur === 24;
        show(`<div class="top"><a href="#home">‹ 先離開</a><span class="sp"></span><span class="clock" id="t"></span><button class="mini main" id="sub">交卷</button></div>
            <div class="nums">${E.qs.map((_, i) => `<button data-n="${i}" class="${i === E.cur ? 'cur' : E.ans[i] !== '' ? 'done' : ''}" aria-label="第 ${i + 1} 題${E.ans[i] !== '' ? '，已作答' : ''}">${i + 1}</button>`).join('')}</div>
            <div class="two"><section class="paper sheet"><div class="tag"><span>第 ${E.cur + 1} 題</span><span>4 分</span></div>${body(q)}${choice ? `<div class="opts">${q.choices.map((c, i) => `<button data-i="${i}" class="${E.ans[E.cur] === i ? 'sel' : ''}">${fmt(c)}</button>`).join('')}</div>` : ''}<div id="fb"></div></section>
            <div class="side${choice ? '' : ' keys'}"><div class="acts" style="margin:0 0 8px"><button id="prev"${E.cur ? '' : ' disabled'}>上一題</button><button id="pen">計算紙</button>${choice ? `<button id="nx" class="main">${last ? '檢查並交卷' : '下一題'}</button>` : ''}</div>${choice ? '' : pad(q, last ? '完成' : '下一題')}</div></div>`);
        const to = i => { E.cur = i; save(); examPage(); };
        const fwd = () => {
            if (!choice && E.ans[E.cur] !== '') { const r = check(q, E.ans[E.cur]); if (r.bad && !/最簡|很接近/.test(r.msg)) { $('#fb').innerHTML = `<div class="note">${r.msg}</div>`; return; } }
            if (last) confirmSubmit(); else to(E.cur + 1);
        };
        const confirmSubmit = () => { const k = E.ans.filter(a => a === '').length; confirmBox(k ? `還有 ${k} 題沒寫。確定要交卷嗎？` : '25 題都寫完了。要交卷嗎？', '交卷', submit); };
        if (choice) { on('[data-i]', b => { E.ans[E.cur] = Number(b.dataset.i); save(); app.querySelectorAll('[data-i]').forEach(x => x.classList.toggle('sel', x === b)); }); on('#nx', fwd); } else typing(E.ans[E.cur], v => { E.ans[E.cur] = v; save(); }, fwd);
        const nums = $('.nums'), cur = $('.nums .cur'); nums.scrollLeft = cur.offsetLeft - nums.offsetLeft - (nums.clientWidth - cur.offsetWidth) / 2;
        on('[data-n]', b => to(Number(b.dataset.n))); on('#prev', () => to(E.cur - 1)); on('#pen', scratch); on('#sub', confirmSubmit);
        const tick = () => { const s = Math.max(0, Math.ceil(leftMs() / 1000)); $('#t').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (!s) submit(); };
        tick(); every(tick, 1000);
    }
    function submit() {
        const E = st.exam;
        if (ask.open) ask.close();
        E.done = true;
        E.ok = E.qs.map((q, i) => E.ans[i] !== '' && !!check(q, E.ans[i]).ok);
        E.qs.forEach((q, i) => record(q, E.ok[i] ? 2 : 0, E.ans[i] === '' ? '沒有作答' : q.kind === 'choice' ? q.choices[E.ans[i]] : E.ans[i]));
        st.exams.push({ at: Date.now(), edition: E.edition, score: E.ok.filter(Boolean).length * 4 }); st.exams = st.exams.slice(-20);
        save(); examReport();
    }
    function examReport() {
        const E = st.exam, score = E.ok.filter(Boolean).length * 4, bad = E.qs.map((q, i) => ({ q, i })).filter(x => !E.ok[x.i]);
        const weak = [...new Set(bad.map(x => x.q.skill))];
        show(`${top('模擬考成績')}<div class="two"><section class="paper"><p class="score">${score}<small> 分</small></p><p>${score >= 90 ? '準備得很充分。' : score >= 70 ? '基礎不錯，把下面的錯題補起來就更穩了。' : '先練下面最常錯的題型，再考一次看看。'}</p>
            ${EDITIONS[E.edition].units.map(u => { const a = E.qs.map((q, i) => q.part === u.id ? E.ok[i] : null).filter(x => x !== null), k = a.filter(Boolean).length; return `<div class="bar" style="--v:${k / a.length * 100}%"><b>${u.name}</b><span>${k} / ${a.length}</span><i></i></div>`; }).join('')}
            <div class="acts">${weak.length ? '<button class="main" id="fix">練習錯的題型</button>' : ''}<button id="re">再考一次</button></div></section>
            <section class="paper"><h2>${bad.length ? `錯了 ${bad.length} 題` : '全部答對'}</h2>${bad.map(({ q, i }) => missed(q, q.kind === 'choice' && E.ans[i] !== '' ? q.choices[E.ans[i]] : E.ans[i], `第 ${i + 1} 題・${SKILLS[q.skill].name}`)).join('')}</section></div>`);
        on('#fix', () => practice({ title: '補強練習', ids: weak, need: Math.min(10, Math.max(5, weak.length)), food: 'tea' }));
        on('#re', () => { st.exam = null; save(); examHome(); });
    }
    const missed = (q, mine, tag) => `<details class="miss"><summary><b>${tag}</b><br>${fmt(q.q)}</summary>${q.fig || ''}<div class="note bad">你的答案：${mine === '' || mine === undefined ? '沒有作答' : q.kind === 'choice' ? fmt(mine) : pretty(mine)}<br><b>正確答案：${fmt(answerText(q))}</b></div>${list(q.sol)}</details>`;

    /* ── 錯題本、紀錄、快手 ── */
    function wrongBook() {
        const ids = [...new Set(st.wrong.map(w => w.q.skill))];
        show(`${top('錯題本')}<section class="paper" style="max-width:720px;margin:0 auto"><h1>${ids.length ? `${ids.length} 種題型要再練` : '目前沒有錯題'}</h1><p>${ids.length ? '同一種題型連續 2 題一次就對，就會從這裡消失。' : '練習或模擬考答錯的題目，會自動收在這裡。'}</p>
            ${ids.length ? '<div class="acts"><button class="main" id="s">練習類似的題目</button></div>' : ''}${st.wrong.map(w => missed(w.q, w.mine, SKILLS[w.q.skill].name)).join('')}</section>`);
        on('#s', () => practice({ title: '錯題補強', ids: ids.slice(0, 5), need: 6, food: 'tea', back: '#home' }));
    }
    function report() {
        const n = Object.values(st.skills).reduce((a, s) => a + s.n, 0), days = Object.keys(st.days).length;
        show(`${top('學習紀錄')}<div class="two"><section class="paper"><h1>題型熟練度</h1><p>${n ? `練習了 ${days} 天，一共 ${n} 題。點題型可以直接練習。` : '開始練習後，這裡會顯示每種題型熟不熟。'}</p>
            ${units().map(u => `<h2 style="margin-top:20px">${u.name}</h2>${skillsOf(u).map(id => `<button class="bar" data-s="${id}" style="--v:${Math.round(skill(id).m)}%;width:100%;background:none;text-align:left;padding:6px 4px;margin-top:4px"><b>${SKILLS[id].name}</b><span>${skill(id).n ? Math.round(skill(id).m) + '%' : '還沒練'}</span><i></i></button>`).join('')}`).join('')}</section>
            <section class="paper"><h2>模擬考</h2>${st.exams.length ? `<ol>${st.exams.slice().reverse().map(e => `<li>${new Date(e.at).toLocaleDateString('zh-TW')}　${EDITIONS[e.edition].name}　<b>${e.score} 分</b></li>`).join('')}</ol>` : '<p>還沒有考過。</p>'}
            <p class="trap">紀錄只存在這台裝置的瀏覽器裡。</p><div class="acts"><button id="clr">清除全部紀錄</button></div></section></div>`);
        on('[data-s]', b => practice({ title: SKILLS[b.dataset.s].name, ids: [b.dataset.s], need: 5, food: 'tea', back: '#home' }));
        on('#clr', () => confirmBox('學習紀錄、燈籠和錯題都會清掉，沒辦法復原。', '清除', () => { st = { ...fresh(), edition: st.edition }; save(); report(); }));
    }
    function speed() {
        show(`${top('3.14 快手')}<section class="paper center" style="max-width:480px;margin:0 auto"><h1>3.14 的乘法</h1><p>先把常用的 3.14 倍數記起來，考試會算得更快更準。60 秒內能答對幾題？</p><div class="acts"><button class="main" id="s">開始</button></div>
            <details style="text-align:left;margin-top:14px"><summary>先背一下</summary><p>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 15, 16, 25].map(k => `3.14 × ${k} = ${Bank.fix(3.14 * k)}`).join('<br>')}</p></details></section>`);
        on('#s', () => {
            let n = 0, prev = 0; const stop = Date.now() + 60000;
            show(`${top('3.14 快手')}<section class="paper" style="max-width:480px;margin:0 auto"><div class="tag"><b class="clock" id="t">60</b><span id="n">答對 0 題</span></div><div id="g"></div></section>`);
            const ask1 = () => {
                let k; do k = [2, 3, 4, 5, 6, 7, 8, 9, 12, 15, 16, 25][Math.floor(Math.random() * (n < 8 ? 8 : 12))]; while (k === prev); prev = k;
                const a = Bank.fix(3.14 * k), o = new Set([a]); while (o.size < 4) o.add(Bank.fix(a + [3.14, -3.14, 1, -1, .1, -.1, .2, -.2, 2, -2][Math.floor(Math.random() * 10)]));
                $('#g').innerHTML = `<div class="fast">3.14 × ${k}</div><div class="grid2">${[...o].sort((x, y) => x - y).map(x => `<button data-v="${x}">${x}</button>`).join('')}</div>`;
                on('[data-v]', b => { const ok = Number(b.dataset.v) === a; beep(ok); if (ok) { n++; $('#n').textContent = `答對 ${n} 題`; ask1(); } else { b.classList.add('no'); b.disabled = true; } });
            };
            ask1();
            every(() => {
                const s = Math.ceil((stop - Date.now()) / 1000); if (s > 0) return void ($('#t').textContent = s);
                const best = n > st.speed; if (best) { st.speed = n; save(); }
                show(`${top('3.14 快手')}<section class="paper center" style="max-width:480px;margin:0 auto"><p class="score">${n}<small> 題</small></p><p>${best ? '新紀錄！' : `最高紀錄是 ${st.speed} 題。`}</p><div class="acts"><button class="main" id="a">再玩一次</button></div></section>`); on('#a', speed);
            }, 200);
        });
    }

    function route() {
        const [, page, arg] = /^#(\w+)-?(\w*)/.exec(location.hash) || [];
        if (ask.open) ask.close();
        if (page === 'learn' && lessonOf(arg)) return learn(arg);
        if (page === 'go' && lessonOf(arg)) { const l = lessonOf(arg); return practice({ title: l.name, ids: l.skills, need: 8, food: units().find(u => u.lessons.includes(l)).stall, lesson: arg, back: '#learn-' + arg }); }
        if (page === 'review') return practice({ title: '幫你挑的 10 題', ids: weakest(10), need: 10, food: 'tea' });
        ({ exam: examHome, wrong: wrongBook, report, speed }[page] || home)();
    }
    // 從練習畫面按「返回」但網址沒變時（例如成績單開始的補強），也要回到該頁
    app.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === (location.hash || '#home')) { e.preventDefault(); route(); } });
    addEventListener('hashchange', route);
    addEventListener('keydown', e => keyFn && keyFn(e));
    route();
})();
