import { Run } from "#run";
import { type EffectType, type StartCardVisualEffectEffect } from "#inst/inst";
import { type Card } from "#abstracts/card";
import { CardObject, findCardObject } from "#gameobjects/cardobject";
import { AttackInfo, DefenseInfo } from "#gameobjects/attackinfo";

export type CardVisualEffectData = {
    attacking: {
        power: number;
        damage: number;
    };
    defending: {
        power: number;
    };
};

export type CardVisualEffectEntity = {
    parent: CardObject;
    effectType: keyof CardVisualEffectData;
    terminate: () => void;
};

export function executeStartAttackingVisualCardEffect(
    run: Run,
    _: StartCardVisualEffectEffect<"attacking">,
    cards: Card[],
    power: number,
    damage: number,
) {
    const cardObjects = cards
        .map((card) => {
            return findCardObject(card, run.cardObjects);
        })
        .filter((obj) => obj !== undefined);

    for (const cardObject of cardObjects) {
        const object = new AttackInfo(run.scene, cardObject, power, damage);
        run.scene.add.existing(object);
        run.cardEffectEntities.add({
            parent: cardObject,
            effectType: "attacking",
            terminate: () => object.destroy(),
        });
    }
}

export function executeStartDefendingVisualCardEffect(
    run: Run,
    _: StartCardVisualEffectEffect<"defending">,
    cards: Card[],
    power: number,
) {
    const cardObjects = cards
        .map((card) => {
            return findCardObject(card, run.cardObjects);
        })
        .filter((obj) => obj !== undefined);

    for (const cardObject of cardObjects) {
        const object = new DefenseInfo(run.scene, cardObject, power);
        run.scene.add.existing(object);
        run.cardEffectEntities.add({
            parent: cardObject,
            effectType: "defending",
            terminate: () => object.destroy(),
        });
    }
}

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
