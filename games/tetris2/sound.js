// 遊戲音效，用 music.js 的合成函式。
// 使用自己的 AudioContext，因為關掉音樂會暫停音樂的 AudioContext。
class Sound {
    constructor() {
        this.ctx = null;
        this.output = null;
        this.enabled = true;
    }

    // 必須由點擊或按鍵觸發，否則瀏覽器會擋住聲音
    unlock() {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        if (!this.ctx) {
            this.ctx = new AudioContext();
            this.output = this.ctx.createGain();
            this.output.gain.value = 0.7;
            this.output.connect(this.ctx.destination);
        }
        this.ctx.resume();
    }

    ready() { return this.enabled && this.ctx && this.ctx.state === 'running'; }

    // 方塊固定：快速落下是重的撞擊聲，自然落地是輕的一聲
    land(hard) {
        if (this.ready()) playLand(this.ctx, this.output, this.ctx.currentTime, hard);
    }

    // 消行：消越多行，音階越長；四行和 T-Spin 再加一段
    clear(count, special) {
        if (this.ready()) playClear(this.ctx, this.output, this.ctx.currentTime, count, special);
    }
}

function playLand(ctx, output, time, hard) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const length = hard ? 0.16 : 0.09;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(hard ? 260 : 200, time);
    osc.frequency.exponentialRampToValueAtTime(hard ? 60 : 110, time + length);
    gain.gain.setValueAtTime(hard ? 0.7 : 0.4, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + length);
    osc.connect(gain).connect(output);
    osc.start(time);
    osc.stop(time + length);
    playNoise(ctx, output, time, hard ? 0.07 : 0.03, hard ? 0.25 : 0.1, 900);
}

const CLEAR_SCALE = ['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7'].map(frequency);

function playClear(ctx, output, time, count, special) {
    const notes = CLEAR_SCALE.slice(0, special ? 7 : count + 2);
    notes.forEach((freq, i) => {
        const last = i === notes.length - 1;
        playFM(ctx, output, freq, time + 0.04 + i * 0.055, last ? 0.35 : 0.1, 0.3, 2, 1.5);
    });
    playNoise(ctx, output, time, 0.18, 0.12, 4000);
}
