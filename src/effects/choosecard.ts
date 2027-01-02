import { RunningEffect } from "./effect";
import { Run } from "#run";
import type { Card } from "#abstracts/card";
import { CardObject, findCardObject } from "#gameobjects/cardobject";
import type { EffectType } from "#inst/inst";
import type { RunningInstStream } from "#inst/instexecutor";
import { FullMemory, getNumber } from "#inst/instdecoder";

class RunningChooseCardEffect extends RunningEffect {
    submitted = false;
    selectedCardQueue: CardObject[] = [];
    cardObjects;
    context;
    selectCardsJob;
    finishJob;
    scene;
    keyToSubmit;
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
        this.cardObjects = cardObjects;
        this.context = context;
        this.scene = run.scene;
        this.max =
            effect.max !== undefined
                ? getNumber(effect.max, context.fullMemory)
                : undefined;
        this.run = run;

        this.keyToSubmit = FullMemory.getKeyFromEntry(
            this.context.fullMemory,
            effect.saveTo,
        );

        for (const cardObject of cardObjects) {
            cardObject.selectable = true;
            const listener = () => {
                this.onCardClick(cardObject);
            };
            this.registeredClickListeners.push(listener);
            cardObject.on("click", listener, this);
        }
        const chooser = getNumber(effect.chooser, context.fullMemory);
        this.selectCardsJob = {
            submitListener: this.onSubmit.bind(this),
            destroyed: false,
            player: chooser,
            showButton: true,
        };
        run.exoListener.selectCardsJob = this.selectCardsJob;
        this.finishJob = {
            listener: this.onFinish.bind(this),
            destroyed: false,
            player: chooser,
        };
        run.exoListener.finishJob = this.finishJob;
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
            const submittedCards = this.selectedCardQueue.map(
                (cardObject) => cardObject.card,
            );
            this.submitAndTerminate(submittedCards);
        }
    }

    onFinish() {
        this.submitAndTerminate([]);
    }

    submitAndTerminate(cardsToSubmit: Card[]) {
        this.submitted = true;
        this.finishJob.destroyed = true;
        this.selectCardsJob.destroyed = true;

        FullMemory.set(
            this.context.fullMemory,
            this.keyToSubmit,
            cardsToSubmit,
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
    }

    progress(): boolean {
        return !this.submitted;
    }
}

class RunningChooseOneCardEffect extends RunningChooseCardEffect {
    constructor(
        run: Run,
        effect: EffectType["ChooseCard"],
        context: RunningInstStream,
        cardObjects: CardObject[],
    ) {
        super(run, effect, context, cardObjects);
        this.selectCardsJob.showButton = false;
    }

    onCardClick(cardObject: CardObject): void {
        if (cardObject.selected) {
            this.submitAndTerminate([cardObject.card]);
        } else {
            super.onCardClick(cardObject);
        }
    }
}

export function executeChooseCardEffect(
    run: Run,
    effect: EffectType["ChooseCard"],
    context: RunningInstStream,
    cards: Card[],
): RunningEffect {
    const cardObjects = cards
        .map((card) => {
            return findCardObject(card, run.cardObjects);
        })
        .filter((obj) => obj !== undefined);

    if (effect.chooseOne) {
        return new RunningChooseOneCardEffect(
            run,
            effect,
            context,
            cardObjects,
        );
    } else {
        return new RunningChooseCardEffect(run, effect, context, cardObjects);
    }
}
