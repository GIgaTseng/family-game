// 畫面與操作
const COLORS = { I: '#35c9e8', J: '#4a78f0', L: '#f59a32', O: '#f2cf3a', S: '#56cc5e', T: '#b84df0', Z: '#ef5060', G: '#7d7891' };
const REPEAT_DELAY = 160;  // 按住左右鍵多久後開始連續移動
const REPEAT_RATE = 40;
const BEST_KEY = 'tetris2-best';
const MUSIC_KEY = 'tetris2-music';
const SOUND_KEY = 'tetris2-sound';
const NAME_KEY = 'tetris2-name';

const $ = id => document.getElementById(id);
const boardCanvas = $('board');
const nextCanvas = $('next');
const holdCanvas = $('hold');
const rivalCanvas = $('rivalBoard');

const music = new Music();
const sound = new Sound();
try { sound.enabled = localStorage.getItem(SOUND_KEY) !== 'off'; } catch { /* 使用預設值 */ }
const MUSIC_CHOICES = [...Object.keys(TRACKS), 'off'];
let musicChoice = MUSIC_CHOICES[0];
try {
    const saved = localStorage.getItem(MUSIC_KEY);
    if (MUSIC_CHOICES.includes(saved)) musicChoice = saved;
} catch { /* 使用預設值 */ }

let game = new Game();
// 單人：ready、playing、paused、over
// 對戰：lobby（取名字）、waiting、countdown、playing、result
let state = 'ready';
let rival = null;  // 對戰中的對手 { name, cells }，單人遊戲時是 null
let countdownTimer = null;
let cell = 24;
let best = loadBest();
let direction = 0;  // 目前按住的左右方向
let repeatTimer = 0;
let lastTime = 0;

function loadBest() {
    try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
}

function saveBest() {
    if (game.score <= best) return false;
    best = game.score;
    try { localStorage.setItem(BEST_KEY, best); } catch { /* 無痕模式可能無法儲存 */ }
    return true;
}

// ---- 繪圖 ----
function setSize(canvas, w, h) {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    canvas.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0);
}

function layout() {
    const side = document.querySelector('.side').clientWidth;
    // 用 clientWidth：手機上內容暫時超寬時 innerWidth 會變大
    const { clientWidth, clientHeight } = document.documentElement;
    const gap = clientWidth <= 600 ? 6 : 10;
    const width = clientWidth - side * 2 - gap * 2 - 12;
    const touch = $('touch');
    const controls = getComputedStyle(touch).position === 'fixed' ? 0 : touch.offsetHeight;
    const height = clientHeight - 44 - controls - 14;
    cell = Math.max(12, Math.floor(Math.min(width / COLS, height / (ROWS - HIDDEN), 38)));
    setSize(boardCanvas, cell * COLS, cell * (ROWS - HIDDEN));
    setSize(holdCanvas, side, side * 0.7);
    setSize(nextCanvas, side, side * 0.7 * nextCount());
    setSize(rivalCanvas, side, side * 2);
    draw();
}

// 對戰時少顯示幾個預告，空出位置給對手的盤面
function nextCount() { return rival ? 3 : 5; }

function drawRival() {
    const ctx = rivalCanvas.getContext('2d');
    const width = rivalCanvas.clientWidth;
    const size = width / COLS;
    ctx.clearRect(0, 0, width, width * 2);
    [...rival.cells].forEach((type, i) => {
        if (type === '.') return;
        ctx.fillStyle = COLORS[type];
        ctx.fillRect((i % COLS) * size, Math.floor(i / COLS) * size, size - 0.5, size - 0.5);
    });
}

function drawBlock(ctx, x, y, size, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x + 0.5, y + 0.5, size - 1, size - 1);
    ctx.fillStyle = 'rgba(255,255,255,.28)';
    ctx.fillRect(x + 0.5, y + 0.5, size - 1, size * 0.14);
    ctx.fillStyle = 'rgba(0,0,0,.2)';
    ctx.fillRect(x + 0.5, y + size * 0.86, size - 1, size * 0.14 - 0.5);
}

function drawPreview(ctx, type, top, width, dim) {
    const height = width * 0.7;
    const size = width / 4.6;
    const cells = PIECES[type][0];
    const xs = cells.map(c => c[0]);
    const ys = cells.map(c => c[1]);
    const left = (width - (Math.max(...xs) - Math.min(...xs) + 1) * size) / 2 - Math.min(...xs) * size;
    const offset = top + (height - (Math.max(...ys) - Math.min(...ys) + 1) * size) / 2 - Math.min(...ys) * size;
    ctx.globalAlpha = dim ? 0.35 : 1;
    for (const [x, y] of cells) drawBlock(ctx, left + x * size, offset + y * size, size, COLORS[type]);
    ctx.globalAlpha = 1;
}

