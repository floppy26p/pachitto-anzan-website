/* パチッと暗算！ — Interactive 3D Toy Keypad Demo & Web Audio Synth */
(function () {
    'use strict';

    var audioCtx = null;
    var soundTheme = 'abacus'; // 'abacus' | 'marimba' | '8bit'
    var currentAnswer = 0;
    var inputBuffer = '';
    var combo = 0;
    var isTransitioning = false;

    var deviceEl = document.getElementById('demoDevice');
    var screenEl = document.getElementById('demoScreen');
    var problemEl = document.getElementById('demoProblem');
    var inputEl = document.getElementById('demoInput');
    var feedbackEl = document.getElementById('demoFeedback');
    var comboEl = document.getElementById('demoCombo');

    if (!problemEl || !inputEl) return;

    function ensureAudio() {
        if (!audioCtx) {
            var Ctx = window.AudioContext || window.webkitAudioContext;
            if (Ctx) audioCtx = new Ctx();
        }
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        return audioCtx;
    }

    function playKeySound(themeOverride) {
        var ctx = ensureAudio();
        if (!ctx) return;
        var theme = themeOverride || soundTheme;
        var now = ctx.currentTime;

        if (theme === 'abacus') {
            // Crisp wooden bead click (short filtered burst + wood knock)
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(980, now);
            osc.frequency.exponentialRampToValueAtTime(280, now + 0.032);
            gain.gain.setValueAtTime(0.24, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.042);

            var osc2 = ctx.createOscillator();
            var gain2 = ctx.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(1750, now);
            osc2.frequency.exponentialRampToValueAtTime(620, now + 0.018);
            gain2.gain.setValueAtTime(0.14, now);
            gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
            osc2.connect(gain2);
            gain2.connect(ctx.destination);
            osc2.start(now);
            osc2.stop(now + 0.025);
        } else if (theme === 'marimba') {
            var notes = [523.25, 587.33, 659.25, 783.99, 880.0];
            var freq = notes[Math.floor(Math.random() * notes.length)];
            var mOsc = ctx.createOscillator();
            var mGain = ctx.createGain();
            mOsc.type = 'sine';
            mOsc.frequency.setValueAtTime(freq, now);
            mGain.gain.setValueAtTime(0.22, now);
            mGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
            mOsc.connect(mGain);
            mGain.connect(ctx.destination);
            mOsc.start(now);
            mOsc.stop(now + 0.17);
        } else {
            // 8bit
            var bOsc = ctx.createOscillator();
            var bGain = ctx.createGain();
            bOsc.type = 'square';
            bOsc.frequency.setValueAtTime(660, now);
            bOsc.frequency.setValueAtTime(880, now + 0.025);
            bGain.gain.setValueAtTime(0.09, now);
            bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
            bOsc.connect(bGain);
            bGain.connect(ctx.destination);
            bOsc.start(now);
            bOsc.stop(now + 0.07);
        }
    }

    function playCorrectSound(currentCombo) {
        var ctx = ensureAudio();
        if (!ctx) return;
        var now = ctx.currentTime;
        var scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
        var base = scale[Math.min(currentCombo - 1, scale.length - 1)];

        var tones = currentCombo >= 3 ? [base, base * 1.25, base * 1.5, base * 2] : [base, base * 1.25];
        tones.forEach(function (freq, i) {
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = soundTheme === '8bit' ? 'square' : 'triangle';
            var t = now + i * 0.055;
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(soundTheme === '8bit' ? 0.09 : 0.18, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.19);
        });
    }

    function playWrongSound() {
        var ctx = ensureAudio();
        if (!ctx) return;
        var now = ctx.currentTime;
        [220, 185].forEach(function (freq, i) {
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = 'sine';
            var t = now + i * 0.09;
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.16, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.12);
        });
    }

    function nextProblem() {
        var kind = Math.floor(Math.random() * 3);
        var a, b, text;
        if (kind === 0) {
            a = Math.floor(Math.random() * 14) + 3;
            b = Math.floor(Math.random() * 12) + 2;
            currentAnswer = a + b;
            text = a + ' + ' + b;
        } else if (kind === 1) {
            a = Math.floor(Math.random() * 15) + 8;
            b = Math.floor(Math.random() * (a - 2)) + 2;
            currentAnswer = a - b;
            text = a + ' − ' + b;
        } else {
            a = Math.floor(Math.random() * 8) + 2;
            b = Math.floor(Math.random() * 8) + 2;
            currentAnswer = a * b;
            text = a + ' × ' + b;
        }
        problemEl.textContent = text;
        inputBuffer = '';
        inputEl.textContent = '？';
        isTransitioning = false;
    }

    function updateComboUI() {
        if (combo >= 3) {
            comboEl.textContent = combo + ' コンボ！フィーバー';
            comboEl.classList.add('is-fever');
            deviceEl.classList.add('is-fever');
        } else {
            comboEl.textContent = combo + ' コンボ';
            comboEl.classList.remove('is-fever');
            deviceEl.classList.remove('is-fever');
        }
    }

    function submitAnswer() {
        if (isTransitioning || inputBuffer === '') return;
        var val = parseInt(inputBuffer, 10);
        if (val === currentAnswer) {
            isTransitioning = true;
            combo += 1;
            updateComboUI();
            playCorrectSound(combo);
            screenEl.classList.remove('is-wrong');
            void screenEl.offsetWidth;
            screenEl.classList.add('is-correct');
            feedbackEl.className = 'demo-feedback is-ok';
            feedbackEl.textContent = combo >= 3 ? 'すごい！フィーバー中！つぎの問題へ' : 'パチッと正解！ナイスリズム！';
            setTimeout(function () {
                screenEl.classList.remove('is-correct');
                feedbackEl.className = 'demo-feedback';
                feedbackEl.textContent = 'こたえを入れて OK を押してね';
                nextProblem();
            }, 620);
        } else {
            combo = 0;
            updateComboUI();
            playWrongSound();
            screenEl.classList.remove('is-correct');
            void screenEl.offsetWidth;
            screenEl.classList.add('is-wrong');
            feedbackEl.className = 'demo-feedback is-ng';
            feedbackEl.textContent = 'おしい！もういちど考えてみよう';
            inputBuffer = '';
            inputEl.textContent = '？';
            setTimeout(function () {
                screenEl.classList.remove('is-wrong');
            }, 340);
        }
    }

    function handleDigit(d) {
        if (isTransitioning) return;
        playKeySound();
        if (inputBuffer.length >= 4) return;
        inputBuffer += d;
        inputEl.textContent = inputBuffer;
    }

    function handleClear() {
        if (isTransitioning) return;
        playKeySound();
        inputBuffer = '';
        inputEl.textContent = '？';
    }

    // Bind keypad buttons
    document.querySelectorAll('[data-key]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var k = btn.getAttribute('data-key');
            if (k === 'clear') {
                handleClear();
            } else if (k === 'ok') {
                submitAnswer();
            } else {
                handleDigit(k);
            }
        });
    });

    // Sound theme switchers (both inside demo & in spotlight)
    function setSoundTheme(nextTheme, shouldPreview) {
        soundTheme = nextTheme;
        document.querySelectorAll('[data-sound-theme]').forEach(function (chip) {
            var active = chip.getAttribute('data-sound-theme') === nextTheme;
            chip.classList.toggle('is-active', active);
            chip.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (shouldPreview) {
            playKeySound(nextTheme);
        }
    }

    document.querySelectorAll('[data-sound-theme]').forEach(function (chip) {
        chip.addEventListener('click', function () {
            setSoundTheme(chip.getAttribute('data-sound-theme'), true);
        });
    });

    // Keyboard support when interacting on desktop (only when not focused in inputs)
    document.addEventListener('keydown', function (e) {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        var tag = document.activeElement && document.activeElement.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;

        var keyBtn = null;
        if (e.key >= '0' && e.key <= '9') {
            handleDigit(e.key);
            keyBtn = document.querySelector('[data-key="' + e.key + '"]');
        } else if (e.key === 'Backspace' || e.key === 'Escape') {
            handleClear();
            keyBtn = document.querySelector('[data-key="clear"]');
        } else if (e.key === 'Enter' && inputBuffer !== '') {
            e.preventDefault();
            submitAnswer();
            keyBtn = document.querySelector('[data-key="ok"]');
        }

        if (keyBtn) {
            keyBtn.classList.add('is-pressed');
            setTimeout(function () {
                keyBtn.classList.remove('is-pressed');
            }, 90);
        }
    });

    // Initialize first problem
    nextProblem();
    updateComboUI();
})();
