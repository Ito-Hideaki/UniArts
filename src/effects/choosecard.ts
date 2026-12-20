import { RunningEffect } from "./effect";
import { Run } from "#run";
import type { Card } from "#abstracts/card";
import { CardObject, findCardObject } from "#gameobjects/cardobject";
import type { EffectType } from "#inst/inst";
import type { RunningInstStream } from "#inst/instexecutor";
import { FullMemory, getNumber } from "#inst/instdecoder";
import { ExoObject } from "#exolistener";

export type SubmitCardsExoListener = () => void;

class RunningChooseCardEffect extends RunningEffect {
    submitted = false;
    effect;
    selectedCardQueue: CardObject[] = [];
    cardObjects;
    context;
    submitCardButton;
    scene;
    max: number | undefined;
    run;
    registeredClickListeners: (() => void)[] = [];

    constructor(
        run: Run,
        effect: EffectType["ChooseCard"],
        context: RunningInstStream,
        cardObjects: CardObject[],
    ) {
        super();
        this.effect = effect;
        this.cardObjects = cardObjects;
        this.context = context;
        this.submitCardButton =
            run.getUI("submitCardButtons")[
                getNumber(effect.chooser, context.fullMemory)
            ];
        this.scene = run.scene;
        this.max =
            effect.max !== undefined
                ? getNumber(effect.max, context.fullMemory)
                : undefined;
        this.run = run;

        for (const cardObject of cardObjects) {
            cardObject.selectable = true;
            const listener = () => {
                this.onCardClick(cardObject);
            };
            this.registeredClickListeners.push(listener);
            cardObject.on("click", listener, this);
        }

        this.submitCardButton.job = "shiyou";
        ExoObject.addSubmitCard(run.exoListener, this.onSubmit.bind(this));
    }

    onCardClick(cardObject: CardObject) {
        const nextSelected = !cardObject.selected;
        if (nextSelected) {
            const canAddCard = this.max === undefined || this.max > 0;
            if (canAddCard) {
                const selectedQueueIsFull =
                    this.max !== undefined &&
                    this.selectedCardQueue.length >= this.max;
                if (selectedQueueIsFull) {
                    const unselected = this.selectedCardQueue.splice(0, 1);
                    unselected[0].selected = false;
                }
                cardObject.selected = true;
                this.selectedCardQueue.push(cardObject);
            }
        } else {
            const index = this.selectedCardQueue.indexOf(cardObject);
            const unselected = this.selectedCardQueue.splice(index, 1);
            unselected[0].selected = false;
        }
    }

    onSubmit() {
        if (this.selectedCardQueue.length >= 1) {
            this.submitCardButton.job = "none";
            this.submitted = true;

            const submittedCards = this.selectedCardQueue.map(
                (cardObject) => cardObject.card,
            );
            const keyToSubmit = FullMemory.getKeyFromEntry(
                this.context.fullMemory,
                this.effect.saveTo,
            );
            FullMemory.set(
                this.context.fullMemory,
                keyToSubmit,
                submittedCards,
            );

            this.selectedCardQueue = [];
            for (const cardObject of this.cardObjects) {
                cardObject.selectable = false;
                cardObject.off(
                    "click",
                    this.registeredClickListeners.shift(),
                    this,
                );
            }
        } else {
            ExoObject.addSubmitCard(
                this.run.exoListener,
                this.onSubmit.bind(this),
            );
        }
    }

    progress(): boolean {
        return !this.submitted;
    }
}

export function executeChooseCardEffect(
    run: Run,
    effect: EffectType["ChooseCard"],
    context: RunningInstStream,
    cards: Card[],
): RunningChooseCardEffect {
    const cardObjects = cards
        .map((card) => {
            return findCardObject(card, run.cardObjects);
        })
        .filter((obj) => obj !== undefined);

    return new RunningChooseCardEffect(run, effect, context, cardObjects);
}
