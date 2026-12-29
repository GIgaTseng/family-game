// 背景音樂：俄羅斯民謠《Korobeiniki》（19 世紀，公有領域），伴奏是自己編的。
// 用 Web Audio 即時合成，不需要音檔。每個音是「音名:長度」，長度以八分音符計，R 是休止。
const TEMPO = 144;  // 每分鐘四分音符數
const STEP = 60 / TEMPO / 2;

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
const LOOP_STEPS = melody.steps * 2;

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

function playStep(ctx, output, step, time) {
    const local = step % melody.steps;
    const lead = melody.notes[local];
    if (lead) playNote(ctx, output, 'square', lead.freq, time, lead.length * STEP, 0.16);
    const second = step >= melody.steps && harmony.notes[local];
    if (second) playNote(ctx, output, 'square', second.freq, time, second.length * STEP, 0.07);
    if (local % 2 === 0) {
        const bar = BASS[Math.floor(local / 8)];
        playNote(ctx, output, 'triangle', frequency(bar[(local / 2) % 2]), time, STEP * 1.4, 0.32);
    }
}

class Music {
    constructor() {
        this.ctx = null;
        this.output = null;
        this.timer = null;
    }

    // 必須由點擊或按鍵觸發，否則瀏覽器會擋住聲音
    play() {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        if (!this.ctx) this.ctx = new AudioContext();
        this.ctx.resume();
        if (this.timer) return;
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
            playStep(this.ctx, this.output, this.step, this.nextTime);
            this.step = (this.step + 1) % LOOP_STEPS;
            this.nextTime += STEP;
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
