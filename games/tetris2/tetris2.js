// 畫面與操作
const COLORS = { I: '#35c9e8', J: '#4a78f0', L: '#f59a32', O: '#f2cf3a', S: '#56cc5e', T: '#b84df0', Z: '#ef5060' };
const REPEAT_DELAY = 160;  // 按住左右鍵多久後開始連續移動
const REPEAT_RATE = 40;
const BEST_KEY = 'tetris2-best';
const MUSIC_KEY = 'tetris2-music';
const SOUND_KEY = 'tetris2-sound';

const $ = id => document.getElementById(id);
const boardCanvas = $('board');
const nextCanvas = $('next');
const holdCanvas = $('hold');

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
let state = 'ready';  // ready、playing、paused、over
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
    setSize(nextCanvas, side, side * 0.7 * 5);
    draw();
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
    }

    const side = holdCanvas.clientWidth;
    const holdCtx = holdCanvas.getContext('2d');
    const nextCtx = nextCanvas.getContext('2d');
    holdCtx.clearRect(0, 0, side, side);
    nextCtx.clearRect(0, 0, side, side * 4);
    if (state === 'playing' || state === 'over') {
        if (game.hold) drawPreview(holdCtx, game.hold, 0, side, !game.canHold);
        game.queue.slice(0, 5).forEach((type, i) => drawPreview(nextCtx, type, i * side * 0.7, side));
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
function setState(next) {
    state = next;
    direction = 0;
    game.softDrop = false;
    updateMusic();
    $('overlay').hidden = state === 'playing';
    $('pause').textContent = state === 'paused' ? '繼續' : '暫停';
    $('pause').style.visibility = state === 'playing' || state === 'paused' ? 'visible' : 'hidden';
    if (state === 'ready') {
        $('message').textContent = '把 T 方塊轉進缺口\n就是 T-Spin，分數更高！';
    } else if (state === 'paused') {
        $('title').textContent = '暫停中';
        $('message').textContent = '';
        $('start').textContent = '繼續';
    } else if (state === 'over') {
        const record = saveBest();
        $('title').textContent = '遊戲結束';
        $('message').textContent = `${game.score} 分${record ? '\n新的最高分！' : ''}`;
        $('start').textContent = '再玩一次';
    }
    draw();
}

function updateMusic() {
    $('music').textContent = `音樂：${musicChoice === 'off' ? '關' : TRACKS[musicChoice].name}`;
    if (state === 'playing' && musicChoice !== 'off') music.play(musicChoice);
    else if (state === 'over') music.stop();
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
    if (state !== 'paused') {
        game = new Game();
        game.onLock = hard => sound.land(hard);
        game.onClear = result => {
            showPopup(result);
            if (result.count) sound.clear(result.count, result.count === 4 || result.spin !== 'none');
        };
    }
    $('start').blur();  // 避免空白鍵再次觸發按鈕
    setState('playing');
}

function togglePause() {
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
    ArrowDown: 'soft', KeyS: 'soft', ArrowUp: 'hard', KeyW: 'hard', Space: 'hard',
    KeyX: 'cw', KeyJ: 'cw', KeyZ: 'ccw', KeyK: 'ccw',
    KeyC: 'hold', ShiftLeft: 'hold', ShiftRight: 'hold',
};

document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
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

$('start').addEventListener('click', startOrResume);
$('pause').addEventListener('click', togglePause);
$('music').addEventListener('click', nextMusic);
$('sound').addEventListener('click', toggleSound);
window.addEventListener('blur', () => { if (state === 'playing') setState('paused'); });
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'playing') setState('paused'); });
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
        if (game.over) setState('over');
        else draw();
    }
    requestAnimationFrame(loop);
}

updateSound();
setState('ready');
layout();
requestAnimationFrame(loop);
