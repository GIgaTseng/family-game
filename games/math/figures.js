// 題目用的圖形，全部輸出 SVG 字串。圖形是示意圖，只有角度是準的。
// 藍色是長度標記：細虛線是輔助線，兩端有箭頭的線標出「從哪裡量到哪裡」。
(function (root) {
    const INK = '#1d2b45', FILL = '#ffd66b', SOFT = '#dfe7f2', RED = '#d8402f', DIM = '#1f5fbf', GREEN = '#2b8a7a';
    const n = x => Math.round(x * 100) / 100;

    // y0：需要往上多留空間時，從負的座標開始
    const svg = (w, h, body, label, x0 = 0, y0 = 0) =>
        `<svg viewBox="${n(x0)} ${n(y0)} ${n(w)} ${n(h)}" role="img" aria-label="${label}" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
    const text = (x, y, s, o = {}) => Array.isArray(s) ? s.map((t, i) => text(x, y + (i - (s.length - 1) / 2) * 19, t, o)).join('') :
        `<text x="${n(x)}" y="${n(y)}" font-size="${o.size || 15}" font-weight="700" text-anchor="${o.at || 'middle'}" dominant-baseline="middle" fill="${o.fill || INK}" stroke="#fff" stroke-width="4" paint-order="stroke">${s}</text>`;
    const line = (x1, y1, x2, y2, o = {}) =>
        `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${o.c || INK}" stroke-width="${o.w || 2.5}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
    const dot = (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r="3.5" fill="${INK}"/>`;
    const at = (cx, cy, r, deg) => [cx + r * Math.cos(deg * Math.PI / 180), cy - r * Math.sin(deg * Math.PI / 180)];
    const wedge = (cx, cy, r, from, to) => {
        const [x1, y1] = at(cx, cy, r, from), [x2, y2] = at(cx, cy, r, to);
        return `M${n(cx)} ${n(cy)}L${n(x1)} ${n(y1)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 0 ${n(x2)} ${n(y2)}Z`;
    };
    const aux = (x1, y1, x2, y2) => line(x1, y1, x2, y2, { c: DIM, w: 1.6, dash: '4 5' });
    const arrow = (x, y, dx, dy, a) => `<path d="M${n(x)} ${n(y)}L${n(x - dx * a - dy * a * 0.5)} ${n(y - dy * a + dx * a * 0.5)}L${n(x - dx * a + dy * a * 0.5)} ${n(y - dy * a - dx * a * 0.5)}Z" fill="${DIM}"/>`;
    // 長度標記：把 (x1,y1)–(x2,y2) 這一段平移 off 畫成雙箭頭，再用虛線連回原來的兩個端點。
    // 由左往右量時，off 是正的就往下移。end：標籤放在箭頭線的尾端，適合很短的線段。
    const dim = (x1, y1, x2, y2, s, { off = 16, end, size = 16 } = {}) => {
        const L = Math.hypot(x2 - x1, y2 - y1), dx = (x2 - x1) / L, dy = (y2 - y1) / L, nx = -dy, ny = dx, k = Math.sign(off) || 1;
        const a = [x1 + nx * off, y1 + ny * off], b = [x2 + nx * off, y2 + ny * off], h = Math.min(9, L * 0.4);
        let g = off ? aux(x1, y1, a[0] + nx * k * 4, a[1] + ny * k * 4) + aux(x2, y2, b[0] + nx * k * 4, b[1] + ny * k * 4) : '';
        g += line(...a, ...b, { c: DIM, w: 2 }) + arrow(...a, -dx, -dy, h) + arrow(...b, dx, dy, h);
        if (!s) return g;
        if (end) return g + text(b[0] + dx * 9, b[1] + dy * 9, s, { at: 'start', fill: DIM, size });
        const wx = nx * k, wy = ny * k, tall = (Array.isArray(s) ? s.length * 9.5 : 9.5) + (Math.abs(wx) > 0.35 ? 0 : Math.abs(wx) * 50);
        return g + text((a[0] + b[0]) / 2 + wx * 9, (a[1] + b[1]) / 2 + wy * (tall + 5), s, { at: wx > 0.35 ? 'start' : wx < -0.35 ? 'end' : 'middle', fill: DIM, size });
    };
    const square = (x, y, sx, sy) => `<path d="M${x + 11 * sx} ${y}V${y + 11 * sy}H${x}" fill="none" stroke="${INK}" stroke-width="1.6"/>`;

    const Fig = {
        svg, text, line, dot, at, wedge, aux, dim, n, INK, FILL, SOFT, RED, DIM, GREEN,

        // r、d 是要標的半徑、直徑；c 是圓周長；cut 是平均切成幾片
        circle({ r, d, c, cut }) {
            const R = 62, x = 120, y = 66;
            let b = `<circle cx="${x}" cy="${y}" r="${R}" fill="${FILL}" stroke="${c ? GREEN : INK}" stroke-width="${c ? 5 : 3}"/>`;
            for (let i = 0; i < (cut || 0); i++) b += line(x, y, ...at(x, y, R, i * 360 / cut), { w: 1.8 });
            b += line(d ? x - R : x, y, x + R, y, { c: DIM, w: 3 }) + dot(x, y);
            b += dim(d ? x - R : x, y, x + R, y, d ? `直徑 ${d}` : `半徑 ${r}`, { off: R + 14 });
            if (c) { const [px, py] = at(x, y, R + 3, 50); b += line(px, py, px + 16, py - 7, { c: GREEN, w: 2 }) + text(px + 20, py - 7, ['圓周長', c], { at: 'start', fill: GREEN }); }
            return svg(c ? 290 : 240, c ? 188 : 172, b, '圓形示意圖', 0, c ? -16 : 0);
        },

        // 長方形，長寬照 a : b 的比例
        rect({ a, b, l, w }) {
            const W = Math.min(190, 112 * a / b), H = W * b / a, x = 12;
            return svg(290, H + 54, `<rect x="${x}" y="6" width="${n(W)}" height="${n(H)}" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` + square(x, n(6 + H), 1, -1) +
                dim(x, 6 + H, x + W, 6 + H, l) + dim(x + W, 6 + H, x + W, 6, w), '長方形示意圖');
        },

        // 圓切開後上下交錯，拼成近似的長方形
        slices({ r }) {
            const R = 70, k = 16, h = Math.PI * R / k;
            let b = '';
            for (let i = 0; i < k; i++) { const up = i % 2, x = 16 + (i + 0.5) * h, y = up ? 8 : 8 + R; b += `<path d="${up ? wedge(x, y, R, 270 - 180 / k, 270 + 180 / k) : wedge(x, y, R, 90 - 180 / k, 90 + 180 / k)}" fill="${up ? '#8fd3c4' : FILL}" stroke="${INK}" stroke-width="1.5"/>`; }
            const E = 16 + (k - 0.5) * h;
            return svg(330, 128, b + dim(16 + h / 2, 8 + R, E, 8 + R, '長 ？公分') + dim(E, 8 + R, E, 8, ['半徑', r], { off: 20 }), '圓切開後拼成近似的長方形');
        },

        // 輪子滾 1 圈；size 是 ['r' 或 'd', 標籤]
        wheel([k, s]) {
            const R = 42, y = 50, w = x => `<circle cx="${x}" cy="${y}" r="${R}" fill="#fff" stroke="${INK}" stroke-width="5"/>` + [0, 60, 120].map(a => line(...at(x, y, R, a), ...at(x, y, R, a + 180), { c: '#b9c3d3', w: 1.5 })).join('');
            return svg(330, 150, line(6, 95, 324, 95, { c: '#8b97ab', w: 3 }) + `<g opacity=".45">${w(276)}</g>` + w(54) +
                line(k === 'd' ? 54 - R : 54, y, 54 + R, y, { c: DIM, w: 3 }) + dot(54, y) + dot(276, y) +
                text(104, 30, `${k === 'd' ? '直徑' : '半徑'} ${s}`, { at: 'start', fill: DIM, size: 16 }) + line(100, 34, 54 + R * 0.55, y - 2, { c: DIM, w: 1.4 }) +
                dim(54, 95, 276, 95, '滾 1 圈 = 1 個圓周長', { off: 20 }), '輪子滾一圈');
        },

        // 同心圓：inner、outer 是 [標籤, 要標的是 'r' 半徑、'd' 直徑或 'w' 環的寬]
        ring(inner, outer) {
            const x = 88, y = 82, R = 78, r = 44;
            const row = ([s, k], rad, off) => dim(k === 'd' ? x - rad : k === 'w' ? x + r : x, y, x + rad, y, s, { off, end: true });
            return svg(318, 222,
                `<circle cx="${x}" cy="${y}" r="${R}" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` +
                `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="3"/>` +
                line(inner[1] === 'd' ? x - r : x, y, x + R, y, { c: DIM, w: 2.5 }) + dot(x, y) +
                row(outer, R, R + 18) + row(inner, r, R + 46), '圓環示意圖');
        },

        // arc：在弧上標出文字；cut：用虛線畫出剪掉的部分
        sector({ deg, r, label, arc, cut }) {
            const rot = deg < 180 ? 90 - deg / 2 : 0, full = deg > 180 || cut;
            const cx = 130, cy = full ? 92 : deg === 180 ? 112 : 146, R = full ? 78 : deg === 180 ? 96 : 122;
            const [ex, ey] = at(cx, cy, R, rot), [fx, fy] = at(cx, cy, R, rot + deg), big = deg > 180 ? 1 : 0;
            const mid = at(cx, cy, deg < 60 ? 62 : 38, rot + deg / 2);
            const k = 22, [ax, ay] = at(cx, cy, k, rot), [bx, by] = at(cx, cy, k, rot + deg);
            let b = cut ? `<path d="${wedge(cx, cy, R, deg, 360)}" fill="none" stroke="#8b97ab" stroke-width="2" stroke-dasharray="6 6"/>` : '';
            b += `<path d="${wedge(cx, cy, R, rot, rot + deg)}" fill="${FILL}" stroke="${INK}" stroke-width="3"/>`;
            if (arc) b += `<path d="M${n(ex)} ${n(ey)}A${R} ${R} 0 ${big} 0 ${n(fx)} ${n(fy)}" fill="none" stroke="${GREEN}" stroke-width="6"/>`;
            if (!cut) b += `<path d="M${n(ax)} ${n(ay)}A${k} ${k} 0 ${big} 0 ${n(bx)} ${n(by)}" fill="none" stroke="${RED}" stroke-width="2.5"/>`;
            else { const c = at(cx, cy, 46, deg === 180 ? 225 : (deg + 360) / 2); b += text(c[0], c[1], ['剪掉', cut], { fill: RED }); }
            b += text(mid[0], mid[1], label || deg + '°', { fill: cut ? INK : RED });
            if (r) b += line(cx, cy, ex, ey, { c: DIM, w: 3 }) + dim(cx, cy, ex, ey, `半徑 ${r}`, { off: full ? R + 18 : 16 });
            if (arc) { const [tx, ty] = at(cx, cy, R + 8, full ? 135 : 90); b += text(tx, ty - 8, arc, { fill: GREEN, at: full ? 'end' : 'middle' }); }
            const top = full ? 6 : cy - R - (arc ? 28 : 4), low = full ? cy + R + (r ? 44 : 6) : cy + (r ? 46 : 8);
            return svg(300, low - top, b + dot(cx, cy), '扇形示意圖', -10, top);
        },

        half({ d }) {
            return svg(240, 142, `<path d="M30 98A90 90 0 0 1 210 98Z" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` +
                line(30, 98, 210, 98, { c: DIM, w: 3 }) + dot(120, 98) + dim(30, 98, 210, 98, `直徑 ${d}`), '半圓示意圖');
        },

        // 長方形兩端接半圓（操場）
        stadium({ a, d, name = '長' }) {
            return svg(318, 160, `<path d="M62 12H172A50 50 0 0 1 172 112H62A50 50 0 0 1 62 12Z" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` +
                aux(62, 12, 62, 112) + aux(172, 12, 172, 112) + dot(62, 62) + dot(172, 62) +
                dim(62, 112, 172, 112, `${name} ${a}`) + dim(172, 112, 172, 12, ['直徑', d], { off: 66 }), '長方形兩端各接一個半圓');
        },

        // 正方形上面接半圓（拱門）
        arch({ s }) {
            return svg(270, 204, `<path d="M62 62A50 50 0 0 1 162 62V162H62Z" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` +
                aux(62, 62, 162, 62) + aux(112, 62, 112, 13) + dot(112, 62) + text(117, 38, '半徑', { at: 'start', fill: DIM, size: 14 }) +
                dim(62, 162, 162, 162, `邊長 ${s}`) + dim(162, 162, 162, 62, ['邊長', s]), '正方形上面接一個半圓', 0, 4);
        },

        squareCircle({ s, fill = FILL }) {
            return svg(290, 196, `<rect x="40" y="8" width="140" height="140" fill="${fill}" stroke="${INK}" stroke-width="3"/>` +
                `<circle cx="110" cy="78" r="70" fill="#fff" stroke="${INK}" stroke-width="3"/>` +
                aux(40, 78, 180, 78) + dot(110, 78) + text(110, 62, '直徑', { fill: DIM, size: 14 }) +
                dim(40, 148, 180, 148, `邊長 ${s}`) + dim(180, 148, 180, 8, ['邊長', s]), '正方形裡有一個最大的圓');
        },

        squareQuarter({ s }) {
            const [x, y] = at(40, 148, 140, 45);
            return svg(290, 196, `<rect x="40" y="8" width="140" height="140" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` +
                `<path d="M40 148V8A140 140 0 0 1 180 148Z" fill="#fff" stroke="${INK}" stroke-width="3"/>` + square(40, 148, 1, -1) +
                aux(40, 148, x, y) + dot(40, 148) + text(92, 84, '半徑', { at: 'end', fill: DIM, size: 14 }) +
                dim(40, 148, 180, 148, `邊長 ${s}`) + dim(180, 148, 180, 8, ['邊長', s]), '正方形裡有一個四分之一圓，圓以外塗色');
        },

        leaf({ s }) {
            const a = at(40, 148, 140, 68), b = at(180, 8, 140, 248);
            return svg(290, 196, `<rect x="40" y="8" width="140" height="140" fill="#fff" stroke="${INK}" stroke-width="2" />` +
                `<path d="M40 8A140 140 0 0 1 180 148A140 140 0 0 1 40 8Z" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` + square(40, 148, 1, -1) + square(180, 8, -1, 1) +
                aux(40, 148, ...a) + aux(180, 8, ...b) + dot(40, 148) + dot(180, 8) +
                text(66, 112, '半徑', { at: 'start', fill: DIM, size: 14 }) + text(154, 44, '半徑', { at: 'end', fill: DIM, size: 14 }) +
                dim(40, 148, 180, 148, `邊長 ${s}`) + dim(180, 148, 180, 8, ['邊長', s]), '正方形裡兩個四分之一圓重疊成葉子形，葉子塗色');
        },

        // 兩條線段圖，比較兩個量。note 標在長條下面；total 標兩條合起來；diff 標相差的部分（第一條要比較長）
        bars(rows, { unitW, total, diff } = {}) {
            const max = Math.max(...rows.map(r => r.v)), u = unitW || 170 / max, H = 66, X = 58;
            let b = '';
            rows.forEach((r, i) => {
                const y = 8 + i * H;
                b += text(X - 8, y + 14, r.name, { at: 'end' });
                for (let k = 0; k < r.v; k++) b += `<rect x="${n(X + k * u)}" y="${y}" width="${n(u)}" height="28" fill="${i ? '#8fd3c4' : FILL}" stroke="${INK}" stroke-width="2"/>`;
                if (r.note) b += dim(X, y + 28, X + r.v * u, y + 28, r.note, { off: 11 });
            });
            if (diff) b += aux(X + rows[0].v * u, 36, X + rows[0].v * u, 8 + H + 14) + dim(X + rows[1].v * u, 8 + H + 14, X + rows[0].v * u, 8 + H + 14, diff, { off: 0, end: true });
            if (total) { const x = X + max * u + 10; b += `<path d="M${n(x)} 8q8 0 8 10V${H / 2 + 12}q0 9 8 9q-8 0 -8 9V${H + 26}q0 10 -8 10" fill="none" stroke="${DIM}" stroke-width="2"/>` + text(x + 21, H / 2 + 21, total, { at: 'start', fill: DIM }); }
            return svg(330, rows.length * H + 10, b, '線段圖');
        },

        // a 竿高、b 竿影、c 另一個影子
        shadow({ a, b, c }) {
            return svg(336, 176, line(6, 134, 324, 134) +
                line(84, 134, 84, 86, { w: 7, c: GREEN }) + line(84, 86, 126, 134, { dash: '5 5', w: 1.8 }) +
                line(200, 134, 200, 14, { w: 7, c: '#b0632a' }) + line(200, 14, 305, 134, { dash: '5 5', w: 1.8 }) +
                line(84, 134, 126, 134, { w: 6, c: '#8b97ab' }) + line(200, 134, 305, 134, { w: 6, c: '#8b97ab' }) +
                dim(84, 86, 84, 134, ['高', a], { off: 14 }) + dim(84, 134, 126, 134, `影長 ${b}`) +
                dim(200, 14, 200, 134, ['高', '？'], { off: 14 }) + dim(200, 134, 305, 134, `影長 ${c}`), '竿子和影子示意圖', -10);
        },

        // rows：[距離（公尺）, 時間]，線的長短照距離的比例
        track(rows) {
            const max = Math.max(...rows.map(r => r[0]));
            let b = '';
            rows.forEach(([d, t, name], i) => {
                const y = 24 + i * 76, x = 62, e = x + 236 * d / max;
                b += text(x - 8, y + 8, name, { at: 'end' }) + line(x, y + 20, e, y + 20, { c: '#8b97ab', w: 3 }) +
                    `<rect x="${x + 2}" y="${y - 2}" width="34" height="16" rx="6" fill="${i ? GREEN : RED}"/><circle cx="${x + 11}" cy="${y + 15}" r="5" fill="${INK}"/><circle cx="${x + 28}" cy="${y + 15}" r="5" fill="${INK}"/>` +
                    text(x + 46, y + 4, `花了 ${t}`, { at: 'start' }) + dim(x, y + 20, e, y + 20, `${d} 公尺`, { off: 11 });
            });
            return svg(320, rows.length * 76 + 4, b, '路程示意圖', 0, 10);
        },

        // 間隔：a、b 表示頭、尾有沒有放；loop 是圍成一圈；each、all 是每個間隔和全長的標籤。中間用「…」表示沒有全部畫出來
        gaps(a, b, loop, { each, all } = {}) {
            const ball = (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r="9" fill="${RED}" stroke="${INK}" stroke-width="2"/>`;
            const dots = (x, y) => `<rect x="${n(x - 15)}" y="${n(y - 9)}" width="30" height="18" fill="#fff"/>` + [-8, 0, 8].map(d => `<circle cx="${n(x + d)}" cy="${n(y)}" r="2.4" fill="${INK}"/>`).join('');
            if (loop) {
                let s = `<circle cx="100" cy="88" r="66" fill="#cfe8f5" stroke="${INK}" stroke-width="3"/>`;
                for (let i = 0; i < 9; i++) if (i !== 6) s += ball(...at(100, 88, 66, i * 40));
                s += `<g transform="rotate(30 ${at(100, 88, 66, 240).map(n).join(' ')})">${dots(...at(100, 88, 66, 240))}</g>` + text(100, 88, all, { fill: DIM });
                const p = at(100, 88, 66, 0), q = at(100, 88, 66, 40);
                return svg(290, 176, s + dim(...q, ...p, each, { off: -24 }), '圍成一圈的間隔示意圖');
            }
            const X = i => 24 + i * 54;
            let s = line(X(0), 62, X(5), 62, { w: 4, c: '#8b97ab' }) + dots(X(2.5), 62);
            for (let i = 0; i <= 5; i++) {
                const x = X(i);
                if ((i > 0 || a) && (i < 5 || b)) s += ball(x, 62);
                else s += `<path d="M${x - 11} 62V42L${x} 31L${x + 11} 42V62Z" fill="#8fd3c4" stroke="${INK}" stroke-width="2"/>`;
            }
            return svg(318, 128, dim(X(1), 62, X(2), 62, each, { off: -24 }) + dim(X(0), 62, X(5), 62, all, { off: 24 }) + s, '直線間隔示意圖', 0, 2);
        },

        // 方陣：mark 是要強調第幾圈（0 是最外圈），hollow 是空心方陣的層數，side 是每邊的標籤，part 表示圖上沒有畫出全部，grow 強調多出來的一行一列
        array(cols, rows, mark = 0, hollow, { side, part, grow } = {}) {
            const g = 126 / (Math.max(cols, rows) - 1), r = Math.min(9, g * 0.38), X = 50, Y = 14, E = X + (cols - 1) * g, B = Y + (rows - 1) * g;
            let s = '';
            for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
                const ring = Math.min(x, y, cols - 1 - x, rows - 1 - y);
                if (hollow && ring >= hollow) continue;
                s += `<circle cx="${n(X + x * g)}" cy="${n(Y + y * g)}" r="${n(r)}" fill="${(grow ? x === cols - 1 || y === 0 : ring === mark && !hollow) ? RED : FILL}" stroke="${INK}" stroke-width="2"/>`;
            }
            if (side) s += dim(X - r, B + r, E + r, B + r, side, { off: 12 }) + dim(E + r, B + r, E + r, Y - r, side.split(' ').length > 2 ? [side.split(' ')[0], side.split(' ').slice(1).join(' ')] : side, { off: 12 });
            if (hollow) s += dim(X - r, Y - r, X - r, Y + (hollow - 1) * g + r, `${hollow} 層`, { off: 10 });
            if (part) s += text(E + 34, Y - 2, '示意圖', { at: 'start', size: 12, fill: '#5b6880' });
            return svg(290, side ? 190 : 156, s, '方陣示意圖', hollow ? -12 : 0);
        },

        lamps(list, count) {
            const c = { 紅: '#e0503f', 黃: '#ffcf4a', 綠: '#3fa66b', 藍: '#4b83d6', 紫: '#9460c4' }, X = i => 24 + i * 29, k = list.length;
            let s = line(8, 14, 292, 14, { w: 2 });
            for (let i = 0; i < count; i++) s += line(X(i), 14, X(i), 24, { w: 2 }) + `<rect x="${X(i) - 11}" y="24" width="22" height="26" rx="9" fill="${c[list[i % k]]}" stroke="${INK}" stroke-width="2"/>` + text(X(i), 64, i + 1, { size: 13 });
            for (let i = 0; i + k <= count; i += k) s += dim(X(i) - 12, 74, X(i + k - 1) + 12, 74, '一組', { off: 5, size: 13 });
            return svg(304, 106, s + text(288, 38, '…', { size: 18 }), '重複排列的燈籠');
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
            for (let i = 0; i < count; i++) s += kind === 'sq' ? text(50 + i * 52, 41, i + 1, { fill: DIM }) : text(54 + i * 30, i % 2 ? 29 : 50, i + 1, { fill: DIM, size: 14 });
            return svg(kind === 'sq' ? 24 + count * 52 + 24 : 84 + count * 30, 80, s, '牙籤排成的圖形');
        },

        combo(a, b) {
            const y = (i, k) => 20 + i * (130 / Math.max(1, k - 1));
            let s = '';
            for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) s += line(60, y(i, a), 190, y(j, b), { w: 1.3, c: '#8b97ab' });
            for (let i = 0; i < a; i++) s += `<rect x="40" y="${n(y(i, a) - 9)}" width="24" height="18" rx="5" fill="${FILL}" stroke="${INK}" stroke-width="2"/>`;
            for (let j = 0; j < b; j++) s += `<circle cx="194" cy="${n(y(j, b))}" r="10" fill="#8fd3c4" stroke="${INK}" stroke-width="2"/>`;
            return svg(250, 192, s + text(52, -6, `主食 ${a} 種`, { fill: DIM }) + text(194, -6, `飲料 ${b} 種`, { fill: DIM }), '搭配示意圖', 0, -18);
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
