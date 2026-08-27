'use strict';

const ScanWorkflowController = {

    /* ==========================================================
       SCAN VERWERKEN
       ==========================================================

       Belangrijk:

       Een scan schrijft NIETS naar de spreadsheet.

       De scanner:
       1. ontvangt identifier
       2. zoekt in lokale API-cache
       3. voegt PBM toe aan lokale batch
       4. toont PBM
       5. wacht tot gebruiker "Batch afronden" kiest

    ========================================================== */

    async process(identifier) {

        identifier =
            String(identifier || "").trim();


        /* ======================================================
           LEGE INVOER
        ====================================================== */

        if (identifier === "") {

            Status.warning(
                "Geen PBM-ID ingevoerd"
            );

            AudioController.warning();

            return false;

        }


        /* ======================================================
           PBM LOKAAL OPZOEKEN / TOEVOEGEN
        ====================================================== */

        try {

            const result =
                await BatchController.add(
                    identifier
                );


            /* ==================================================
               RESULTAAT VERWERKEN
            ================================================== */

            switch (result.status) {


                /* ==============================================
                   SUCCES
                ============================================== */

                case "SUCCESS":

                    /*
                     * Batch opnieuw tonen
                     */

                    App.renderBatch();


                    /*
                     * Laatste scan tonen
                     */

                    App.updateLastScan(
                        result.pbm
                    );


                    /*
                     * Status
                     */

                    Status.success(
                        "PBM toegevoegd"
                    );


                    /*
                     * Geluid
                     */

                    AudioController.success();


                    return true;


                /* ==============================================
                   DUBBELE SCAN
                ============================================== */

                case "DUPLICATE":

                    Status.warning(
                        "PBM zit al in de batch"
                    );


                    AudioController.warning();


                    return false;


                /* ==============================================
                   PBM NIET GEVONDEN
                ============================================== */

                case "NOT_FOUND":

                    Status.error(
                        "PBM niet gevonden"
                    );


                    AudioController.error();


                    return false;


                /* ==============================================
                   ONBEKENDE FOUT
                ============================================== */

                default:

                    console.error(
                        "Onbekend ScanWorkflow resultaat:",
                        result
                    );


                    Status.error(
                        "Onbekende fout"
                    );


                    AudioController.error();


                    return false;

            }


        } catch (error) {

            console.error(
                "ScanWorkflow fout:",
                error
            );


            Status.error(
                error.message ||
                "PBM kon niet worden toegevoegd."
            );


            AudioController.error();


            return false;

        }

    }

};