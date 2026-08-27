'use strict';

const AudioController = {

    context: null,

    init() {

        if (this.context) return;

        this.context = new (
            window.AudioContext ||
            window.webkitAudioContext
        )();

    },

    beep(frequency, duration) {

        this.init();

        const oscillator =
            this.context.createOscillator();

        const gain =
            this.context.createGain();

        oscillator.connect(gain);

        gain.connect(this.context.destination);

        oscillator.type = "sine";

        oscillator.frequency.value = frequency;

        gain.gain.value = 0.08;

        oscillator.start();

        setTimeout(() => {

            oscillator.stop();

        }, duration);

    },

    success() {

        this.beep(900, 80);

    },

    warning() {

        this.beep(500, 180);

    },

    error() {

        this.beep(250, 300);

    }

};