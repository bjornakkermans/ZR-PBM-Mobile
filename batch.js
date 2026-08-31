'use strict';

/**
 * ==========================================================
 * ZR PBM Mobile
 * BatchController
 * RC Stable
 * ==========================================================
 */

const BatchController = {

    /* ==========================================================
       LOKALE BATCH
    ========================================================== */

    batch: [],

    /* ==========================================================
       BATCH VERWERKING BEZIG
    ========================================================== */

    isFinishing: false,


    /* ==========================================================
       PBM TOEVOEGEN AAN BATCH
       ========================================================== */

    async add(identifier) {

        identifier =
            String(identifier || "")
                .trim();


        /* ------------------------------------------------------
           Lege identifier
        ------------------------------------------------------ */

        if (!identifier) {

            return {
                status: "NOT_FOUND"
            };

        }


        /* ------------------------------------------------------
           Controle dubbele scan
        ------------------------------------------------------ */

        const duplicate =
            this.batch.some(function(item) {

                const id =
                    item.PBMID ||
                    item.id ||
                    item.Identifier ||
                    (
                        item.pbm &&
                        item.pbm.PBMID
                    );


                if (!id) {

                    return false;

                }


                return String(id)
                    .trim()
                    .toUpperCase() ===
                    identifier
                        .trim()
                        .toUpperCase();

            });


        if (duplicate) {

            console.log(
                "Dubbele scan:",
                identifier
            );


            return {
                status: "DUPLICATE"
            };

        }


        /* ------------------------------------------------------
           PBM lokaal opzoeken
        ------------------------------------------------------ */

        const pbm =
            await API.lookup(
                identifier
            );


        if (!pbm) {

            console.log(
                "PBM niet gevonden:",
                identifier
            );


            return {
                status: "NOT_FOUND"
            };

        }


        console.log(
            "PBM ontvangen:",
            pbm
        );


        /* ======================================================
           BATCH-OBJECT OPBOUWEN
           ======================================================

           De API geeft rechtstreeks het PBM-object terug.

           De UI verwacht echter:

               id
               name
               post
               suit
               pbm

           Daarom maken we hier bewust een UI-batch-object.
        ====================================================== */

        const batchItem = {

            id:
                pbm.PBMID || "",

            name:
                pbm.UserName || "",

            post:
                pbm.PostName || "",

            suit:
                pbm.PBMType || "",

            pbm:
                pbm

        };


        console.log(
            "Batch item:",
            batchItem
        );


        /* ------------------------------------------------------
           PBM aan lokale batch toevoegen
        ------------------------------------------------------ */

        this.batch.push(
            batchItem
        );


        /* ------------------------------------------------------
           Lokale opslag
        ------------------------------------------------------ */

        StorageController.saveBatch(
            this.batch
        );


        return {

            status: "SUCCESS",

            pbm:
                batchItem

        };

    },


    /* ==========================================================
       PBM UIT BATCH VERWIJDEREN
    ========================================================== */

    remove(index) {

        if (
            index < 0 ||
            index >= this.batch.length
        ) {

            return;

        }


        this.batch.splice(
            index,
            1
        );


        StorageController.saveBatch(
            this.batch
        );

    },


    /* ==========================================================
       BATCH LEGEN
    ========================================================== */

    clear() {

        this.batch = [];


        StorageController.clearBatch();

    },


    /* ==========================================================
       BATCH LADEN
    ========================================================== */

    load() {

        const stored =
            StorageController.loadBatch();


        this.batch =
            Array.isArray(stored)
                ? stored
                : [];


        console.log(
            "Lokale batch geladen:",
            this.batch
        );

    },


    /* ==========================================================
       BATCH OPHALEN
    ========================================================== */

    getBatch() {

        return this.batch;

    },


    /* ==========================================================
       BATCH AANTAL
    ========================================================== */

    count() {

        return this.batch.length;

    },


    /* ==========================================================
       BATCH AFRONDEN
    ========================================================== */
    /* ==========================================================
       BATCH AFRONDEN
       ========================================================== */

    async finish() {

        /* ------------------------------------------------------
           Controle dubbele verwerking
        ------------------------------------------------------ */

        if (this.isFinishing) {

            console.warn(
                "Batch wordt al verwerkt."
            );

            return {

                status: "BUSY",

                message:
                    "Deze wasbatch wordt al verwerkt."

            };

        }


        /* ------------------------------------------------------
           Controle lege batch
        ------------------------------------------------------ */

        if (
            !this.batch ||
            this.batch.length === 0
        ) {

            return {

                status: "EMPTY"

            };

        }


        /* ------------------------------------------------------
           Verwerking vergrendelen
        ------------------------------------------------------ */

        this.isFinishing = true;


        /* ------------------------------------------------------
           Huidige batch vastleggen
           
           We werken met een kopie zodat de batch tijdens
           de verwerking niet onverwacht kan veranderen.
        ------------------------------------------------------ */

        const batchToProcess =
            this.batch.slice();


        console.log(
            "Batch afronden:",
            batchToProcess
        );


        try {

            /* --------------------------------------------------
               Batch naar API
               -------------------------------------------------- */

            const result =
                await API.processBatch(
                    batchToProcess
                );


            console.log(
                "Batch resultaat:",
                result
            );


            /* --------------------------------------------------
               Controle backend resultaat
               -------------------------------------------------- */

            if (!result) {

                return {

                    status: "ERROR",

                    message:
                        "Geen antwoord ontvangen."

                };

            }


            if (
                result.success === false
            ) {

                return {

                    status: "ERROR",

                    message:
                        result.message ||
                        result.Message ||
                        "Batchverwerking mislukt."

                };

            }


            /* --------------------------------------------------
               SUCCES
               -------------------------------------------------- */

            console.log(
                "Batch succesvol verwerkt."
            );


            /*
             * Alleen na succesvolle verwerking
             * de lokale batch leegmaken.
             */

            this.clear();


            return {

                status: "SUCCESS",

                processed:
                    result.processed || 0,

                impregnationRequired:
                    result.impregnationRequired || 0,

                results:
                    result.results || [],

                result:
                    result

            };


        }
        catch (error) {

            console.error(
                "Batch verwerking fout:",
                error
            );


            /*
             * Bij een fout blijft de batch behouden.
             * De gebruiker kan dus opnieuw proberen.
             */

            return {

                status: "ERROR",

                message:
                    error.message ||
                    "Batchverwerking mislukt."

            };

        }
        finally {

            /*
             * Vergrendeling altijd vrijgeven.
             */

            this.isFinishing = false;

        }

    }

};