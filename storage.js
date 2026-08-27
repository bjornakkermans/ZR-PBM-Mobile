'use strict';

const StorageController = {

    KEYS: {

        BATCH: "zr_pbm_batch",

        LAST_SCAN: "zr_last_scan",

        CACHE_VERSION: "zr_cache_version"

    },

    saveBatch(batch) {

        try {

            localStorage.setItem(
                this.KEYS.BATCH,
                JSON.stringify(batch)
            );

        } catch (error) {

            console.error(error);

        }

    },

    loadBatch() {

        try {

            const json = localStorage.getItem(
                this.KEYS.BATCH
            );

            if (!json) {

                return [];

            }

            return JSON.parse(json);

        } catch (error) {

            console.error(error);

            return [];

        }

    },

    clearBatch() {

        localStorage.removeItem(
            this.KEYS.BATCH
        );

    },

    hasBatch() {

        return this.loadBatch().length > 0;

    }

};