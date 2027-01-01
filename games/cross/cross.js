(() => {
    const $ = id => document.getElementById(id);
    const canvas = $('road'), c = canvas.getContext('2d');
    let world = null, paused = false, last = 0, clock = 0, cell = 40, ratio = 1, bannerUntil = 0;

    // ---- 紀錄 ----
    const KEY = 'family-cross';
    let save = { frog: 0, dino: 0, sound: true };
    try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY))); } catch (e) { /* 沒有紀錄 */ }
    const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* 無痕模式 */ } };

    // ---- 聲音 ----
    let audio = null;
    function unlock() {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext || !save.sound) return;
        audio = audio || new AudioContext();
        audio.resume();
    }
    // 從 from 滑到 to 的一個音
    function tone(from, to, length, volume, type = 'sine', delay = 0) {
        if (!save.sound || !audio || audio.state !== 'running') return;
        const t = audio.currentTime + delay, osc = audio.createOscillator(), gain = audio.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(from, t);
        osc.frequency.exponentialRampToValueAtTime(to, t + length);
        gain.gain.setValueAtTime(volume, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + length);
        osc.connect(gain).connect(audio.destination);
        osc.start(t);
        osc.stop(t + length);
    }
    const SOUNDS = {
        hop: () => tone(320, 720, 0.13, 0.16),
        walk: () => tone(130, 70, 0.08, 0.2, 'triangle'),
        hit: () => { tone(420, 400, 0.14, 0.1, 'square'); tone(420, 400, 0.2, 0.1, 'square', 0.18); tone(300, 80, 0.4, 0.2, 'triangle', 0.1); },
        clear: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.2, 0.16, 'triangle', i * 0.1)),
        over: () => [392, 330, 262].forEach((f, i) => tone(f, f, 0.3, 0.16, 'triangle', i * 0.2)),
    };
    function showSound() {
        $('sound').textContent = save.sound ? '聲音：開' : '聲音：關';
        $('sound').setAttribute('aria-pressed', save.sound);
    }
    $('sound').onclick = () => { save.sound = !save.sound; store(); showSound(); unlock(); };

    // ---- 畫面切換 ----
    function showMenu() {
        world = null;
        $('menu').hidden = false;
        $('play').hidden = $('pause').hidden = true;
        for (const b of document.querySelectorAll('[data-hero]')) b.querySelector('small').textContent = save[b.dataset.hero] ? `最高 ${save[b.dataset.hero]} 分` : '還沒有紀錄';
    }
    function start(hero) {
        unlock();
        world = new Cross(hero);
        paused = false;
        letGo();
        $('menu').hidden = $('cover').hidden = true;
        $('play').hidden = $('pause').hidden = false;
        fit();
        banner('第 1 關');
    }
    function cover(title, text, button, action) {
        $('cover').hidden = false;
        $('cover').querySelector('h2').textContent = title;
        $('cover').querySelector('p').textContent = text;
        $('go').textContent = button;
        $('go').onclick = action;
        $('pause').hidden = true;
        $('banner').hidden = true;
        $('go').focus({ preventScroll: true });
    }
    function pause() {
        if (!world || paused || world.state === 'over') return;
        paused = true;
        letGo();
        cover('暫停中', `第 ${world.level} 關，${world.score} 分`, '繼續', resume);
    }
    function resume() {
        unlock();
        paused = false;
        $('cover').hidden = true;
        $('pause').hidden = false;
    }
    function banner(text) {
        $('banner').textContent = text;
        $('banner').hidden = false;
        bannerUntil = clock + 1.2;
    }
    $('pause').onclick = pause;
    $('change').onclick = showMenu;
    for (const b of document.querySelectorAll('[data-hero]')) b.onclick = () => start(b.dataset.hero);
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

    function fit() {
        if (!world) return;
        const pad = matchMedia('(pointer: coarse)').matches ? 148 : 44;
        cell = Math.max(24, Math.floor(Math.min((innerWidth - 12) / COLS, (innerHeight - 52 - 36 - pad) / ROWS, 72)));
        ratio = Math.min(3, window.devicePixelRatio || 1);
        canvas.width = COLS * cell * ratio;
        canvas.height = ROWS * cell * ratio;
        canvas.style.width = COLS * cell + 'px';
        canvas.style.height = ROWS * cell + 'px';
        $('play').style.setProperty('--w', COLS * cell + 'px');
    }
    addEventListener('resize', fit);

    // ---- 操作：鍵盤、方向鈕、在馬路上滑動，都變成「按住的方向」----
    const held = new Map();     // 哪個鍵或哪根手指 → 方向
    let touch = null;           // 在馬路上滑動的那根手指
    const active = () => world && !paused && world.state !== 'over';
    function hold(id, dx, dy) {
        if (!active()) return;
        held.delete(id);
        held.set(id, [dx, dy]);
        if (world.hero === 'frog') world.press(dx, dy);
    }
    function drop(id) {
        held.delete(id);
        if (world && !held.size) world.release();
    }
    function letGo() {
        held.clear();
        if (touch) clearTimeout(touch.timer);
        touch = null;
        if (world) world.release();
        for (const b of document.querySelectorAll('#pad .on')) b.classList.remove('on');
    }

    const KEYS = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
    addEventListener('keydown', e => {
        if (!world || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.code === 'KeyP' || e.code === 'Escape') { if (!e.repeat) paused ? resume() : pause(); return; }
        if (!KEYS[e.code]) return;
        e.preventDefault();
        if (!e.repeat) hold(e.code, ...KEYS[e.code]);
    });
    addEventListener('keyup', e => drop(e.code));
    addEventListener('blur', letGo);

    for (const b of document.querySelectorAll('#pad button')) {
        const id = 'pad' + b.dataset.dir;
        b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on'); hold(id, ...b.dataset.dir.split(',').map(Number)); };
        b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { b.classList.remove('on'); drop(id); };
        b.oncontextmenu = e => e.preventDefault();
    }

    // 馬路上：青蛙點一下往前跳、滑一下往那邊跳；恐龍按住後往哪邊拖就往哪邊走
    canvas.onpointerdown = e => {
        if (touch || !active()) return;
        canvas.setPointerCapture(e.pointerId);
        touch = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
        if (world.hero === 'dino') touch.timer = setTimeout(() => { if (touch && !touch.moved) hold('road', 0, -1); }, 120);
    };
    canvas.onpointermove = e => {
        if (!touch || e.pointerId !== touch.id || !active()) return;
        const dx = e.clientX - touch.x, dy = e.clientY - touch.y, far = Math.hypot(dx, dy);
        if (far < (world.hero === 'frog' ? 24 : 14)) return;
        if (world.hero === 'dino') { touch.moved = true; hold('road', dx / far, dy / far); return; }
        if (touch.moved) return;
        touch.moved = true;
        if (Math.abs(dx) > Math.abs(dy)) hold('road', Math.sign(dx), 0); else hold('road', 0, Math.sign(dy));
    };
    canvas.onpointerup = canvas.onpointercancel = e => {
        if (!touch || e.pointerId !== touch.id) return;
        clearTimeout(touch.timer);
        if (e.type === 'pointerup' && !touch.moved && world && world.hero === 'frog') hold('road', 0, -1);
        touch = null;
        drop('road');
    };

    // ---- 主迴圈 ----
    function happened(event) {
        if (SOUNDS[event]) SOUNDS[event]();
        if (event === 'hit' || event === 'level') letGo();     // 回到起點要重新按，才不會直接衝進車陣
        if (event === 'clear') banner(`過關！+${100 * world.level} 分`);
        if (event === 'level') banner(`第 ${world.level} 關`);
        if (event === 'over') {
            const best = save[world.hero], record = world.score > best;
            if (record) { save[world.hero] = world.score; store(); }
            letGo();
            cover(record ? '新紀錄！' : '遊戲結束', `走到第 ${world.level} 關，得到 ${world.score} 分\n最高 ${Math.max(best, world.score)} 分`, '再玩一次', () => start(world.hero));
        }
    }
    function text(id, value) { if ($(id).textContent !== value) $(id).textContent = value; }

    function frame(now) {
        const dt = Math.min(0.05, (now - last) / 1000 || 0);
        last = now;
        if (!paused) clock += dt;
        if (!world) {
            for (const b of document.querySelectorAll('[data-hero]')) {
                const m = b.querySelector('canvas').getContext('2d');
                m.setTransform(1, 0, 0, 1, 0, 0);
                m.clearRect(0, 0, 360, 360);
                m.setTransform(250, 0, 0, 250, 180, 245);
                const t = clock % 1.4;
                if (b.dataset.hero === 'frog') drawFrog(m, { hop: t < 0.5 ? t / 0.5 : null, time: clock });
                else drawDino(m, { walk: clock * 3, moving: true, time: clock });
            }
        } else {
            if (active()) {
                let dx = 0, dy = 0;
                for (const [x, y] of held.values()) { dx += x; dy += y; }
                world.step(dt, dx, dy);
                for (const event of world.events.splice(0)) happened(event);
            }
            if (clock > bannerUntil) $('banner').hidden = true;
            c.setTransform(cell * ratio, 0, 0, cell * ratio, 0, 0);
            drawWorld(c, world, clock);
            text('level', `第 ${world.level} 關`);
            text('score', `${world.score} 分`);
            text('hearts', '♥'.repeat(world.lives) + '♡'.repeat(3 - world.lives));
            $('hearts').setAttribute('aria-label', `剩 ${world.lives} 條命`);
        }
        requestAnimationFrame(frame);
    }

    window.crossGame = { get world() { return world; } };   // 給測試用
    showSound();
    showMenu();
    requestAnimationFrame(frame);
})();
