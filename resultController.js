'use strict';

/**
 * ==========================================================
 * ZR PBM Mobile
 * ResultController
 * ==========================================================
 *
 * Toont het actuele resultaat na batchverwerking.
 *
 * WEERGAVE:
 * - Gebruiker
 * - Post
 * - PBM type
 * - Wasbeurten
 * - Impregnatie-indicatie bij elke 5e wasbeurt
 *
 * ==========================================================
 */

const ResultController = {

    lastResult: null,


    // ======================================================
    // RESULTAAT TONEN
    // ======================================================

    show(result) {

        console.log(
            "ResultController.show()",
            result
        );


        this.lastResult = result;


        const app =
            document.getElementById("app");


        if (!app) {

            console.error(
                "App element niet gevonden."
            );

            return;

        }


        // ==================================================
        // RESULTAAT CONTROLEREN
        // ==================================================

        if (
            !result ||
            !Array.isArray(result.results)
        ) {

            app.innerHTML = `

                <div class="card">

                    <h2 style="text-align:center">

                        ❌ Batchresultaat ongeldig

                    </h2>

                    <p style="text-align:center">

                        Geen geldig resultaat ontvangen.

                    </p>

                </div>


                <footer>

                    <button
                        id="newBatchButton"
                        class="button">

                        Nieuwe batch

                    </button>

                </footer>

            `;


            this.bindNewBatchButton();


            return;

        }


        // ==================================================
        // TELLERS
        // ==================================================

        let operational = 0;

        let impregnation = 0;

        let errors = 0;


        let html = "";


        // ==================================================
        // RESULTATEN
        // ==================================================

        result.results.forEach((item) => {


            // ==================================================
            // ACTUEEL RESULTAAT VAN APPS SCRIPT
            // ==================================================

            const pbm =
                item.Result || {};


            console.log(
                "ACTUEEL PBM RESULTAAT:",
                pbm
            );


// ==================================================
// OORSPRONKELIJKE PBM UIT LOKALE BATCH
// ==================================================

let originalPBM = null;

try {

    const localBatch =
        BatchController.getBatch();

    const originalItem =
        localBatch.find(function(batchItem) {

            const id =
                batchItem.PBMID ||
                batchItem.id ||
                (
                    batchItem.pbm &&
                    batchItem.pbm.PBMID
                );

            return String(id || "")
                .trim()
                .toUpperCase() ===
                String(
                    pbm.PBMID ||
                    item.PBMID ||
                    ""
                )
                .trim()
                .toUpperCase();

        });


    if (originalItem) {

        originalPBM =
            originalItem.pbm ||
            originalItem;

    }

}
catch (error) {

    console.warn(
        "Lokale PBM voor resultaat niet gevonden:",
        error
    );

}


// ==================================================
// NAAM
// ==================================================

const name =
    pbm.UserName ||
    item.UserName ||
    (
        originalPBM &&
        originalPBM.UserName
    ) ||
    "-";


// ==================================================
// POST
// ==================================================

const post =
    pbm.PostName ||
    pbm.Post ||
    item.Post ||
    (
        originalPBM &&
        (
            originalPBM.PostName ||
            originalPBM.Post
        )
    ) ||
    "-";


            // ==================================================
            // TYPE
            // ==================================================

            const type =
                pbm.PBMType ||
                "-";


            // ==================================================
            // WASHCOUNTER
            // ==================================================

            const washCounter =
                pbm.WashCounter !== undefined &&
                pbm.WashCounter !== null
                    ? Number(pbm.WashCounter)
                    : 0;


            // ==================================================
            // STATUS
            // ==================================================

            const maintenanceStatus =
                String(
                    pbm.MaintenanceStatus || ""
                ).toUpperCase();


            let icon =
                "🟢";


            let statusText =
                "Operationeel";


            let statusClass =
                "operationeel";


            // ==================================================
            // FOUT
            // ==================================================

            if (
                item.Success === false
            ) {

                errors++;

                icon =
                    "🔴";

                statusText =
                    "Fout";

                statusClass =
                    "fout";

            }


            // ==================================================
            // IMPREGNATIE
            // ==================================================
            //
            // Elke 5e wasbeurt:
            //
            // 5
            // 10
            // 15
            // 20
            // 25
            // 30
            // ...
            //
            // De teller is leidend.
            //
            // ==================================================

            else if (
                washCounter > 0 &&
                washCounter % 5 === 0
            ) {

                impregnation++;

                icon =
                    "🟠";

                statusText =
                    "IMPREGNEREN";

                statusClass =
                    "impregneren";

            }


            // ==================================================
            // BACKEND STATUS
            // ==================================================
            //
            // Wanneer het backend-resultaat een andere
            // onderhoudsstatus bevat, behouden we die.
            //
            // IMPREGNATION_REQUIRED is hierboven bewust
            // niet nodig voor de bepaling van de 5e wasbeurt.
            //
            // ==================================================

            else if (
                maintenanceStatus ===
                "MAINTENANCE"
            ) {

                icon =
                    "🟠";

                statusText =
                    "Onderhoud";

                statusClass =
                    "onderhoud";

                operational++;

            }


            else if (
                maintenanceStatus ===
                "OUT_OF_SERVICE" ||
                maintenanceStatus ===
                "BUITEN_DIENST"
            ) {

                icon =
                    "🔴";

                statusText =
                    "Buiten dienst";

                statusClass =
                    "buiten-dienst";

            }


            else {

                operational++;

            }


            // ==================================================
            // RESULTAATKAART
            // ==================================================

            html += `

                <div
                    class="batch-item"
                    style="
                        display:flex;
                        justify-content:space-between;
                        align-items:center;
                        padding:16px 4px;
                        border-bottom:1px solid #ddd;
                    "
                >

                    <div>

                        <div
                            style="
                                font-size:18px;
                                font-weight:bold;
                                margin-bottom:8px;
                            "
                        >

                            👤 ${this.escapeHtml(name)}

                        </div>


                        <div
                            style="
                                margin-bottom:6px;
                            "
                        >

                            🚒 ${this.escapeHtml(post)}

                        </div>


                        <div
                            style="
                                margin-bottom:12px;
                            "
                        >

                            🧥 ${this.escapeHtml(type)}

                        </div>


                        <div>

                            🧼 Wasbeurten:

                            <strong>
                                ${washCounter}
                            </strong>

                        </div>


                        <div
                            style="
                                margin-top:10px;
                                font-weight:bold;
                                font-size:16px;
                            "
                        >

                            ${icon}
                            ${statusText}

                        </div>

                    </div>


                    <div
                        style="
                            font-size:32px;
                            padding-right:12px;
                        "
                    >

                        ${icon}

                    </div>

                </div>

            `;

        });


        // ==================================================
        // AANTAL VERWERKT
        // ==================================================

        const processed =
            result.processed ||
            result.results.length;


        // ==================================================
        // HOOFDRESULTAAT
        // ==================================================

        app.innerHTML = `

            <div class="card">

                <h2
                    style="
                        text-align:center;
                        margin-bottom:10px;
                    "
                >

                    ✔ Batch verwerkt

                </h2>


                <div
                    style="
                        text-align:center;
                    "
                >

                    <strong>
                        PBM's verwerkt
                    </strong>


                    <h1
                        style="
                            margin:4px 0 10px 0;
                        "
                    >

                        ${processed}

                    </h1>

                </div>


                <hr>


                <p>

                    🟢 Operationeel:

                    <strong>
                        ${operational}
                    </strong>

                </p>


                <p>

                    🟠 Impregneren:

                    <strong>
                        ${impregnation}
                    </strong>

                </p>


                <p>

                    🔴 Fouten:

                    <strong>
                        ${errors}
                    </strong>

                </p>

            </div>


            <div class="card batch">

                <div class="sectionTitle">

                    Bijgewerkte PBM's

                </div>


                ${html}

            </div>


            <footer>

                <button
                    id="newBatchButton"
                    class="button"
                >

                    Nieuwe batch

                </button>

            </footer>

        `;


        // ==================================================
        // NIEUWE BATCH
        // ==================================================

        this.bindNewBatchButton();

    },


    // ======================================================
    // NIEUWE BATCH
    // ======================================================

    bindNewBatchButton() {

        const button =
            document.getElementById(
                "newBatchButton"
            );


        if (!button) {

            return;

        }


        button.addEventListener(
            "click",
            async () => {


                try {

                    if (
                        typeof CameraController !==
                        "undefined" &&
                        CameraController.stop
                    ) {

                        await CameraController.stop();

                    }

                }
                catch (error) {

                    console.warn(
                        "Camera stoppen mislukt:",
                        error
                    );

                }


                // ==========================================
                // BATCH LEGEN
                // ==========================================

                BatchController.clear();


                // ==========================================
                // NIEUWE BATCH
                // ==========================================

                await App.init();

            }
        );

    },


    // ======================================================
    // HTML VEILIG MAKEN
    // ======================================================

    escapeHtml(value) {

        if (
            value === null ||
            value === undefined
        ) {

            return "";

        }


        return String(value)

            .replace(
                /&/g,
                "&amp;"
            )

            .replace(
                /</g,
                "&lt;"
            )

            .replace(
                />/g,
                "&gt;"
            )

            .replace(
                /"/g,
                "&quot;"
            )

            .replace(
                /'/g,
                "&#039;"
            );

    }

};