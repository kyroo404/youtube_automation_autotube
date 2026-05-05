/**
 * AutoTube — Lip-Sync Anime Character Engine 🎤
 * Canvas-drawn chibi that animates its mouth in real-time
 * using the Web Audio API AnalyserNode.
 */

class AnimeLipSyncCharacter {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx    = this.canvas.getContext('2d');

        /* Audio */
        this.audioCtx      = null;
        this.analyser      = null;
        this.dataArray     = null;
        this.audioConnected = false;

        /* State */
        this.mouthOpen       = 0;
        this.targetMouthOpen = 0;
        this.blinkState      = 1;      // 1 = open, 0 = closed
        this.blinkTimer      = 0;
        this.nextBlink       = 2500;
        this.swayAngle       = 0;
        this.startTime       = Date.now();
        this.sparkles        = [];
        this.isSpeaking      = false;
        this.eyeGlow         = 0;

        this.resize();
        window.addEventListener('resize', () => this.resize());
        this._loop();
    }

    resize() {
        const p = this.canvas.parentElement;
        this.canvas.width  = p ? p.offsetWidth  : 280;
        this.canvas.height = p ? p.offsetHeight : 380;
        this.cx = this.canvas.width  / 2;
        this.cy = this.canvas.height / 2 + 20;
    }

    /* ── Connect <audio> element ── */
    connectAudio(audioEl) {
        if (this.audioConnected) { this._resume(); return; }
        try {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioCtx.createAnalyser();
            this.analyser.fftSize = 256;
            this.analyser.smoothingTimeConstant = 0.7;
            const src = this.audioCtx.createMediaElementSource(audioEl);
            src.connect(this.analyser);
            this.analyser.connect(this.audioCtx.destination);
            this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
            this.audioConnected = true;
        } catch(e) { console.warn('AudioContext:', e); }
    }

    _resume() {
        if (this.audioCtx && this.audioCtx.state === 'suspended') this.audioCtx.resume();
    }

    _getVolume() {
        if (!this.analyser) return 0;
        this.analyser.getByteFrequencyData(this.dataArray);
        const s = Math.floor(this.dataArray.length * 0.05);
        const e = Math.floor(this.dataArray.length * 0.45);
        let sum = 0;
        for (let i = s; i < e; i++) sum += this.dataArray[i];
        return Math.min(1, (sum / ((e - s) * 255)) * 3.8);
    }

    _spawnSparkle() {
        const a = Math.random() * Math.PI * 2;
        const r = 70 + Math.random() * 55;
        const cols = ['#ff6eb4','#00d4ff','#ffd700','#bf5fff','#00ffcc'];
        this.sparkles.push({
            x: this.cx + Math.cos(a) * r,
            y: this.cy - 50 + Math.sin(a) * r,
            sz: 2 + Math.random() * 5,
            life: 1,
            decay: 0.03 + Math.random() * 0.04,
            col: cols[Math.floor(Math.random() * cols.length)]
        });
    }

    _loop() {
        const elapsed = Date.now() - this.startTime;
        const vol = this._getVolume();
        this.isSpeaking = vol > 0.04;

        /* Mouth smooth */
        this.targetMouthOpen = this.isSpeaking ? Math.min(1, vol * 1.5) : 0;
        this.mouthOpen += (this.targetMouthOpen - this.mouthOpen) * 0.22;

        /* Blink */
        this.blinkTimer += 16;
        if (this.blinkTimer >= this.nextBlink) {
            this.blinkState = 0;
            setTimeout(() => { this.blinkState = 1; }, 110);
            this.blinkTimer = 0;
            this.nextBlink  = 1800 + Math.random() * 3000;
        }

        /* Sway */
        this.swayAngle = Math.sin(elapsed * 0.0008) * 0.022;

        /* Eye glow when speaking */
        this.eyeGlow += ((this.isSpeaking ? 1 : 0) - this.eyeGlow) * 0.1;

        /* Sparkles */
        if (this.isSpeaking && Math.random() < 0.25) this._spawnSparkle();
        this.sparkles = this.sparkles.filter(s => s.life > 0);
        this.sparkles.forEach(s => s.life -= s.decay);

        /* Draw */
        const c = this.ctx;
        c.clearRect(0, 0, this.canvas.width, this.canvas.height);

        c.save();
        c.translate(this.cx, this.cy);
        c.rotate(this.swayAngle);
        c.translate(-this.cx, -this.cy);

        this._drawSparkles();
        this._drawBody();
        this._drawHairBack();
        this._drawHead();
        this._drawHairFront();
        this._drawEyes();
        this._drawNose();
        this._drawMouth();
        this._drawBlush();
        this._drawAudioRings();

        c.restore();
        requestAnimationFrame(() => this._loop());
    }

    /* ─────────── Draw helpers ─────────── */

    _drawSparkles() {
        this.sparkles.forEach(s => {
            const c = this.ctx;
            c.save();
            c.globalAlpha = s.life;
            c.fillStyle   = s.col;
            c.shadowColor = s.col;
            c.shadowBlur  = 12;
            c.beginPath();
            for (let i = 0; i < 8; i++) {
                const a = (i / 8) * Math.PI * 2;
                const r = i % 2 === 0 ? s.sz : s.sz * 0.38;
                const x = s.x + Math.cos(a) * r;
                const y = s.y + Math.sin(a) * r;
                i === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
            }
            c.closePath();
            c.fill();
            c.restore();
        });
    }

    _drawBody() {
        const { ctx: c, cx, cy } = this;
        const g = c.createLinearGradient(cx - 65, cy + 70, cx + 65, cy + 210);
        g.addColorStop(0, '#5b21b6');
        g.addColorStop(1, '#1e0a4e');

        c.beginPath();
        c.moveTo(cx - 72, cy + 220);
        c.bezierCurveTo(cx - 72, cy + 115, cx - 55, cy + 85, cx - 28, cy + 75);
        c.lineTo(cx + 28, cy + 75);
        c.bezierCurveTo(cx + 55, cy + 85, cx + 72, cy + 115, cx + 72, cy + 220);
        c.closePath();
        c.fillStyle = g;
        c.fill();

        /* Circuit lines */
        c.strokeStyle = `rgba(0,212,255,${0.25 + this.eyeGlow * 0.45})`;
        c.lineWidth = 1.2;
        c.shadowColor = '#00d4ff';
        c.shadowBlur  = this.eyeGlow * 8;
        [[cx-42, cy+95, cx-42, cy+130, cx-18, cy+130, cx-18, cy+152],
         [cx+42, cy+95, cx+42, cy+130, cx+18, cy+130, cx+18, cy+152]]
        .forEach(([x1,y1,x2,y2,x3,y3,x4,y4]) => {
            c.beginPath();
            c.moveTo(x1,y1); c.lineTo(x2,y2); c.lineTo(x3,y3); c.lineTo(x4,y4);
            c.stroke();
        });
        c.shadowBlur = 0;
    }

    _drawHead() {
        const { ctx: c, cx, cy } = this;
        /* Neck */
        c.beginPath();
        c.rect(cx - 13, cy - 25, 26, 32);
        c.fillStyle = '#ffd5c8';
        c.fill();
        /* Face */
        c.beginPath();
        c.ellipse(cx, cy - 62, 46, 54, 0, 0, Math.PI * 2);
        c.fillStyle = '#ffd5c8';
        c.fill();
        /* Chin taper */
        c.beginPath();
        c.moveTo(cx - 30, cy - 35);
        c.bezierCurveTo(cx - 28, cy - 10, cx + 28, cy - 10, cx + 30, cy - 35);
        c.bezierCurveTo(cx + 28, cy - 20, cx - 28, cy - 20, cx - 30, cy - 35);
        c.fillStyle = '#ffc8b8';
        c.fill();
    }

    _drawHairBack() {
        const { ctx: c, cx, cy } = this;
        /* Main bulk */
        c.beginPath();
        c.moveTo(cx - 50, cy - 62);
        c.bezierCurveTo(cx - 75, cy - 125, cx - 62, cy - 168, cx - 38, cy - 172);
        c.bezierCurveTo(cx - 15, cy - 190, cx + 15, cy - 190, cx + 38, cy - 172);
        c.bezierCurveTo(cx + 62, cy - 168, cx + 75, cy - 125, cx + 50, cy - 62);
        c.fillStyle = '#a0aadd';
        c.fill();
        /* Side strands */
        [[-1, 'cx - '], [1, 'cx + ']].forEach(([sign]) => {
            const sx = cx + sign * 52;
            c.beginPath();
            c.moveTo(sx, cy - 88);
            c.bezierCurveTo(cx + sign * 82, cy - 15, cx + sign * 86, cy + 25, cx + sign * 74, cy + 65);
            c.bezierCurveTo(cx + sign * 64, cy + 88, cx + sign * 58, cy + 80, cx + sign * 52, cy + 58);
            c.bezierCurveTo(cx + sign * 68, cy + 32, cx + sign * 66, cy + 2, cx + sign * 50, cy - 62);
            c.fillStyle = '#b0b8e8';
            c.fill();
        });
    }

    _drawHairFront() {
        const { ctx: c, cx, cy } = this;
        /* Bangs */
        c.beginPath();
        c.moveTo(cx - 46, cy - 110);
        c.bezierCurveTo(cx - 52, cy - 82, cx - 46, cy - 68, cx - 32, cy - 66);
        c.bezierCurveTo(cx - 18, cy - 64, cx - 8, cy - 74, cx, cy - 77);
        c.bezierCurveTo(cx + 8, cy - 74, cx + 18, cy - 64, cx + 32, cy - 66);
        c.bezierCurveTo(cx + 46, cy - 68, cx + 52, cy - 82, cx + 46, cy - 110);
        c.bezierCurveTo(cx + 28, cy - 158, cx - 28, cy - 158, cx - 46, cy - 110);
        c.fillStyle = '#c8d0f0';
        c.fill();
        /* Cyan highlight streak */
        c.beginPath();
        c.moveTo(cx + 12, cy - 157);
        c.bezierCurveTo(cx + 18, cy - 130, cx + 20, cy - 105, cx + 22, cy - 80);
        c.strokeStyle = 'rgba(0,212,255,0.55)';
        c.lineWidth   = 3;
        c.stroke();
        /* Pink highlight */
        c.beginPath();
        c.moveTo(cx - 8, cy - 157);
        c.bezierCurveTo(cx - 12, cy - 135, cx - 14, cy - 110, cx - 15, cy - 85);
        c.strokeStyle = 'rgba(255,110,180,0.4)';
        c.lineWidth   = 2;
        c.stroke();
    }

    _drawEyes() {
        const { ctx: c, cx, cy } = this;
        const eyeY = cy - 68;

        [-26, 26].forEach(ox => {
            const ex = cx + ox;
            /* White */
            c.beginPath();
            c.ellipse(ex, eyeY, 13, 11 * this.blinkState, 0, 0, Math.PI * 2);
            c.fillStyle = '#ffffff';
            c.fill();

            if (this.blinkState > 0.25) {
                /* Iris gradient */
                const ig = c.createRadialGradient(ex, eyeY, 0, ex, eyeY, 9);
                ig.addColorStop(0, '#00ffee');
                ig.addColorStop(0.5, '#0099bb');
                ig.addColorStop(1, '#003355');
                c.beginPath();
                c.ellipse(ex, eyeY + 1, 8.5, 9.5 * this.blinkState, 0, 0, Math.PI * 2);
                c.fillStyle = ig;
                c.fill();
                /* Pupil */
                c.beginPath();
                c.ellipse(ex, eyeY + 2, 3.5, 4.5 * this.blinkState, 0, 0, Math.PI * 2);
                c.fillStyle = '#001133';
                c.fill();
                /* Catchlight */
                c.beginPath();
                c.ellipse(ex - 3, eyeY - 2, 2.5, 2.5 * this.blinkState, 0, 0, Math.PI * 2);
                c.fillStyle = 'rgba(255,255,255,0.95)';
                c.fill();
                /* Speaking eye glow */
                if (this.eyeGlow > 0.1) {
                    c.beginPath();
                    c.ellipse(ex, eyeY, 13, 11, 0, 0, Math.PI * 2);
                    c.strokeStyle = `rgba(0,212,255,${this.eyeGlow * 0.6})`;
                    c.lineWidth   = 2;
                    c.shadowColor = '#00d4ff';
                    c.shadowBlur  = 10 * this.eyeGlow;
                    c.stroke();
                    c.shadowBlur  = 0;
                }
                /* Eyelashes */
                c.beginPath();
                c.ellipse(ex, eyeY, 13, 11 * this.blinkState, 0, Math.PI, 0);
                c.strokeStyle = '#222244';
                c.lineWidth   = 1.8;
                c.stroke();
            }
        });
    }

    _drawNose() {
        const { ctx: c, cx, cy } = this;
        c.beginPath();
        c.ellipse(cx, cy - 50, 3, 2, 0, 0, Math.PI);
        c.fillStyle = 'rgba(210, 140, 120, 0.55)';
        c.fill();
    }

    _drawMouth() {
        const { ctx: c, cx, cy } = this;
        const mY   = cy - 32;
        const open = this.mouthOpen;
        const mW   = 20 + open * 10;
        const mH   = open * 18;

        if (open < 0.06) {
            /* Closed — small smile */
            c.beginPath();
            c.moveTo(cx - mW / 2, mY);
            c.bezierCurveTo(cx - mW / 4, mY + 6, cx + mW / 4, mY + 6, cx + mW / 2, mY);
            c.strokeStyle = '#d4607a';
            c.lineWidth   = 2.5;
            c.stroke();
        } else {
            /* Inner dark */
            c.beginPath();
            c.ellipse(cx, mY + mH / 3, mW / 2, mH / 2 + 2, 0, 0, Math.PI * 2);
            c.fillStyle = '#1a0a14';
            c.fill();
            /* Teeth */
            if (open > 0.2) {
                c.beginPath();
                c.ellipse(cx, mY + mH / 4 - 1, mW / 2 - 2, mH * 0.28, 0, 0, Math.PI);
                c.fillStyle = '#ffffff';
                c.fill();
            }
            /* Lip outline */
            c.beginPath();
            c.ellipse(cx, mY + mH / 3, mW / 2, mH / 2 + 2, 0, 0, Math.PI * 2);
            c.strokeStyle = '#d4607a';
            c.lineWidth   = 2;
            c.stroke();
        }
    }

    _drawBlush() {
        const { ctx: c, cx, cy } = this;
        const alpha = this.isSpeaking ? 0.25 : 0.12;
        [-36, 36].forEach(ox => {
            const bx = cx + ox;
            const g  = c.createRadialGradient(bx, cy - 52, 0, bx, cy - 52, 18);
            g.addColorStop(0, `rgba(255,110,140,${alpha})`);
            g.addColorStop(1, 'rgba(255,110,140,0)');
            c.beginPath();
            c.ellipse(bx, cy - 52, 18, 10, 0, 0, Math.PI * 2);
            c.fillStyle = g;
            c.fill();
        });
    }

    _drawAudioRings() {
        if (!this.isSpeaking || this.mouthOpen < 0.08) return;
        const { ctx: c, cx, cy } = this;
        const vol = this.mouthOpen;
        for (let i = 1; i <= 3; i++) {
            const r = 55 + i * 18 * vol;
            c.beginPath();
            c.arc(cx, cy - 55, r, 0, Math.PI * 2);
            c.strokeStyle = `rgba(0,212,255,${0.18 - i * 0.05})`;
            c.lineWidth   = 1.5 - i * 0.3;
            c.stroke();
        }
    }

    /* ── Public: force speaking state (no audio connected) ── */
    setSpeaking(val) {
        if (!this.audioConnected) {
            this.isSpeaking      = val;
            this.targetMouthOpen = val ? 0.45 : 0;
        }
    }
}

/* ── Global factory ── */
window.animeChar = null;

window.initLipSyncCharacter = function (canvasId, audioId) {
    window.animeChar = new AnimeLipSyncCharacter(canvasId);
    const audio = document.getElementById(audioId);
    if (!audio) return;

    /* Connect on first user-gesture play */
    audio.addEventListener('play', () => {
        window.animeChar.connectAudio(audio);
        window.animeChar._resume();
    }, { once: true });

    audio.addEventListener('play',  () => window.animeChar.setSpeaking(true));
    audio.addEventListener('pause', () => window.animeChar.setSpeaking(false));
    audio.addEventListener('ended', () => window.animeChar.setSpeaking(false));
};
