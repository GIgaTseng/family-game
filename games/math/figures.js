// 題目用的圖形，全部輸出 SVG 字串。圖形是示意圖，只有角度是準的。
(function (root) {
    const INK = '#1d2b45', FILL = '#ffd66b', SOFT = '#dfe7f2', RED = '#d8402f';
    const n = x => Math.round(x * 100) / 100;

    const svg = (w, h, body, label) =>
        `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
    const text = (x, y, s, o = {}) =>
        `<text x="${n(x)}" y="${n(y)}" font-size="${o.size || 15}" font-weight="700" text-anchor="${o.at || 'middle'}" dominant-baseline="middle" fill="${o.fill || INK}" stroke="#fff" stroke-width="4" paint-order="stroke">${s}</text>`;
    const line = (x1, y1, x2, y2, o = {}) =>
        `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${o.c || INK}" stroke-width="${o.w || 2.5}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
    const dot = (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r="3.5" fill="${INK}"/>`;
    const at = (cx, cy, r, deg) => [cx + r * Math.cos(deg * Math.PI / 180), cy - r * Math.sin(deg * Math.PI / 180)];
    const wedge = (cx, cy, r, from, to) => {
        const [x1, y1] = at(cx, cy, r, from), [x2, y2] = at(cx, cy, r, to);
        return `M${n(cx)} ${n(cy)}L${n(x1)} ${n(y1)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 0 ${n(x2)} ${n(y2)}Z`;
    };
    // 長度標示線：兩端有短線
    const measure = (x1, y1, x2, y2, s, side) => {
        const v = x1 === x2;
        const tick = (x, y) => v ? line(x - 4, y, x + 4, y, { w: 1.5 }) : line(x, y - 4, x, y + 4, { w: 1.5 });
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        return line(x1, y1, x2, y2, { w: 1.5 }) + tick(x1, y1) + tick(x2, y2) +
            (v ? text(mx + (side || 1) * 8, my, s, { at: (side || 1) > 0 ? 'start' : 'end' }) : text(mx, my + (side || 1) * 14, s));
    };

    const Fig = {
        svg, text, line, dot, at, wedge, measure, n, INK, FILL, SOFT, RED,

        circle({ r, d, c }) {
            let b = `<circle cx="120" cy="90" r="74" fill="${FILL}" stroke="${INK}" stroke-width="3"/>`;
            if (r) b += line(120, 90, 194, 90) + text(157, 76, r);
            if (d) b += line(46, 90, 194, 90) + text(120, 74, d);
            b += dot(120, 90);
            if (c) b += text(120, 120, c);
            return svg(240, 180, b, '圓形示意圖');
        },

        ring({ R, r }) {
            return svg(240, 180,
                `<circle cx="120" cy="90" r="80" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` +
                `<circle cx="120" cy="90" r="42" fill="#fff" stroke="${INK}" stroke-width="3"/>` +
                line(120, 90, ...at(120, 90, 80, 150)) + line(120, 90, 162, 90) + dot(120, 90) +
                text(68, 48, R) + text(141, 104, r), '圓環示意圖');
        },

        sector({ deg, r, label }) {
            const rot = deg <= 180 ? 90 - deg / 2 : 0;
            const cy = deg < 180 ? 158 : deg === 180 ? 130 : 92;
            const R = deg < 180 ? 128 : deg === 180 ? 100 : 76;
            const [ex, ey] = at(120, cy, R, rot);
            const mid = at(120, cy, deg < 60 ? 62 : 34, rot + deg / 2);
            const k = 22, [ax, ay] = at(120, cy, k, rot), [bx, by] = at(120, cy, k, rot + deg);
            let b = `<path d="${wedge(120, cy, R, rot, rot + deg)}" fill="${FILL}" stroke="${INK}" stroke-width="3"/>`;
            b += `<path d="M${n(ax)} ${n(ay)}A${k} ${k} 0 ${deg > 180 ? 1 : 0} 0 ${n(bx)} ${n(by)}" fill="none" stroke="${RED}" stroke-width="2.5"/>`;
            b += text(mid[0], mid[1] - (deg === 180 ? 8 : 0), label || deg + '°', { fill: RED });
            const off = deg >= 180 ? [0, 15] : [18, 8];
            b += text((120 + ex) / 2 + off[0], (cy + ey) / 2 + off[1], r, { at: deg >= 180 ? 'middle' : 'start' });
            return svg(260, 180, b + dot(120, cy), '扇形示意圖');
        },

        half({ d }) {
            return svg(240, 150, `<path d="M30 112A90 90 0 0 1 210 112Z" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` +
                dot(120, 112) + text(120, 131, d), '半圓示意圖');
        },

        // 長方形兩端接半圓（操場）
        stadium({ a, d }) {
            return svg(280, 170, `<path d="M85 30H195A50 50 0 0 1 195 130H85A50 50 0 0 1 85 30Z" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` +
                line(85, 30, 85, 130, { dash: '5 5', w: 1.8 }) + line(195, 30, 195, 130, { dash: '5 5', w: 1.8 }) +
                text(140, 148, a) + text(101, 80, d, { at: 'start' }), '長方形兩端各接一個半圓');
        },

        // 正方形上面接半圓（拱門）
        arch({ s }) {
            return svg(240, 190, `<path d="M70 80A50 50 0 0 1 170 80V174H70Z" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` +
                line(70, 80, 170, 80, { dash: '5 5', w: 1.8 }) + text(178, 128, s, { at: 'start' }) + text(120, 96, s), '正方形上面接一個半圓');
        },

        squareCircle({ s }) {
            return svg(240, 190, `<rect x="50" y="12" width="140" height="140" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` +
                `<circle cx="120" cy="82" r="70" fill="#fff" stroke="${INK}" stroke-width="3"/>` + measure(50, 164, 190, 164, s), '正方形裡有一個最大的圓，圓以外塗色');
        },

        squareQuarter({ s }) {
            return svg(240, 190, `<rect x="50" y="12" width="140" height="140" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` +
                `<path d="M50 152V12A140 140 0 0 1 190 152Z" fill="#fff" stroke="${INK}" stroke-width="3"/>` + measure(50, 164, 190, 164, s), '正方形裡有一個四分之一圓，圓以外塗色');
        },

        leaf({ s }) {
            return svg(240, 190, `<rect x="50" y="12" width="140" height="140" fill="#fff" stroke="${INK}" stroke-width="2" />` +
                `<path d="M50 12A140 140 0 0 1 190 152A140 140 0 0 1 50 12Z" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` + measure(50, 164, 190, 164, s), '正方形裡兩個四分之一圓重疊成葉子形，葉子塗色');
        },

        // 兩條線段圖，比較兩個量
        bars(rows, unitW) {
            const max = Math.max(...rows.map(r => r.v));
            const u = unitW || 170 / max;
            let b = '';
            rows.forEach((r, i) => {
                const y = 14 + i * 46;
                b += text(50, y + 14, r.name, { at: 'end' });
                for (let k = 0; k < r.v; k++) b += `<rect x="${n(58 + k * u)}" y="${y}" width="${n(u)}" height="28" fill="${i ? '#8fd3c4' : FILL}" stroke="${INK}" stroke-width="2"/>`;
                if (r.note) b += text(66 + r.v * u, y + 14, r.note, { at: 'start' });
            });
            return svg(300, rows.length * 46 + 10, b, '線段圖');
        },

        shadow({ a, b, c }) {
            return svg(300, 170, line(10, 140, 290, 140) +
                line(50, 140, 50, 92, { w: 7, c: '#2b8a7a' }) + line(50, 92, 92, 140, { dash: '5 5', w: 1.8 }) +
                line(160, 140, 160, 20, { w: 7, c: '#b0632a' }) + line(160, 20, 265, 140, { dash: '5 5', w: 1.8 }) +
                line(50, 140, 92, 140, { w: 6, c: '#8b97ab' }) + line(160, 140, 265, 140, { w: 6, c: '#8b97ab' }) +
                text(40, 76, a) + text(71, 157, b) + text(212, 157, c) + text(146, 76, '？', { at: 'end', fill: RED }), '竿子和影子示意圖');
        },

        track(rows) {
            let b = '';
            rows.forEach((r, i) => {
                const y = 24 + i * 52;
                b += line(30, y + 20, 270, y + 20, { c: '#8b97ab', w: 3 }) +
                    `<rect x="32" y="${y - 2}" width="34" height="16" rx="6" fill="${i ? '#2b8a7a' : RED}"/><circle cx="41" cy="${y + 15}" r="5" fill="${INK}"/><circle cx="58" cy="${y + 15}" r="5" fill="${INK}"/>` +
                    text(168, y + 2, r);
            });
            return svg(300, rows.length * 52 + 8, b, '路程示意圖');
        },

        // 間隔：a、b 表示頭、尾有沒有放；loop 是圍成一圈
        gaps(a, b, loop) {
            const ball = (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r="9" fill="${RED}" stroke="${INK}" stroke-width="2"/>`;
            if (loop) {
                let s = `<circle cx="120" cy="85" r="62" fill="#cfe8f5" stroke="${INK}" stroke-width="3"/>`;
                for (let i = 0; i < 8; i++) s += ball(...at(120, 85, 62, i * 45));
                return svg(240, 170, s, '圍成一圈的間隔示意圖');
            }
            let s = line(20, 50, 280, 50, { w: 4, c: '#8b97ab' });
            for (let i = 0; i <= 5; i++) {
                const x = 20 + i * 52;
                if ((i > 0 || a) && (i < 5 || b)) s += ball(x, 50);
                else s += `<path d="M${x - 11} 50V30L${x} 19L${x + 11} 30V50Z" fill="#8fd3c4" stroke="${INK}" stroke-width="2"/>`;
                if (i < 5) s += `<path d="M${x + 10} 64Q${x + 26} 76 ${x + 42} 64" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
            }
            return svg(300, 84, s, '直線間隔示意圖');
        },

        // 方陣：mark 是要強調第幾圈（0 是最外圈），hollow 是空心方陣的層數
        array(cols, rows, mark = 0, hollow) {
            const g = 132 / (Math.max(cols, rows) - 1);
            let s = '';
            for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
                const ring = Math.min(x, y, cols - 1 - x, rows - 1 - y);
                if (hollow && ring >= hollow) continue;
                s += `<circle cx="${n(54 + x * g)}" cy="${n(14 + y * g)}" r="${n(Math.min(9, g * 0.38))}" fill="${ring === mark && !hollow ? RED : FILL}" stroke="${INK}" stroke-width="2"/>`;
            }
            return svg(240, 160, s, '方陣示意圖');
        },

        lamps(list, count) {
            const c = { 紅: '#e0503f', 黃: '#ffcf4a', 綠: '#3fa66b', 藍: '#4b83d6', 紫: '#9460c4' };
            let s = line(8, 14, 292, 14, { w: 2 });
            for (let i = 0; i < count; i++) {
                const x = 24 + i * 29;
                s += line(x, 14, x, 24, { w: 2 }) + `<rect x="${x - 11}" y="24" width="22" height="26" rx="9" fill="${c[list[i % list.length]]}" stroke="${INK}" stroke-width="2"/>`;
            }
            return svg(300, 58, s + text(288, 38, '…', { size: 18 }), '重複排列的燈籠');
        },

        sticks(kind, count) {
            let s = '';
            const w = { w: 4, c: '#b0632a' };
            if (kind === 'sq') for (let i = 0; i <= count; i++) {
                const x = 24 + i * 52;
                s += line(x, 14, x, 66, w);
                if (i < count) s += line(x + 4, 12, x + 48, 12, w) + line(x + 4, 68, x + 48, 68, w);
            } else for (let i = 0; i <= count; i++) {
                const x = 24 + i * 30, up = i % 2;
                s += line(x, up ? 12 : 66, x + 30, up ? 66 : 12, w);
                if (i < count) s += line(x + 4, up ? 10 : 68, x + 56, up ? 10 : 68, w);
            }
            return svg(kind === 'sq' ? 24 + count * 52 + 24 : 84 + count * 30, 80, s, '牙籤排成的圖形');
        },

        combo(a, b) {
            const y = (i, k) => 20 + i * (130 / Math.max(1, k - 1));
            let s = '';
            for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) s += line(60, y(i, a), 190, y(j, b), { w: 1.3, c: '#8b97ab' });
            for (let i = 0; i < a; i++) s += `<rect x="40" y="${n(y(i, a) - 9)}" width="24" height="18" rx="5" fill="${FILL}" stroke="${INK}" stroke-width="2"/>`;
            for (let j = 0; j < b; j++) s += `<circle cx="194" cy="${n(y(j, b))}" r="10" fill="#8fd3c4" stroke="${INK}" stroke-width="2"/>`;
            return svg(240, 170, s, '搭配示意圖');
        },

        table(head, rows) {
            let s = '';
            [head, ...rows].forEach((r, i) => r.forEach((v, j) => {
                const x = 6 + (i ? 70 + (i - 1) * 54 : 0), w = i ? 54 : 70;
                s += `<rect x="${x}" y="${8 + j * 36}" width="${w}" height="36" fill="${i ? '#fff' : SOFT}" stroke="${INK}" stroke-width="1.5"/>` + text(x + w / 2, 27 + j * 36, v);
            }));
            return svg(300, 90, s, '對應表：' + rows.map(r => `${head[0]} ${r[0]}、${head[1]} ${r[1]}`).join('；'));
        }
    };

    if (typeof module !== 'undefined') module.exports = Fig; else root.Fig = Fig;
})(this);