function draw() {
    const ctx = boardCanvas.getContext('2d');
    const w = cell * COLS;
    const h = cell * (ROWS - HIDDEN);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#1d1833';
    for (let x = 1; x < COLS; x++) ctx.fillRect(x * cell, 0, 1, h);
    for (let y = 1; y < ROWS - HIDDEN; y++) ctx.fillRect(0, y * cell, w, 1);

    // 暫停時不顯示盤面，避免利用暫停慢慢思考
    if (state !== 'paused') {
        game.board.forEach((row, y) => row.forEach((type, x) => {
            if (type) drawBlock(ctx, x * cell, (y - HIDDEN) * cell, cell, COLORS[type]);
        }));
        if (game.clearing) {
            ctx.fillStyle = `rgba(255,255,255,${Math.min(1, game.clearing.time / CLEAR_TIME + 0.2)})`;
            for (const y of game.clearing.rows) ctx.fillRect(0, (y - HIDDEN) * cell, w, cell);
        }
        if (game.piece && !game.over) {
            const color = COLORS[game.piece.type];
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            for (const [x, y] of game.cells({ ...game.piece, y: game.ghostY() })) {
                ctx.strokeRect(x * cell + 2, (y - HIDDEN) * cell + 2, cell - 4, cell - 4);
            }
            for (const [x, y] of game.cells(game.piece)) drawBlock(ctx, x * cell, (y - HIDDEN) * cell, cell, color);
        }
        // 左邊紅條：即將升起的垃圾行數
        const pending = Math.min(game.pendingGarbage, ROWS - HIDDEN);
        ctx.fillStyle = '#ff4d5e';
        ctx.fillRect(0, h - pending * cell, Math.max(4, cell * 0.2), pending * cell);
    }

    const side = holdCanvas.clientWidth;
    const holdCtx = holdCanvas.getContext('2d');
    const nextCtx = nextCanvas.getContext('2d');
    holdCtx.clearRect(0, 0, side, side);
    nextCtx.clearRect(0, 0, side, side * 4);
    if (rival) drawRival();
    if (['playing', 'over', 'result'].includes(state)) {
        if (game.hold) drawPreview(holdCtx, game.hold, 0, side, !game.canHold);
        game.queue.slice(0, nextCount()).forEach((type, i) => drawPreview(nextCtx, type, i * side * 0.7, side));
    }

    $('score').textContent = game.score;
    $('best').textContent = Math.max(best, game.score);
    $('level').textContent = game.level;
    $('lines').textContent = game.lines;
    $('tspins').textContent = game.tspins;
}

function showPopup({ name, spin, points, combo, backToBack }) {
    const popup = $('popup');
    const extra = [backToBack && 'Back-to-Back', combo > 0 && `${combo} Combo`].filter(Boolean).join(' · ');
    popup.textContent = [name, extra, `+${points}`].filter(Boolean).join('\n');
    popup.className = spin === 'none' ? '' : 'tspin';
    void popup.offsetWidth;  // 重新播放動畫
    popup.classList.add('show');
}

// ---- 流程 ----
const VIEWS = {
    ready: { title: 'Tetris T-Spin', message: '把 T 方塊轉進缺口\n就是 T-Spin，分數更高！', start: '單人遊戲', versus: true },
    paused: { title: '暫停中', start: '繼續', back: '回選單' },
    over: { title: '遊戲結束', start: '再玩一次', back: '回選單' },
    lobby: { title: '線上對戰', message: '消越多行，送給對手的垃圾越多', join: true, back: '回選單' },
    waiting: { title: '等待對手…', message: '另一位玩家進來\n就會自動開始', back: '取消' },
    countdown: {},
    playing: {},
    result: { start: '再找對手', back: '回選單' },
};

// text 可以換掉這個畫面預設的 title 和 message
function setState(next, text = {}) {
    state = next;
    direction = 0;
    game.softDrop = false;
    updateMusic();
    if (state === 'over' && saveBest()) text = { message: `${game.score} 分\n新的最高分！` };
    else if (state === 'over') text = { message: `${game.score} 分` };
    const view = { ...VIEWS[state], ...text };
    $('overlay').hidden = state === 'playing';
    for (const id of ['title', 'message', 'start', 'back']) {
        $(id).textContent = view[id] || '';
        $(id).hidden = !view[id];
    }
    $('versus').hidden = !view.versus;
    $('join').hidden = !view.join;
    $('pause').textContent = rival ? '認輸' : state === 'paused' ? '繼續' : '暫停';
    $('pause').style.visibility = state === 'playing' || state === 'paused' ? 'visible' : 'hidden';
    draw();
}

