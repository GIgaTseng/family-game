// 所有圖案都用程式畫，單位是格：一格寬高都是 1，車子朝右、中心在 (0, 0)
const INK = '#2a2f3a', GLASS = '#bfe6f5';

function art(c) {
    c.lineJoin = c.lineCap = 'round';
    const paint = (fill, line = 0.035) => {
        if (fill) { c.fillStyle = fill; c.fill(); }
        if (line) { c.strokeStyle = INK; c.lineWidth = line; c.stroke(); }
    };
    return {
        box(x, y, w, h, r, fill, line) { c.beginPath(); c.roundRect(x, y, w, h, r); paint(fill, line); },
        dot(x, y, r, fill, line = 0) { c.beginPath(); c.arc(x, y, r, 0, 7); paint(fill, line); },
        oval(x, y, rx, ry, fill, line, turn = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, 7); paint(fill, line); },
        shape(path, fill, line) {
            c.beginPath();
            path.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
            c.closePath();
            paint(fill, line);
        },
        line(path, color, width) {
            c.beginPath();
            path.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
            c.strokeStyle = color; c.lineWidth = width; c.stroke();
        },
    };
}

function drawCar(c, car, time) {
    const a = art(c), { kind, len, color } = car, L = len / 2;
    const blink = Math.floor(time * 6) % 2;
    const wheel = (x, r = 0.13) => { a.dot(x, 0.3, r, '#23262e', 0.02); a.dot(x, 0.3, r * 0.45, '#c9ced8'); };
    const lamps = (y = 0.08) => { a.box(L - 0.1, y, 0.08, 0.1, 0.03, '#ffe98a', 0.02); a.box(-L + 0.02, y, 0.07, 0.1, 0.03, '#e23b3b', 0.02); };
    a.oval(0, 0.4, L * 0.95, 0.07, 'rgba(0,0,0,.22)', 0);

    // 轎車外型，計程車、警車、跑車共用
    const saloon = (body, roof = -0.32) => {
        a.shape([[-L * 0.6, -0.05], [-L * 0.38, roof], [L * 0.28, roof], [L * 0.58, -0.05]], body);
        a.shape([[-L * 0.47, -0.06], [-L * 0.31, roof + 0.07], [-L * 0.06, roof + 0.07], [-L * 0.06, -0.06]], GLASS, 0.02);
        a.shape([[L * 0.03, -0.06], [L * 0.03, roof + 0.07], [L * 0.23, roof + 0.07], [L * 0.43, -0.06]], GLASS, 0.02);
        a.box(-L, -0.07, len, 0.35, 0.1, body);
        lamps();
    };
    const rider = (x, shirt, helmet, lean = 0) => {
        a.line([[x - 0.06, 0.04], [x + 0.12, 0.08], [x + 0.08, 0.24]], '#35405a', 0.1);
        a.line([[x - 0.06, 0.02], [x + lean, -0.18]], shirt, 0.17);
        a.line([[x + lean, -0.15], [x + 0.25 + lean * 0.5, -0.06]], shirt, 0.07);
        a.dot(x + 0.03 + lean * 1.4, -0.36, 0.13, helmet, 0.03);
        a.box(x + 0.05 + lean * 1.4, -0.4, 0.11, 0.08, 0.03, GLASS, 0.02);
    };

    switch (kind) {
    case 'bicycle': {
        for (const x of [-0.3, 0.3]) { a.dot(x, 0.24, 0.17, null, 0.045); a.line([[x - 0.1, 0.24], [x + 0.1, 0.24]], '#8b93a3', 0.015); }
        a.line([[-0.3, 0.24], [-0.12, 0.02], [0.2, 0.02], [0.02, 0.24], [-0.3, 0.24]], color, 0.045);
        a.line([[0.3, 0.24], [0.2, -0.08], [0.28, -0.1]], color, 0.045);
        rider(-0.1, '#ffd166', '#ef5b5b', 0.08);
        break;
    }
    case 'scooter':
    case 'delivery':
        wheel(-L + 0.18); wheel(L - 0.18);
        a.shape([[-L + 0.06, 0.1], [-L + 0.1, 0], [-0.02, 0], [0.04, 0.18], [0.22, 0.18], [0.26, -0.12], [0.34, -0.12], [L - 0.1, 0.22], [0.24, 0.3], [-0.1, 0.3]], color);
        a.box(-L + 0.1, -0.05, 0.42, 0.08, 0.04, '#3b3f4a', 0.02);
        a.line([[0.3, -0.1], [0.24, -0.16]], INK, 0.05);
        a.dot(L - 0.18, -0.02, 0.05, '#ffe98a', 0.02);
        rider(kind === 'delivery' ? 0.02 : -0.1, kind === 'delivery' ? '#2fae86' : '#f4f4f0', kind === 'delivery' ? '#2fae86' : '#3f8ee8', 0.02);
        if (kind === 'delivery') { a.box(-L, -0.42, 0.42, 0.38, 0.05, '#2fae86'); a.box(-L + 0.1, -0.3, 0.22, 0.12, 0.03, '#fff', 0); }
        break;
    case 'motorbike':
    case 'racebike': {
        const race = kind === 'racebike';
        wheel(-L + 0.2, 0.17); wheel(L - 0.2, 0.17);
        a.line([[L - 0.2, 0.3], [L - 0.34, -0.1], [L - 0.44, -0.15]], '#8b93a3', 0.05);
        a.box(-0.24, 0.08, 0.42, 0.2, 0.05, '#6d7585');
        a.line([[-0.2, 0.28], [-L + 0.06, 0.24]], '#b9c0cc', 0.06);
        a.shape(race ? [[-L + 0.06, -0.1], [-0.1, 0], [0.12, -0.14], [L - 0.2, -0.16], [L - 0.06, 0.06], [0.26, 0.24], [-0.1, 0.16]]
            : [[-L + 0.08, 0], [-0.1, -0.02], [0.02, -0.12], [0.28, -0.12], [0.34, 0.06], [-0.1, 0.12]], color);
        a.dot(L - 0.26, -0.03, 0.06, '#ffe98a', 0.02);
        rider(-0.12, race ? color : '#3b3f4a', race ? '#fff' : '#f58f3c', race ? 0.14 : 0.03);
        break;
    }
    case 'mini':
        a.box(-L * 0.72, -0.4, len * 0.68, 0.42, 0.17, '#fff');
        a.box(-L * 0.58, -0.31, 0.32, 0.25, 0.06, GLASS, 0.02); a.box(0.02, -0.31, 0.3, 0.25, 0.06, GLASS, 0.02);
        a.box(-L, -0.08, len, 0.37, 0.15, color);
        lamps(0.02); wheel(-L * 0.55); wheel(L * 0.55);
        break;
    case 'sedan': saloon(color); wheel(-L * 0.58); wheel(L * 0.58); break;
    case 'taxi':
        a.box(-0.17, -0.45, 0.3, 0.14, 0.04, '#fff');
        saloon('#ffc928');
        for (let i = 0; i < 8; i++) a.box(-0.4 + i * 0.1, 0.06 + (i % 2) * 0.05, 0.1, 0.05, 0, INK, 0);
        wheel(-L * 0.58); wheel(L * 0.58);
        break;
    case 'police':
        a.box(-0.2, -0.43, 0.18, 0.12, 0.03, blink ? '#ff4b4b' : '#8c2a2a', 0.02); a.box(-0.02, -0.43, 0.18, 0.12, 0.03, blink ? '#22418f' : '#4b8bff', 0.02);
        saloon('#f7f8fa');
        a.box(-L + 0.12, 0.07, len - 0.24, 0.1, 0.02, '#2b62c9', 0);
        wheel(-L * 0.58); wheel(L * 0.58);
        break;
    case 'sports':
        a.box(-L, -0.2, 0.3, 0.06, 0.02, color); a.line([[-L + 0.14, -0.14], [-L + 0.16, 0]], INK, 0.05);
        a.shape([[-L * 0.55, 0], [-L * 0.2, -0.24], [L * 0.12, -0.24], [L * 0.45, 0]], GLASS);
        a.shape([[-L, -0.02], [L * 0.45, -0.02], [L, 0.12], [L, 0.27], [-L, 0.27]], color);
        a.shape([[-L * 0.5, 0.03], [L * 0.5, 0.06], [L * 0.5, 0.11], [-L * 0.5, 0.1]], '#fff', 0);
        a.box(L - 0.18, 0.12, 0.14, 0.05, 0.02, '#ffe98a', 0.02);
        wheel(-L * 0.6, 0.15); wheel(L * 0.56, 0.15);
        break;
    case 'van':
        a.box(-L, -0.42, len * 0.86, 0.7, 0.1, color);
        a.shape([[L * 0.5, -0.4], [L * 0.72, -0.4], [L, -0.02], [L, 0.28], [L * 0.5, 0.28]], color);
        a.shape([[L * 0.5, -0.3], [L * 0.68, -0.3], [L * 0.86, -0.02], [L * 0.5, -0.02]], GLASS, 0.02);
        a.box(-L * 0.82, -0.3, 0.42, 0.25, 0.04, GLASS, 0.02); a.box(-L * 0.25, -0.3, 0.42, 0.25, 0.04, GLASS, 0.02);
        lamps(); wheel(-L * 0.6); wheel(L * 0.6);
        break;
    case 'pickup':
        a.box(-L, -0.1, len, 0.38, 0.06, color);
        a.shape([[-0.06, -0.1], [0.02, -0.4], [0.42, -0.4], [0.6, -0.1]], color);
        a.shape([[0.04, -0.1], [0.09, -0.32], [0.37, -0.32], [0.49, -0.1]], GLASS, 0.02);
        for (const x of [-0.72, -0.45, -0.22]) a.dot(x, -0.17, 0.13, '#8fc95b', 0.03);
        a.box(-L, -0.1, L - 0.06, 0.14, 0.03, color);
        lamps(); wheel(-L * 0.58, 0.15); wheel(L * 0.6, 0.15);
        break;
    case 'bus':
        a.box(-L, -0.48, len, 0.76, 0.1, color);
        a.box(-L + 0.02, 0.03, len - 0.04, 0.08, 0, '#fff', 0);
        for (let i = 0; i < 5; i++) a.box(-L + 0.14 + i * 0.44, -0.37, 0.36, 0.3, 0.04, GLASS, 0.02);
        a.box(L - 0.38, -0.37, 0.32, 0.38, 0.04, GLASS, 0.02);
        lamps(0.12); wheel(-L * 0.6, 0.14); wheel(L * 0.6, 0.14);
        break;
    case 'truck':
        a.box(-L, -0.5, len * 0.7, 0.72, 0.04, '#f4f4f0');
        a.box(-L + 0.14, -0.26, len * 0.7 - 0.28, 0.2, 0.04, color, 0);
        a.box(-L, 0.16, len * 0.95, 0.12, 0.03, '#4a5161');
        a.shape([[L * 0.44, -0.34], [L * 0.8, -0.34], [L, -0.02], [L, 0.28], [L * 0.44, 0.28]], color);
        a.shape([[L * 0.56, -0.25], [L * 0.76, -0.25], [L * 0.89, -0.02], [L * 0.56, -0.02]], GLASS, 0.02);
        a.box(L - 0.1, 0.1, 0.08, 0.1, 0.03, '#ffe98a', 0.02);
        wheel(-L * 0.74, 0.14); wheel(-L * 0.48, 0.14); wheel(L * 0.7, 0.14);
        break;
    case 'ambulance':
        a.box(0.1, -0.55, 0.26, 0.12, 0.04, blink ? '#ff4b4b' : '#8c2a2a', 0.02);
        a.box(-L, -0.45, len * 0.76, 0.73, 0.07, '#fff');
        a.shape([[L * 0.5, -0.3], [L * 0.72, -0.3], [L, -0.02], [L, 0.28], [L * 0.5, 0.28]], '#fff');
        a.shape([[L * 0.54, -0.21], [L * 0.68, -0.21], [L * 0.85, -0.02], [L * 0.54, -0.02]], GLASS, 0.02);
        a.box(-L + 0.02, 0.06, len - 0.04, 0.09, 0, '#ef5b5b', 0);
        a.box(-0.43, -0.33, 0.1, 0.32, 0, '#ef5b5b', 0); a.box(-0.54, -0.22, 0.32, 0.1, 0, '#ef5b5b', 0);
        lamps(0.14); wheel(-L * 0.58, 0.14); wheel(L * 0.62, 0.14);
        break;
    case 'mixer':
        a.box(-L, 0.12, len * 0.95, 0.15, 0.03, '#4a5161');
        a.oval(-L * 0.3, -0.16, 0.62, 0.31, '#f4f4f0', 0.035, -0.16);
        c.save(); c.beginPath(); c.ellipse(-L * 0.3, -0.16, 0.6, 0.29, -0.16, 0, 7); c.clip();
        for (let i = -3; i < 4; i++) { const x = -L * 0.3 + i * 0.36 + (time * 0.5 % 0.36); a.line([[x, -0.55], [x + 0.2, 0.25]], color, 0.1); }
        c.restore();
        a.box(L * 0.42, -0.38, L * 0.56, 0.66, 0.08, color); a.box(L * 0.58, -0.29, L * 0.35, 0.27, 0.04, GLASS, 0.02);
        a.box(L - 0.12, 0.1, 0.08, 0.1, 0.03, '#ffe98a', 0.02);
        wheel(-L * 0.68, 0.14); wheel(-L * 0.36, 0.14); wheel(L * 0.66, 0.14);
        break;
    case 'fire':
        a.box(L * 0.6, -0.54, 0.24, 0.12, 0.04, blink ? '#4b8bff' : '#22418f', 0.02);
        a.box(-L, -0.26, len * 0.72, 0.54, 0.05, '#e03a35');
        a.box(L * 0.4, -0.43, L * 0.6, 0.71, 0.08, '#e03a35'); a.box(L * 0.58, -0.34, L * 0.37, 0.3, 0.04, GLASS, 0.02);
        a.line([[-L + 0.05, -0.34], [L * 0.36, -0.34]], '#dfe3ea', 0.04); a.line([[-L + 0.05, -0.47], [L * 0.36, -0.47]], '#dfe3ea', 0.04);
        for (let x = -L + 0.1; x < L * 0.36; x += 0.19) a.line([[x, -0.34], [x, -0.47]], '#dfe3ea', 0.035);
        for (let i = 0; i < 3; i++) a.box(-L + 0.12 + i * 0.6, -0.16, 0.5, 0.2, 0.03, '#c9ced8', 0.02);
        a.box(-L + 0.02, 0.1, len - 0.04, 0.07, 0, '#ffd84d', 0);
        lamps(0.14); wheel(-L * 0.62, 0.15); wheel(L * 0.66, 0.15);
        break;
    }
}

