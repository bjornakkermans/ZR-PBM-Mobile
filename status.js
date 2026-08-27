'use strict';

const Status = {

    timer:null,

    ready(){

        this.show(
            "🟢 Klaar om te scannen",
            "success"
        );

    },

    success(message){

        this.show(
            "🟢 " + message,
            "success"
        );

    },

    warning(message){

        this.show(
            "🟡 " + message,
            "warning"
        );

    },

    error(message){

        this.show(
            "🔴 " + message,
            "error"
        );

    },

    show(text,type){

        const element =
            document.getElementById("status");

        if(!element) return;

        element.className =
            "status " + type;

        element.textContent = text;

        clearTimeout(this.timer);

        this.timer =
            setTimeout(()=>{

                this.ready();

            },2000);

    }

};