function newGame(random) {
    game = new Game(random);
    game.onLock = hard => sound.land(hard);
    game.onClear = result => {
        showPopup(result);
        if (result.count) sound.clear(result.count, result.count === 4 || result.spin !== 'none');
    };
}

// ---- 對戰 ----
const RESULT_REASONS = {
    topout: { win: '對手堆到頂了', lose: '' },
    left: { win: '對手離開了', lose: '' },
    stalled: { win: '對手太久沒有回應', lose: '太久沒有回應' },
};
let lostSent = false;

const versus = new Versus(message => {
    switch (message.type) {
        case 'waiting': setState('waiting'); break;
        case 'matched': startCountdown(message); break;
        case 'garbage': game.garbage.push(message.lines); break;
        case 'board': if (rival) rival.cells = message.cells; break;
        case 'result': {
            clearInterval(countdownTimer);
            const reason = RESULT_REASONS[message.reason][message.win ? 'win' : 'lose'];
            setState('result', { title: message.win ? '你贏了！' : '你輸了', message: reason });
            break;
        }
    }
}, () => {
    if (state === 'result') return;  // 比賽已經結束，下次配對會重新連線
    clearInterval(countdownTimer);
    setRival(null);
    setState('lobby', { message: '連不上伺服器，請再試一次' });
});

function setRival(value) {
    rival = value;
    document.body.classList.toggle('versus', !!rival);
    $('rivalName').textContent = rival ? rival.name : '';
    layout();
}

function findRival() {
    sound.unlock();
    music.unlock();
    const name = $('name').value.trim();
    try { localStorage.setItem(NAME_KEY, name); } catch { /* 無法儲存就只在這次有效 */ }
    $('name').blur();
    setRival(null);
    setState('waiting', { title: '連線中…', message: '' });
    versus.join(name);
}

function startCountdown({ opponent, seed }) {
    newGame(seededRandom(seed));
    game.onAttack = lines => versus.send('attack', { lines });
    lostSent = false;
    versus.startMatch();
    setRival({ name: opponent, cells: '' });
    sound.clear(4, true);
    let seconds = 3;
    const show = () => setState('countdown', { title: `對手：${opponent}`, message: `${seconds} 秒後開始` });
    show();
    countdownTimer = setInterval(() => {
        seconds--;
        if (seconds) return show();
        clearInterval(countdownTimer);
        setState('playing');
    }, 1000);
}

function backToMenu() {
    versus.close();
    game = new Game();
    setRival(null);
    setState('ready');
}

function updateMusic() {
    $('music').textContent = `音樂：${musicChoice === 'off' ? '關' : TRACKS[musicChoice].name}`;
    if (state === 'playing' && musicChoice !== 'off') music.play(musicChoice);
    else if (state === 'over' || state === 'result') music.stop();
    else music.pause();
}

function updateSound() {
    $('sound').textContent = `音效：${sound.enabled ? '開' : '關'}`;
}

function toggleSound() {
    sound.enabled = !sound.enabled;
    try { localStorage.setItem(SOUND_KEY, sound.enabled ? 'on' : 'off'); } catch { /* 無法儲存就只在這次有效 */ }
    updateSound();
    $('sound').blur();
}

// 依序切換：經典、街機、關
function nextMusic() {
    musicChoice = MUSIC_CHOICES[(MUSIC_CHOICES.indexOf(musicChoice) + 1) % MUSIC_CHOICES.length];
    try { localStorage.setItem(MUSIC_KEY, musicChoice); } catch { /* 無法儲存就只在這次有效 */ }
    updateMusic();
    $('music').blur();
}

function startOrResume() {
    sound.unlock();
    if (state !== 'paused') newGame();
    $('start').blur();  // 避免空白鍵再次觸發按鈕
    setState('playing');
}

function togglePause() {
    if (rival) return;  // 對戰不能暫停
    if (state === 'playing') setState('paused');
    else if (state === 'paused') startOrResume();
    $('pause').blur();
}

function press(action) {
    if (state !== 'playing') return;
    switch (action) {
        case 'left':
        case 'right':
            direction = action === 'left' ? -1 : 1;
            repeatTimer = REPEAT_DELAY;
            game.move(direction);
            break;
        case 'soft': game.softDrop = true; break;
        case 'hard': game.hardDrop(); break;
        case 'cw': game.rotate(1); break;
        case 'ccw': game.rotate(-1); break;
        case 'hold': game.holdPiece(); break;
    }
}

