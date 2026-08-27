'use strict';

/**
 * ==========================================================
 * ZR PBM Mobile
 * API
 * RC Stable - FAST START
 * ==========================================================
 */

const API = {

    // ======================================================
    // CONFIGURATIE
    // ======================================================

    baseUrl:
        "https://script.google.com/macros/s/AKfycbxNGxPBTHi1hCePHlHtX3eVjrAuRS-pHNvNx_ZEYlHDWyhF-X9xhywdEcjW-8gvKlk/exec",

    cache: new Map(),


    // ======================================================
    // DATABASE INITIALISEREN
    // ======================================================

    async initialize() {

        console.log(
            "ZR PBM Mobile database starten..."
        );

        let localDatabase = null;


        // ==================================================
        // LOKALE DATABASE LADEN
        // ==================================================

        try {

            const stored =
                localStorage.getItem(
                    "ZR_PBM_DATABASE"
                );

            if (stored) {

                localDatabase =
                    JSON.parse(stored);

            }

        }
        catch (error) {

            console.warn(
                "Lokale database lezen mislukt:",
                error
            );

        }


        // ==================================================
        // LOKALE DATABASE IN CACHE
        // ==================================================

        if (
            Array.isArray(localDatabase) &&
            localDatabase.length > 0
        ) {

            this._fillCache(
                localDatabase
            );

            console.log(
                "Lokale database geladen:",
                localDatabase.length,
                "PBM's"
            );

        }
        else {

            console.log(
                "Geen lokale database beschikbaar."
            );

        }


        // ==================================================
        // SERVER OP ACHTERGROND SYNCHRONISEREN
        // ==================================================

        this._syncDatabase();


        // ==================================================
        // DIRECT DOORGAAN
        // ==================================================

        return true;

    },


    // ======================================================
    // CACHE VULLEN
    // ======================================================

    _fillCache(database) {

        if (
            !Array.isArray(database)
        ) {

            return;

        }


        database.forEach(
            function(pbm) {

                if (!pbm) {

                    return;

                }


                // ==========================================
                // PBMID
                // ==========================================

                if (pbm.PBMID) {

                    API.cache.set(
                        String(
                            pbm.PBMID
                        )
                        .trim()
                        .toUpperCase(),

                        pbm
                    );

                }


                // ==========================================
                // IDENTIFIER
                // ==========================================

                if (pbm.Identifier) {

                    API.cache.set(
                        String(
                            pbm.Identifier
                        )
                        .trim()
                        .toUpperCase(),

                        pbm
                    );

                }


                // ==========================================
                // QR
                // ==========================================

                if (pbm.QR) {

                    API.cache.set(
                        String(
                            pbm.QR
                        )
                        .trim()
                        .toUpperCase(),

                        pbm
                    );

                }


                // ==========================================
                // NFC
                // ==========================================

                if (pbm.NFC) {

                    API.cache.set(
                        String(
                            pbm.NFC
                        )
                        .trim()
                        .toUpperCase(),

                        pbm
                    );

                }


                // ==========================================
                // RFID
                // ==========================================

                if (pbm.RFID) {

                    API.cache.set(
                        String(
                            pbm.RFID
                        )
                        .trim()
                        .toUpperCase(),

                        pbm
                    );

                }


                // ==========================================
                // BARCODE
                // ==========================================

                if (pbm.Barcode) {

                    API.cache.set(
                        String(
                            pbm.Barcode
                        )
                        .trim()
                        .toUpperCase(),

                        pbm
                    );

                }

            }
        );

    },


    // ======================================================
    // DATABASE OP ACHTERGROND SYNCHRONISEREN
    // ======================================================

    async _syncDatabase() {

        console.log(
            "Database synchroniseren op achtergrond..."
        );


        try {

            const response =
                await fetch(

                    this.baseUrl +
                    "?action=database",

                    {
                        method: "GET",
                        cache: "no-store"
                    }

                );


            if (!response.ok) {

                throw new Error(
                    "HTTP " +
                    response.status
                );

            }


            const database =
                await response.json();


            if (
                !Array.isArray(database)
            ) {

                throw new Error(
                    "Ongeldige database ontvangen."
                );

            }


            // ==============================================
            // LOKALE DATABASE OPSLAAN
            // ==============================================

            try {

                localStorage.setItem(

                    "ZR_PBM_DATABASE",

                    JSON.stringify(
                        database
                    )

                );

            }
            catch (storageError) {

                console.warn(
                    "Lokale database opslaan mislukt:",
                    storageError
                );

            }


            // ==============================================
            // CACHE VERVERSEN
            // ==============================================

            this.cache.clear();

            this._fillCache(
                database
            );


            console.log(
                "Database synchronisatie klaar:",
                database.length,
                "PBM's"
            );


            // ==============================================
            // EVENT
            // ==============================================

            try {

                window.dispatchEvent(

                    new CustomEvent(
                        "zr-database-updated",
                        {
                            detail: {
                                count:
                                    database.length
                            }
                        }
                    )

                );

            }
            catch (eventError) {

                console.warn(
                    "Database update event mislukt:",
                    eventError
                );

            }


            return true;

        }
        catch (error) {

            console.error(
                "Achtergrond database-sync mislukt:",
                error
            );


            if (
                this.cache.size > 0
            ) {

                console.warn(
                    "Lokale database blijft actief."
                );

            }
            else {

                console.error(
                    "Geen lokale database beschikbaar."
                );

            }


            return false;

        }

    },


    // ======================================================
    // CACHE GROOTTE
    // ======================================================

size() {

    const ids = new Set();

    this.cache.forEach(function(pbm) {

        if (
            pbm &&
            pbm.PBMID
        ) {

            ids.add(
                String(
                    pbm.PBMID
                )
                .trim()
                .toUpperCase()
            );

        }

    });

    return ids.size;

},


    // ======================================================
    // DATABASE LOOKUP
    // ======================================================

        // ======================================================
    // DATABASE LOOKUP
    // ======================================================

    lookup(identifier) {

        if (!identifier) {

            return null;

        }


        const key =
            String(
                identifier
            )
            .trim()
            .toUpperCase();


        const result =
            this.cache.get(
                key
            );


        if (result) {

            console.log(
                "Lokale lookup:",
                identifier,
                result
            );

        }
        else {

            console.warn(
                "PBM niet gevonden:",
                identifier
            );

        }


        return result || null;

    },


    // ======================================================
    // BATCH VERWERKEN
    // ======================================================

    processBatch(batch) {

        console.log(
            "Batch verwerken...",
            batch
        );


        return new Promise(function(resolve, reject) {

            if (
                !Array.isArray(batch) ||
                batch.length === 0
            ) {

                reject(
                    new Error(
                        "Batch is leeg."
                    )
                );

                return;

            }


            // ==============================================
            // PBMID'S VERZAMELEN
            // ==============================================

            const identifiers =
                batch
                    .map(function(item) {

                        return (
                            item.id ||
                            item.PBMID ||
                            item.identifier ||
                            item.Identifier
                        );

                    })
                    .filter(Boolean)
                    .map(function(id) {

                        return String(
                            id
                        ).trim();

                    });


            console.log(
                "PBMID's batch:",
                identifiers
            );


            // ==============================================
            // DUBBELS VERWIJDEREN
            // ==============================================

            const uniqueIdentifiers =
                [...new Set(identifiers)];


            console.log(
                "Unieke PBMID's:",
                uniqueIdentifiers
            );


            if (
                uniqueIdentifiers.length === 0
            ) {

                reject(
                    new Error(
                        "Geen geldige PBMID's in batch."
                    )
                );

                return;

            }


            // ==============================================
            // JSONP CALLBACK
            // ==============================================

            const callbackName =
                "__zrBatchCallback_" +
                Date.now() +
                "_" +
                Math.floor(
                    Math.random() * 100000
                );


            window[callbackName] =
                function(result) {

                    console.log(
                        "Batch resultaat ontvangen:",
                        result
                    );


                    // ======================================
                    // CACHE BIJWERKEN
                    // ======================================

                    if (
                        result &&
                        result.success &&
                        Array.isArray(
                            result.results
                        )
                    ) {

                        result.results.forEach(
                            function(item) {

                                if (
                                    !item ||
                                    !item.Result
                                ) {

                                    return;

                                }


                                const updated =
                                    item.Result;


                                // PBMID
                                if (
                                    updated.PBMID
                                ) {

                                    API.cache.set(

                                        String(
                                            updated.PBMID
                                        )
                                        .trim()
                                        .toUpperCase(),

                                        updated

                                    );

                                }


                                // Identifier
                                if (
                                    updated.Identifier
                                ) {

                                    API.cache.set(

                                        String(
                                            updated.Identifier
                                        )
                                        .trim()
                                        .toUpperCase(),

                                        updated

                                    );

                                }


                                // QR
                                if (
                                    updated.QR
                                ) {

                                    API.cache.set(

                                        String(
                                            updated.QR
                                        )
                                        .trim()
                                        .toUpperCase(),

                                        updated

                                    );

                                }


                                // NFC
                                if (
                                    updated.NFC
                                ) {

                                    API.cache.set(

                                        String(
                                            updated.NFC
                                        )
                                        .trim()
                                        .toUpperCase(),

                                        updated

                                    );

                                }


                                // RFID
                                if (
                                    updated.RFID
                                ) {

                                    API.cache.set(

                                        String(
                                            updated.RFID
                                        )
                                        .trim()
                                        .toUpperCase(),

                                        updated

                                    );

                                }


                                // Barcode
                                if (
                                    updated.Barcode
                                ) {

                                    API.cache.set(

                                        String(
                                            updated.Barcode
                                        )
                                        .trim()
                                        .toUpperCase(),

                                        updated

                                    );

                                }

                            }
                        );

                    }


                    // ======================================
                    // CALLBACK VERWIJDEREN
                    // ======================================

                    try {

                        delete window[
                            callbackName
                        ];

                    }
                    catch (error) {

                        window[
                            callbackName
                        ] = undefined;

                    }


                    resolve(
                        result
                    );

                };


            // ==============================================
            // JSONP URL
            // ==============================================

            const url =
                API.baseUrl +
                "?action=processBatch" +
                "&batchAction=WASH" +
                "&identifiers=" +
                encodeURIComponent(
                    uniqueIdentifiers.join(",")
                ) +
                "&callback=" +
                encodeURIComponent(
                    callbackName
                );


            console.log(
                "BATCH JSONP URL:",
                url
            );


            console.log(
                "BATCH JSONP CALLBACK:",
                callbackName
            );


            // ==============================================
            // SCRIPT
            // ==============================================

            const script =
                document.createElement(
                    "script"
                );


            script.onerror =
                function() {

                    try {

                        delete window[
                            callbackName
                        ];

                    }
                    catch (error) {

                        window[
                            callbackName
                        ] = undefined;

                    }


                    reject(
                        new Error(
                            "Batch API kon niet worden bereikt."
                        )
                    );

                };


            script.src =
                url;


            document
                .head
                .appendChild(
                    script
                );


            console.log(
                "Batch JSONP request verzonden."
            );

        });

    }

};


// ==========================================================
// TEST
// ==========================================================

console.log(
    "ZR PBM Mobile API geladen."
);