// 青蛙：hop 是 0～1 的跳躍進度，在空中時身體拉長、腿往後伸
function drawFrog(c, { hop = null, face = 1, dizzy = false, time = 0 } = {}) {
    const a = art(c), air = hop === null ? 0 : Math.sin(Math.PI * hop);
    const breath = hop === null ? Math.sin(time * 4) * 0.012 : 0;
    a.oval(0, 0.33, 0.33 - air * 0.1, 0.08, `rgba(0,0,0,${0.25 - air * 0.1})`, 0);
    c.save();
    c.translate(0, -air * 0.55);
    c.scale(1 - air * 0.1, 1 + air * 0.16 + breath);
    const leg = '#4fa83d', skin = '#6cc551';
    for (const s of [-1, 1]) {
        if (air > 0.15) {
            a.line([[s * 0.2, 0.14], [s * 0.32, 0.3], [s * 0.26, 0.46]], INK, 0.15); a.line([[s * 0.2, 0.14], [s * 0.32, 0.3], [s * 0.26, 0.46]], leg, 0.09);
            a.oval(s * 0.29, 0.5, 0.1, 0.05, leg);
        } else {
            a.oval(s * 0.27, 0.16, 0.13, 0.17, leg, 0.035, s * 0.3);
            a.oval(s * 0.3, 0.32, 0.13, 0.055, leg);
        }
    }
    a.oval(0, 0.06, 0.29, 0.27, skin);
    a.oval(0, 0.16, 0.19, 0.15, '#e6f5b8', 0);
    for (const s of [-1, 1]) a.oval(s * 0.12, 0.32, 0.07, 0.045, skin, 0.03);
    a.oval(0, -0.1, 0.32, 0.2, skin);
    for (const s of [-1, 1]) {
        a.dot(s * 0.17, -0.27, 0.12, skin, 0.035);
        a.dot(s * 0.17, -0.28, 0.083, '#fff');
        if (dizzy) { a.line([[s * 0.17 - 0.045, -0.325], [s * 0.17 + 0.045, -0.235]], INK, 0.03); a.line([[s * 0.17 + 0.045, -0.325], [s * 0.17 - 0.045, -0.235]], INK, 0.03); }
        else { a.dot(s * 0.17 + face * 0.022, -0.28, 0.046, INK); a.dot(s * 0.17 + face * 0.022 + 0.015, -0.3, 0.016, '#fff'); }
        a.oval(s * 0.23, -0.07, 0.05, 0.03, '#f59a9a', 0);
    }
    c.beginPath(); c.arc(0, -0.13, 0.13, 0.35, Math.PI - 0.35); c.strokeStyle = INK; c.lineWidth = 0.03; c.stroke();
    c.restore();
}

