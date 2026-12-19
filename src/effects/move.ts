import { RunningEffect } from "./effect";
import { Run } from "#run";
import type { Card } from "#abstracts/card";
import { findCardObject } from "#gameobjects/cardobject";
import { fetchCards, getNumber } from "#inst/instdecoder";
import type { EffectType } from "#inst/inst";
import type { RunningInstStream } from "#inst/instexecutor";

export class RunningMoveEffect extends RunningEffect {
    cardObjects;
    waitCompletion;

    constructor(run: Run, cards: Card[], waitCompletion: boolean) {
        super();
        this.cardObjects = cards.map((card) =>
            findCardObject(card, run.cardObjects),
        );
        this.waitCompletion = waitCompletion;
    }

    progress() {
        if (this.waitCompletion) {
            const movingCard = this.cardObjects.find(
                (cardObject) => cardObject?.isMoving,
            );
            return Boolean(movingCard);
        } else {
            return false;
        }
    }
}

export function executeMoveEffect(
    run: Run,
    effect: EffectType["Move"],
    context: RunningInstStream,
) {
    const cards = fetchCards(effect.target, context.fullMemory);
    for (const card of cards) {
        if (effect.to) {
            const player =
                effect.to.player !== undefined
                    ? getNumber(effect.to.player, context.fullMemory)
                    : undefined;
            run.board.moveCard(card, { key: effect.to.key, player });
        } else {
            run.board.moveCard(card);
        }
    }
    return new RunningMoveEffect(run, cards, effect.waitCompletion ?? false);
}
