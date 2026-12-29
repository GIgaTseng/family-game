// 背景音樂，都用 Web Audio 即時合成，不需要音檔。
// 每個音是「音名:長度」，R 是休止。

// ---- 經典：俄羅斯民謠《Korobeiniki》（19 世紀，公有領域），伴奏是自己編的。長度以八分音符計 ----
const FOLK_STEP = 60 / 144 / 2;

const MELODY = `
    E5:2 B4:1 C5:1 D5:2 C5:1 B4:1   A4:2 A4:1 C5:1 E5:2 D5:1 C5:1
    B4:3 C5:1 D5:2 E5:2             C5:2 A4:2 A4:4
    R:1 D5:2 F5:1 A5:2 G5:1 F5:1    E5:3 C5:1 E5:2 D5:1 C5:1
    B4:2 B4:1 C5:1 D5:2 E5:2        C5:2 A4:2 A4:4`;

// 第二遍才加入的和聲
const HARMONY = `
    G#4:2 G#4:1 A4:1 B4:2 A4:1 G#4:1   E4:2 E4:1 A4:1 C5:2 B4:1 A4:1
    G#4:3 A4:1 B4:2 B4:2               A4:2 E4:2 E4:4
    R:1 A4:2 D5:1 F5:2 E5:1 D5:1       C5:3 G4:1 C5:2 B4:1 A4:1
    G#4:2 G#4:1 A4:1 G#4:2 B4:2        A4:2 E4:2 E4:4`;

// 每小節的低音：根音和五度交替
const BASS = [['E2', 'B2'], ['A2', 'E3'], ['E2', 'B2'], ['A2', 'E3'], ['D3', 'A2'], ['C3', 'G2'], ['E2', 'B2'], ['A2', 'E3']];

function frequency(name) {
    const [, note, octave] = name.match(/^([A-G]#?)(\d)$/);
    const semitone = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].indexOf(note);
    return 440 * Math.pow(2, (semitone - 9) / 12 + (Number(octave) - 4));
}

function parsePart(text) {
    const notes = [];
    let step = 0;
    for (const token of text.trim().split(/\s+/)) {
        const [name, length] = token.split(':');
        if (name !== 'R') notes[step] = { freq: frequency(name), length: Number(length) };
        step += Number(length);
    }
    return { notes, steps: step };
}

const melody = parsePart(MELODY);
const harmony = parsePart(HARMONY);

function playNote(ctx, output, type, freq, time, duration, volume) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const end = time + duration * 0.9;
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.008);
    gain.gain.linearRampToValueAtTime(volume * 0.55, end - 0.02);
    gain.gain.linearRampToValueAtTime(0, end);
    osc.connect(gain).connect(output);
    osc.start(time);
    osc.stop(end + 0.01);
}

function playFolkStep(ctx, output, step, time) {
    const local = step % melody.steps;
    const lead = melody.notes[local];
    if (lead) playNote(ctx, output, 'square', lead.freq, time, lead.length * FOLK_STEP, 0.16);
    const second = step >= melody.steps && harmony.notes[local];
    if (second) playNote(ctx, output, 'square', second.freq, time, second.length * FOLK_STEP, 0.07);
    if (local % 2 === 0) {
        const bar = BASS[Math.floor(local / 8)];
        playNote(ctx, output, 'triangle', frequency(bar[(local / 2) % 2]), time, FOLK_STEP * 1.4, 0.32);
    }
}

// ---- 街機風：原創曲，用 FM 合成和鼓聲做出 80 年代大型電玩的感覺 ----
// 長度以十六分音符計，每小節 16 格
const ARCADE_STEP = 60 / 126 / 4;
const arcadeLead = parsePart(`
    R:2 A4:2 C5:2 E5:3 D5:3 C5:4        B4:3 G4:3 B4:4 R:2 D5:2 E5:2
    F5:3 E5:3 D5:2 C5:3 A4:3 C5:2       D5:6 B4:2 G4:4 R:4
    R:2 A4:2 C5:2 E5:3 G5:3 E5:4        G#5:3 E5:3 D5:4 B4:2 D5:2 E5:2
    C5:3 B4:3 A4:4 E4:2 G4:2 A4:2       A4:8 R:8
    D5:2 F5:2 A5:4 G5:2 F5:2 D5:4       B4:2 D5:2 G5:4 F5:2 D5:2 B4:4
    C5:2 E5:2 G5:4 A5:2 G5:2 E5:4       A4:2 C5:2 E5:6 R:2 E5:2 D5:2
    F5:3 F5:3 E5:2 D5:3 E5:3 F5:2       E5:3 D5:3 B4:2 G#4:4 B4:4
    C5:4 E5:4 A5:6 G5:2                 G#5:6 E5:2 B4:4 R:4`);

// 每小節的 [低音, ...和弦]
const CHORDS = {
    F: ['F2', 'A3', 'C4', 'E4'], Em: ['E2', 'G3', 'B3', 'D4'], Dm: ['D2', 'A3', 'C4', 'F4'],
    G: ['G2', 'G3', 'B3', 'F4'], E: ['E2', 'G#3', 'B3', 'D4'], Am: ['A2', 'G3', 'C4', 'E4'], C: ['C3', 'G3', 'B3', 'E4'],
};
const ARCADE_BARS = ['F', 'Em', 'Dm', 'G', 'F', 'E', 'Am', 'Am', 'Dm', 'G', 'C', 'Am', 'Dm', 'E', 'Am', 'E']
    .map(name => CHORDS[name].map(frequency));
