'use strict';

const CameraController = {

    scanner: null,

    isRunning: false,

    lastIdentifier: "",

    lastScanTime: 0,

    async start() {

        if (this.isRunning) {
            return;
        }

        const reader = document.getElementById("reader");

        if (!reader) {
            console.error("Reader niet gevonden.");
            return;
        }

        // Reader leegmaken
        reader.innerHTML = "";

        // Wachten tot de pagina volledig gerenderd is
        await new Promise(resolve => requestAnimationFrame(resolve));
        await new Promise(resolve => setTimeout(resolve, 200));

        this.scanner = new Html5Qrcode("reader");

        try {

            await this.scanner.start(

                {
                    facingMode: "environment"
                },

                {
                    fps: 15,

                    qrbox: (width, height) => {

                        const size = Math.min(width, height) * 0.75;

                        return {
                            width: size,
                            height: size
                        };

                    }

                },

                decodedText => {

                    this.handleScan(decodedText);

                },

                () => {}

            );

            this.isRunning = true;

            Status.success("Camera gestart");

        }
        catch (error) {

            console.error(error);

            Status.error("Camera kon niet starten");

        }

    },

async handleScan(identifier) {

    const now = Date.now();

    if (

        identifier === this.lastIdentifier &&

        now - this.lastScanTime < 2000

    ) {

        return;

    }

    this.lastIdentifier = identifier;

    this.lastScanTime = now;

    await ScanWorkflowController.process(identifier);

},
    async stop() {

        if (!this.scanner) {

            return;

        }

        try {

            if (this.isRunning) {

                await this.scanner.stop();

            }

            await this.scanner.clear();

        }
        catch (error) {

            console.warn(error);

        }

        this.scanner = null;

        this.isRunning = false;

        this.lastIdentifier = "";

        this.lastScanTime = 0;

        const reader = document.getElementById("reader");

        if (reader) {

            reader.innerHTML = "";

        }

    }

};