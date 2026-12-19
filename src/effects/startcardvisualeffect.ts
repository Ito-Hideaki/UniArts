import { Run } from "#run";
import { type StartCardVisualEffectEffect } from "#inst";
import { type Card } from "#abstracts/card";
import { findCardObject } from "#gameobjects/cardobject";
import { AttackInfo } from "#gameobjects/attackinfo";

export type CardVisualEffectData = {
    attacking: {
        power: number;
        damage: number;
    };
};

export function executeStartAttackingVisualCardEffect(
    run: Run,
    effect: StartCardVisualEffectEffect<"attacking">,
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
        switch (effect.effect) {
            case "attacking":
                run.scene.add.existing(
                    new AttackInfo(run.scene, cardObject, power, damage),
                );
        }
    }
}
