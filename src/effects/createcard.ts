import { Run } from "#run";
import type { Card } from "#abstracts/card";
import { CardObject } from "#gameobjects/cardobject";
import type { EffectType } from "#inst/inst";
import type { RunningInstStream } from "#inst/instexecutor";
import { FullMemory, getNumber } from "#inst/instdecoder";
import { CARD_DATA } from "#gamedata/carddata";
import { DoneEffect } from "./done";

export function executeCreateCardEffect(
    run: Run,
    effect: EffectType["CreateCard"],
    context: RunningInstStream,
) {
    const cardState = {
        attackPower: 0,
        attackDamage: 0,
        isFront: false,
    };
    const card: Card = run.board.createCard(
        CARD_DATA[effect.id].info,
        cardState,
    );
    FullMemory.set(context.fullMemory, effect.saveTo, [card]);
    const cardObject = new CardObject(run, card);
    run.scene.add.existing(cardObject);
    run.cardObjects.add(cardObject);
    run.board.moveCard(card, {
        key: effect.pile.key,
        player: getNumber(effect.pile.player, context.fullMemory),
    });
    cardObject.warpToDestination();

    return new DoneEffect();
}
