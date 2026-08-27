'use strict';

const App = {

    processing: false,


    /* ==========================================================
       APP INITIALISEREN
    ========================================================== */

    async init() {

        await BootController.initialize();

        BatchController.load();

        this.render();

        this.bindEvents();

        this.renderBatch();

        Status.ready();

        AudioController.init();


        /*
         * Camera iets na het laden starten.
         *
         * Zo krijgt de UI eerst tijd om volledig
         * opgebouwd te worden.
         */

        setTimeout(() => {

            CameraController.start();

        }, 300);


        document
            .getElementById("manualInput")
            .focus();

    },


    /* ==========================================================
       UI RENDEREN
    ========================================================== */

    render() {

        document.getElementById("app").innerHTML = `

            ${this.renderCamera()}

            ${this.renderManualInput()}

            ${this.renderLastScan()}

            ${this.renderCounter()}

            ${this.renderBatchContainer()}

            ${this.renderFooter()}

        `;

    },


    /* ==========================================================
       CAMERA
    ========================================================== */

    renderCamera() {

        return `

            <div class="card camera">

                <div id="reader"></div>

            </div>

            <div
                id="status"
                class="status success">

                🟢 Klaar om te scannen

            </div>

        `;

    },


    /* ==========================================================
       HANDMATIGE INVOER
    ========================================================== */

    renderManualInput() {

        return `

            <div class="card">

                <div class="sectionTitle">

                    Handmatige invoer

                </div>

                <div class="manualRow">

                    <input
                        id="manualInput"
                        type="text"
                        placeholder="Scan of typ PBM-ID">

                    <button
                        id="manualButton">

                        ➕

                    </button>

                </div>

            </div>

        `;

    },


    /* ==========================================================
       LAATSTE SCAN
    ========================================================== */

    renderLastScan() {

        return `

            <div class="card lastScan">

                <div class="sectionTitle">

                    Laatste scan

                </div>

                <div id="lastScanId">
                    -
                </div>

                <div id="lastScanName">

                    Nog geen PBM gescand

                </div>

                <div id="lastScanPost">
                    -
                </div>

            </div>

        `;

    },


    /* ==========================================================
       BATCH TELLER
    ========================================================== */

    renderCounter() {

        return `

            <div class="card counter">

                <span>
                    PBM's in batch
                </span>

                <span id="counter">
                    0
                </span>

            </div>

        `;

    },


    /* ==========================================================
       BATCH CONTAINER
    ========================================================== */

    renderBatchContainer() {

        return `

            <div class="card batch">

                <div id="batchList"></div>

            </div>

        `;

    },


    /* ==========================================================
       FOOTER
    ========================================================== */

    renderFooter() {

        return `

            <footer>

                <button
                    id="finishButton"
                    class="button">

                    ✅ Batch afronden

                </button>

            </footer>

        `;

    },


    /* ==========================================================
       BATCH TONEN
    ========================================================== */

    renderBatch() {

        const list =
            document.getElementById("batchList");

        const counter =
            document.getElementById("counter");


        if (!list || !counter) {

            return;

        }


        const count =
            BatchController.count();


        counter.textContent =
            count;


        if (count === 0) {

            list.innerHTML = `

                <div
                    style="
                        text-align:center;
                        color:#888;
                    ">

                    Nog geen PBM's gescand

                </div>

            `;

            return;

        }


        list.innerHTML = "";


        BatchController
            .getBatch()
            .forEach((item, index) => {


                const element =
                    document.createElement("div");


                element.className =
                    "batch-item";


                element.innerHTML = `

                    <div>

                        <strong>
                            ${item.id}
                        </strong>

                        <br>

                        👤 ${item.name}

                        <br>

                        🚒 ${item.post}

                        <br>

                        <small>
                            🧥 ${item.suit}
                        </small>

                    </div>

                    <span
                        class="delete"
                        onclick="
                            App.removeFromBatch(${index})
                        ">

                        🗑

                    </span>

                `;


                list.appendChild(
                    element
                );

            });

    },


    /* ==========================================================
       EVENTS
    ========================================================== */

    bindEvents() {

        const input =
            document.getElementById(
                "manualInput"
            );

        const button =
            document.getElementById(
                "manualButton"
            );

        const finish =
            document.getElementById(
                "finishButton"
            );


        button.addEventListener(
            "click",
            async () => {

                await this.addManualPBM();

            }
        );


        input.addEventListener(
            "keydown",
            async (event) => {

                if (event.key === "Enter") {

                    await this.addManualPBM();

                }

            }
        );


        finish.addEventListener(
            "click",
            () => {

                console.log(
                    "Finish button clicked"
                );

                this.finishBatch();

            }
        );

    },


    /* ==========================================================
       HANDMATIGE PBM TOEVOEGEN
    ========================================================== */

    async addManualPBM() {

        if (this.processing) {

            return;

        }


        const input =
            document.getElementById(
                "manualInput"
            );


        const identifier =
            input.value.trim();


        if (identifier === "") {

            input.focus();

            return;

        }


        /*
         * Alleen lokaal verwerken.
         *
         * Er wordt hier niets naar
         * Google Apps Script geschreven.
         */

        await ScanWorkflowController
            .process(identifier);


        this.renderBatch();


        input.value = "";

        input.focus();

    },


    /* ==========================================================
       PBM UIT BATCH VERWIJDEREN
    ========================================================== */

    removeFromBatch(index) {

        if (this.processing) {

            return;

        }


        BatchController.remove(
            index
        );


        this.renderBatch();

    },


    /* ==========================================================
       BATCH VERWERKEN
    ========================================================== */

    async finishBatch() {

        console.log(
            "1. finishBatch gestart"
        );


        if (this.processing) {

            console.log(
                "2. Reeds bezig"
            );

            return;

        }


        const batch =
            BatchController.getBatch();


        if (
            !batch ||
            batch.length === 0
        ) {

            console.log(
                "3. Batch is leeg"
            );

            Status.warning(
                "Batch is leeg"
            );

            AudioController.warning();

            return;

        }


        console.log(
            "4. Batch bevat",
            batch.length,
            "PBM"
        );


        this.processing = true;


        const finishButton =
            document.getElementById(
                "finishButton"
            );


        if (finishButton) {

            finishButton.disabled = true;

        }


        Status.warning(
            "Batch verwerken..."
        );


        console.log(
            "5. API.processBatch starten"
        );


        let result;


        try {

            /*
             * NU PAS gaat de batch naar
             * Google Apps Script.
             */

            result =
                await API.processBatch(
                    batch
                );


        } catch (error) {

            console.error(
                "Batch API fout:",
                error
            );


            result = {

                success: false,

                message:
                    error.message ||
                    "Batchverwerking mislukt.",

                results: []

            };

        }


        console.log(
            "6. API.processBatch klaar"
        );


        console.log(
            result
        );


        this.processing = false;


        if (finishButton) {

            finishButton.disabled = false;

        }


        /*
         * Fout
         */

        if (
            !result ||
            result.success === false
        ) {

            Status.warning(
                (
                    result &&
                    result.message
                ) ||
                "Batchverwerking mislukt."
            );


            AudioController.error();


            return;

        }


        /*
         * Succes
         */

        AudioController.success();


        console.log(
            "7. ResultController.show() starten"
        );


        /*
         * Resultaat tonen.
         *
         * Hierin zitten de door Apps Script
         * bijgewerkte PBM-gegevens.
         */

        ResultController.show(
            result
        );


        /*
         * Batch lokaal leegmaken.
         *
         * De verwerking is reeds gebeurd in
         * Google Apps Script.
         */

        BatchController.clear();


        this.renderBatch();


        console.log(
            "8. Batch succesvol afgerond"
        );


        Status.ready();

    },


    /* ==========================================================
       LAATSTE SCAN BIJWERKEN
    ========================================================== */

    updateLastScan(pbm) {

        if (!pbm) {

            return;

        }


        const id =
            document.getElementById(
                "lastScanId"
            );

        const name =
            document.getElementById(
                "lastScanName"
            );

        const post =
            document.getElementById(
                "lastScanPost"
            );


        if (id) {

            id.textContent =
                pbm.id || "-";

        }


        if (name) {

            name.textContent =
                pbm.name || "-";

        }


        if (post) {

            post.textContent =
                pbm.post || "-";

        }

    }

};


/* ==========================================================
   APP STARTEN
========================================================== */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        App.init();

    }
);