// 恐龍：walk 每走一步加 1，兩隻腳輪流抬起
function drawDino(c, { walk = 0, moving = false, face = 1, dizzy = false, time = 0 } = {}) {
    const a = art(c), swing = moving ? Math.sin(walk * Math.PI) : 0;
    const bob = moving ? Math.abs(Math.cos(walk * Math.PI)) * 0.035 : Math.sin(time * 3) * 0.008;
    a.oval(0, 0.37, 0.33, 0.08, 'rgba(0,0,0,.25)', 0);
    c.save();
    c.scale(face, 1);
    const skin = '#f2894b', dark = '#d66a30';
    const foot = (x, s, color) => {
        const fx = x + s * 0.12, fy = 0.34 - Math.max(0, s) * 0.09;
        a.line([[x, 0.14], [fx, fy - 0.03]], INK, 0.19); a.line([[x, 0.14], [fx, fy - 0.03]], color, 0.12);
        a.oval(fx + 0.04, fy, 0.11, 0.055, color);
    };
    foot(0.08, -swing, dark);
    c.translate(0, -bob);
    // 背刺在身體後面
    for (const [x, y] of [[-0.36, 0.0], [-0.24, -0.1], [-0.15, -0.24], [-0.1, -0.4]]) a.shape([[x - 0.02, y + 0.13], [x - 0.11, y - 0.02], [x + 0.1, y]], '#4bb7a5', 0.03);
    c.beginPath();
    c.moveTo(-0.5, 0.06 - swing * 0.03);
    c.quadraticCurveTo(-0.3, 0.1, -0.19, -0.08);
    c.quadraticCurveTo(-0.14, -0.2, -0.13, -0.32);
    c.quadraticCurveTo(-0.1, -0.52, 0.12, -0.52);
    c.lineTo(0.27, -0.5);
    c.quadraticCurveTo(0.44, -0.47, 0.43, -0.34);
    c.quadraticCurveTo(0.42, -0.23, 0.28, -0.23);
    c.lineTo(0.15, -0.22);
    c.quadraticCurveTo(0.25, 0, 0.18, 0.15);
    c.quadraticCurveTo(0.1, 0.28, -0.08, 0.26);
    c.quadraticCurveTo(-0.34, 0.26, -0.5, 0.06 - swing * 0.03);
    c.fillStyle = skin; c.fill(); c.strokeStyle = INK; c.lineWidth = 0.035; c.stroke();
    a.oval(0.1, 0.04, 0.09, 0.17, '#ffe3b8', 0, -0.1);
    a.line([[0.15, -0.06], [0.27, -0.03 + swing * 0.03]], INK, 0.1); a.line([[0.15, -0.06], [0.27, -0.03 + swing * 0.03]], dark, 0.05);
    a.line([[0.24, -0.32], [0.41, -0.33]], INK, 0.025);
    a.dot(0.38, -0.43, 0.014, INK);
    if (dizzy) { a.line([[0.06, -0.44], [0.16, -0.34]], INK, 0.03); a.line([[0.16, -0.44], [0.06, -0.34]], INK, 0.03); }
    else { a.dot(0.12, -0.4, 0.075, '#fff', 0.02); a.dot(0.14, -0.4, 0.04, INK); a.dot(0.153, -0.415, 0.014, '#fff'); }
    a.oval(0.2, -0.28, 0.035, 0.022, '#f9b4a0', 0);
    c.restore();
    c.save(); c.scale(face, 1); foot(-0.06, swing, skin); c.restore();
}

