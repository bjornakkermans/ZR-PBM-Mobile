'use strict';

const BootController = {

    async initialize() {

        console.log("ZR PBM Mobile opstarten...");

        await API.initialize();

        console.log(

            API.size() +

            " PBM's geladen."

        );

        return true;

    }

};