const ARCADE_BASS = { 0: 1, 3: 1, 6: 2, 8: 1, 11: 1, 14: 2 };  // 第幾格：頻率倍數（2 是高八度）

// 兩個振盪器的 FM 合成，調變量隨時間變小，聲音由亮變暗
function playFM(ctx, output, freq, time, duration, volume, ratio, depth) {
    const carrier = ctx.createOscillator();
    const modulator = ctx.createOscillator();
    const amount = ctx.createGain();
    const gain = ctx.createGain();
    carrier.frequency.value = freq;
    modulator.frequency.value = freq * ratio;
    amount.gain.setValueAtTime(freq * depth, time);
    amount.gain.exponentialRampToValueAtTime(freq * depth * 0.15, time + duration);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.005);
    gain.gain.linearRampToValueAtTime(volume * 0.4, time + duration * 0.85);
    gain.gain.linearRampToValueAtTime(0, time + duration);
    modulator.connect(amount).connect(carrier.frequency);
    carrier.connect(gain).connect(output);
    for (const osc of [carrier, modulator]) {
        osc.start(time);
        osc.stop(time + duration + 0.01);
    }
}

function playKick(ctx, output, time) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(45, time + 0.1);
    gain.gain.setValueAtTime(0.5, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
    osc.connect(gain).connect(output);
    osc.start(time);
    osc.stop(time + 0.15);
}

const noiseBuffers = new WeakMap();

function playNoise(ctx, output, time, length, volume, cutoff) {
    if (!noiseBuffers.has(ctx)) {
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        noiseBuffers.set(ctx, buffer);
    }
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = noiseBuffers.get(ctx);
    filter.type = 'highpass';
    filter.frequency.value = cutoff;
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + length);
    source.connect(filter).connect(gain).connect(output);
    source.start(time);
    source.stop(time + length);
}

function playArcadeStep(ctx, output, step, time) {
    const beat = step % 16;
    const [bass, ...chord] = ARCADE_BARS[Math.floor(step / 16)];
    const lead = arcadeLead.notes[step];
    if (lead) playFM(ctx, output, lead.freq, time, lead.length * ARCADE_STEP * 0.95, 0.24, 1, 1.6);
    if (ARCADE_BASS[beat]) playFM(ctx, output, bass * ARCADE_BASS[beat], time, ARCADE_STEP * 2, 0.32, 1, 2.5);
    if (beat === 4 || beat === 7 || beat === 12) {
        for (const freq of chord) playFM(ctx, output, freq, time, ARCADE_STEP * 1.8, 0.07, 2, 1.2);
    }
    if (beat === 0 || beat === 8 || beat === 10) playKick(ctx, output, time);
    if (beat === 4 || beat === 12) playNoise(ctx, output, time, 0.13, 0.22, 1200);
    if (beat % 2 === 0) playNoise(ctx, output, time, 0.04, 0.07, 7000);
}

// ---- 播放 ----
const TRACKS = {
    folk: { name: '經典', step: FOLK_STEP, steps: melody.steps * 2, play: playFolkStep },
    arcade: { name: '街機', step: ARCADE_STEP, steps: arcadeLead.steps, play: playArcadeStep },
};

class Music {
    constructor() {
        this.ctx = null;
        this.output = null;
        this.timer = null;
        this.track = null;
    }

    // 對戰是由伺服器決定何時開始，所以要先在點擊時啟用聲音
    unlock() {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext && !this.ctx) this.ctx = new AudioContext();
        if (this.ctx) this.ctx.resume();
    }

    // 必須由點擊或按鍵觸發（或先呼叫過 unlock），否則瀏覽器會擋住聲音
    play(id) {
        // 換曲子時從頭播放
        if (this.track !== TRACKS[id]) this.stop();
        this.track = TRACKS[id];
        this.unlock();
        if (!this.ctx || this.timer) return;
        if (!this.output) {
            this.output = this.ctx.createGain();
            this.output.gain.value = 0.5;
            this.output.connect(this.ctx.destination);
            this.step = 0;
            this.nextTime = this.ctx.currentTime + 0.08;
        }
        this.timer = setInterval(() => this.schedule(), 40);
    }

    schedule() {
        if (this.ctx.state !== 'running') return;
        // 計時器若被延遲太久，從現在接著播，不要一次補播
        if (this.nextTime < this.ctx.currentTime) this.nextTime = this.ctx.currentTime + 0.05;
        while (this.nextTime < this.ctx.currentTime + 0.25) {
            this.track.play(this.ctx, this.output, this.step, this.nextTime);
            this.step = (this.step + 1) % this.track.steps;
            this.nextTime += this.track.step;
        }
    }

    pause() {
        clearInterval(this.timer);
        this.timer = null;
        if (this.ctx) this.ctx.suspend();
    }

    // 停止並回到開頭
    stop() {
        this.pause();
        if (this.output) this.output.disconnect();
        this.output = null;
    }
}