// 每三關換一種天色
const SKIES = [
    { grass: '#8fd06a', tuft: '#6fb44e', road: '#5b6270', curb: '#d9d4c7' },
    { grass: '#e3c67a', tuft: '#c9a552', road: '#6a5f63', curb: '#efe2c6' },
    { grass: '#dfeaf2', tuft: '#b4cbdb', road: '#566476', curb: '#f5f7fa' },
    { grass: '#4f9a78', tuft: '#3a7d60', road: '#3f4660', curb: '#a9aec4' },
];

function drawWorld(c, world, time) {
    const a = art(c), sky = SKIES[Math.floor((world.level - 1) / 3) % SKIES.length];
    const dot = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

    world.rows.forEach((row, y) => {
        if (row.type === 'road') {
            c.fillStyle = sky.road; c.fillRect(0, y, COLS, 1.01);
            if (world.rows[y - 1].type === 'road') for (let x = 0.2; x < COLS; x += 1) a.line([[x, y], [x + 0.45, y]], 'rgba(255,255,255,.75)', 0.05);
            return;
        }
        c.fillStyle = sky.grass; c.fillRect(0, y, COLS, 1.01);
        if (row.type === 'island') {
            // 分隔島：上下有路緣石，中間是草皮和矮樹叢
            c.fillStyle = sky.curb; c.fillRect(0, y, COLS, 0.16); c.fillRect(0, y + 0.84, COLS, 0.17);
            for (let x = 0; x < COLS; x++) { a.line([[x + 0.5, y], [x + 0.5, y + 0.14]], 'rgba(0,0,0,.18)', 0.03); a.line([[x + 0.5, y + 0.86], [x + 0.5, y + 1]], 'rgba(0,0,0,.18)', 0.03); }
        }
        const seed = (row.seed || 0.3) * 90 + y;
        for (let i = 0; i < 7; i++) {
            const x = 0.4 + i * 1.3 + dot(seed + i) * 0.5, h = y + 0.35 + dot(seed + i * 3) * 0.35;
            if (i % 3 === 1 && row.type !== 'goal') {
                const petal = ['#fff', '#ffd84d', '#ff9ec0'][i % 2 + (dot(seed) > 0.5 ? 1 : 0)];
                for (let k = 0; k < 5; k++) a.dot(x + Math.cos(k * 1.26) * 0.06, h + Math.sin(k * 1.26) * 0.06, 0.045, petal);
                a.dot(x, h, 0.035, '#f2a33c');
            } else a.line([[x - 0.07, h - 0.08], [x, h + 0.03], [x + 0.07, h - 0.08]], sky.tuft, 0.05);
        }
        if (row.type === 'goal') drawGoal(a, world.hero, time);
    });

    const p = world.p, up = Math.min(ROWS - 1, Math.floor(p.y));
    world.rows.forEach((row, y) => {
        if (row.type === 'road') for (const car of row.cars) {
            c.save();
            c.translate(car.x, y + 0.53);
            c.scale(row.dir * 0.94, 0.94);
            drawCar(c, car, time + car.len * 3);
            c.restore();
        }
        if (y === up) drawHero(c, world, time);
    });
    if (world.state === 'hit') drawHero(c, world, time);
}