function release(action) {
    if (action === 'left' && direction === -1) direction = 0;
    if (action === 'right' && direction === 1) direction = 0;
    if (action === 'soft') game.softDrop = false;
}

// 用 e.code 而不是 e.key，注音輸入法開著時也能操作
const KEYS = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowDown: 'soft', KeyS: 'soft', ArrowUp: 'hard', KeyW: 'hard',
    KeyX: 'cw', KeyK: 'cw', KeyZ: 'ccw', KeyJ: 'ccw',
    Space: 'hold', KeyC: 'hold', ShiftLeft: 'hold', ShiftRight: 'hold',
};

document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target === $('name')) return;
    if (e.code === 'KeyP' || e.code === 'Escape') {
        if (!e.repeat) togglePause();
        return;
    }
    if (e.code === 'KeyM') {
        if (!e.repeat) nextMusic();
        return;
    }
    const action = KEYS[e.code];
    if (!action || state !== 'playing') return;
    e.preventDefault();
    if (!e.repeat) press(action);
});
document.addEventListener('keyup', e => release(KEYS[e.code]));

for (const button of document.querySelectorAll('#touch button[data-act=hold], #turn button')) {
    const action = button.dataset.act;
    button.addEventListener('pointerdown', e => {
        e.preventDefault();
        button.setPointerCapture(e.pointerId);
        button.classList.add('on');
        press(action);
    });
    for (const type of ['pointerup', 'pointercancel']) {
        button.addEventListener(type, () => {
            button.classList.remove('on');
            release(action);
        });
    }
    button.addEventListener('contextmenu', e => e.preventDefault());
}

// 十字鈕：手指不離開也能滑到別的方向。滑到「上」不算，避免不小心瞬間落下。
const dpad = $('dpad');
let dpadPointer = null;
let dpadAction = null;

function setDpad(action) {
    if (action === dpadAction) return;
    if (dpadAction) release(dpadAction);
    dpadAction = action;
    for (const button of dpad.querySelectorAll('button')) button.classList.toggle('on', button.dataset.act === action);
    if (action) press(action);
}

function dpadDirection(e) {
    const box = dpad.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;
    if (Math.hypot(x, y) < box.width * 0.12) return null;
    if (Math.abs(x) > Math.abs(y)) return x < 0 ? 'left' : 'right';
    return y < 0 ? 'hard' : 'soft';
}

dpad.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (dpadPointer !== null) return;
    dpadPointer = e.pointerId;
    dpad.setPointerCapture(e.pointerId);
    setDpad(dpadDirection(e));
});
dpad.addEventListener('pointermove', e => {
    if (e.pointerId !== dpadPointer) return;
    const action = dpadDirection(e);
    if (action && action !== 'hard') setDpad(action);
});
for (const type of ['pointerup', 'pointercancel']) {
    dpad.addEventListener(type, e => {
        if (e.pointerId !== dpadPointer) return;
        dpadPointer = null;
        setDpad(null);
    });
}
dpad.addEventListener('contextmenu', e => e.preventDefault());

$('start').addEventListener('click', () => (state === 'result' ? findRival() : startOrResume()));
$('versus').addEventListener('click', () => setState('lobby'));
$('back').addEventListener('click', backToMenu);
$('join').addEventListener('submit', e => {
    e.preventDefault();
    findRival();
});
$('pause').addEventListener('click', () => {
    if (rival) versus.send('lost');  // 認輸，等伺服器宣布結果
    else togglePause();
    $('pause').blur();
});
$('music').addEventListener('click', nextMusic);
$('sound').addEventListener('click', toggleSound);
window.addEventListener('blur', () => { if (!rival && state === 'playing') setState('paused'); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !rival && state === 'playing') setState('paused'); });
window.addEventListener('resize', layout);

function loop(time) {
    const dt = Math.min(time - lastTime, 100);
    lastTime = time;
    if (state === 'playing') {
        if (direction) {
            repeatTimer -= dt;
            while (repeatTimer <= 0) {
                game.move(direction);
                repeatTimer += REPEAT_RATE;
            }
        }
        game.tick(dt);
        if (rival) {
            // 輸贏由伺服器決定，因為兩邊可能幾乎同時結束
            if (!game.over) versus.sendBoard(game, time);
            else if (!lostSent) { versus.send('lost'); lostSent = true; }
            draw();
        } else if (game.over) setState('over');
        else draw();
    }
    requestAnimationFrame(loop);
}

try { $('name').value = localStorage.getItem(NAME_KEY) || ''; } catch { /* 留空 */ }
updateSound();
setState('ready');
layout();
requestAnimationFrame(loop);
