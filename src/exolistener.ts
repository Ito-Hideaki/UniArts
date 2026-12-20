import type { SubmitCardsExoListener } from "#effects/choosecard";

type ExoListenerType = {
    submitCards: {
        listener: SubmitCardsExoListener;
    };
};

/** Explicit Once and Only Listener */
export interface ExoObject {
    submitCards: SubmitCardsExoListener | undefined;
}

export const ExoObject = {
    activateSubmitCard: function (exo: ExoObject) {
        const func = exo.submitCards;
        if (func) {
            exo.submitCards = undefined;
            func();
        }
    },
    addSubmitCard: function (
        exo: ExoObject,
        listener: ExoListenerType["submitCards"]["listener"],
    ) {
        exo.submitCards = listener;
    },
};