// 青蛙的終點是荷葉池塘，恐龍的終點是放著蛋的窩
function drawGoal(a, hero, time) {
    if (hero === 'frog') {
        a.box(-0.5, -0.5, COLS + 1, 1.36, 0.2, '#62bfe3', 0);
        for (let i = 0; i < 5; i++) a.line([[i * 2 + 0.2 + Math.sin(time + i) * 0.1, 0.18], [i * 2 + 0.6 + Math.sin(time + i) * 0.1, 0.18]], '#b5e4f5', 0.05);
        for (let x = 0; x < COLS; x++) {
            a.oval(x + 0.5, 0.56, 0.41, 0.23, '#4fae5b', 0.03);
            a.line([[x + 0.5, 0.56], [x + 0.8, 0.44]], '#38904a', 0.04);
            if (x % 3 === 1) { for (const d of [-0.1, 0, 0.1]) a.oval(x + 0.24 + d, 0.4, 0.06, 0.11, '#ffb3d0', 0.02, d * 5); }
        }
        return;
    }
    for (let i = 0; i < 3; i++) {
        const x = 1.5 + i * 3;
        for (const s of [-1, 1]) for (let k = 0; k < 3; k++) a.line([[x + s * 0.95, 0.75], [x + s * (0.95 + (k - 1) * 0.22), 0.25 + Math.abs(k - 1) * 0.12]], '#3f9455', 0.09);
        a.oval(x, 0.62, 0.72, 0.24, '#a87442');
        a.oval(x, 0.56, 0.56, 0.16, '#7d5230', 0);
        for (const d of [-0.28, 0, 0.28]) { a.oval(x + d, 0.42, 0.15, 0.2, '#fff6df', 0.03); a.dot(x + d - 0.04, 0.38, 0.035, '#f2894b'); a.dot(x + d + 0.05, 0.47, 0.03, '#4bb7a5'); }
        a.line([[x - 0.66, 0.66], [x - 0.2, 0.76], [x + 0.2, 0.7], [x + 0.66, 0.68]], '#d2a064', 0.05);
    }
}

function drawHero(c, world, time) {
    const p = world.p, hit = world.state === 'hit' || world.state === 'over', a = art(c);
    c.save();
    c.translate(p.x, p.y);
    if (hit) c.rotate(Math.min(1, world.timer * 5) * 0.5 * -p.face);
    if (world.state === 'clear') c.translate(0, -Math.abs(Math.sin(world.timer * 8)) * 0.25);
    const look = { face: p.face, time, dizzy: hit };
    if (world.hero === 'frog') drawFrog(c, { ...look, hop: p.hop && !hit ? p.hop.t : null });
    else drawDino(c, { ...look, walk: p.walk, moving: p.moving && !hit });
    c.restore();
    // 被撞到只是頭昏，頭上轉星星
    if (hit) for (let i = 0; i < 3; i++) {
        const t = time * 5 + i * 2.1, x = p.x + Math.cos(t) * 0.42, y = p.y - 0.55 + Math.sin(t) * 0.12;
        a.shape(Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 0.05 : 0.12, w = k * Math.PI / 5 - Math.PI / 2; return [x + Math.cos(w) * r, y + Math.sin(w) * r]; }), '#ffd84d', 0.025);
    }
}
