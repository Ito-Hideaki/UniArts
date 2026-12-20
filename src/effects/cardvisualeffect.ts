import { Run } from "#run";
import { type EffectType } from "#inst/inst";
import { type Card } from "#abstracts/card";
import { CardObject, findCardObject } from "#gameobjects/cardobject";

export type CardVisualEffectData = {};

export type CardVisualEffectEntity = {
    parent: CardObject;
    effectType: keyof CardVisualEffectData;
    terminate: () => void;
};

export function executeStopVisualCardEffect(
    run: Run,
    effect: EffectType["StopCardVisualEffect"],
    cards: Card[],
) {
    const cardObjects = cards
        .map((card) => {
            return findCardObject(card, run.cardObjects);
        })
        .filter((obj) => obj !== undefined);
    const cardObjectSet = new Set(cardObjects);

    for (const entity of run.cardEffectEntities) {
        if (
            cardObjectSet.has(entity.parent) &&
            entity.effectType === effect.effect
        ) {
            run.cardEffectEntities.delete(entity);
            entity.terminate();
        }
    }
}
