import type { GameScene } from "./gamescene";
import { Pile } from "./abstracts/pile";
import { PileObject } from "./gameobjects/pileobject";

function createPiles0(scene: GameScene) {
    const deck = new Pile(0);
    const deckObject = new PileObject(scene, deck, 400, 800);
    deckObject.cardGap.y = -5;

    const hands = new Pile(0);
    const handsObject = new PileObject(scene, hands, 1000, 900);
    handsObject.cardGap.x = 100;

    const used = new Pile(0);
    const usedObject = new PileObject(scene, used, 1600, 800);
    usedObject.cardGap.y = -5;

    const discarded = new Pile(0);
    const discardedObject = new PileObject(scene, discarded, 200, 800);
    discardedObject.cardGap.y = -5;

    const field = new Pile(0);
    const fieldObject = new PileObject(scene, field, 700, 700);
    fieldObject.cardGap.x = 200;

    return {
        piles: {
            deck,
            hands,
            used,
            discarded,
            field
        },
        pileObjects: {
            deck: deckObject,
            hands: handsObject,
            used: usedObject,
            discarded: discardedObject,
            field: fieldObject
        },
    }
}

function createPiles1(scene: GameScene) {
    const screenW = scene.game.canvas.width;
    const screenH = scene.game.canvas.height;
    const deck = new Pile(1);
    const deckObject = new PileObject(scene, deck, screenW - 400, screenH - 800);
    deckObject.cardGap.y = 5;

    const hands = new Pile(1);
    const handsObject = new PileObject(scene, hands, screenW - 1000, screenH - 900);
    handsObject.cardGap.x = -100;
    handsObject.bottomAdjustment.x = 0.5;

    const used = new Pile(1);
    const usedObject = new PileObject(scene, used, screenW - 1600, screenH - 800);
    usedObject.cardGap.y = -5;

    const discarded = new Pile(1);
    const discardedObject = new PileObject(scene, discarded, screenW - 200, screenH - 800);
    discardedObject.cardGap.y = -5;

    const field = new Pile(0);
    const fieldObject = new PileObject(scene, field, screenW - 700, screenH - 700);
    fieldObject.cardGap.x = -200;

    return {
        piles: {
            deck,
            hands,
            discarded,
            used,
            field
        },
        pileObjects: {
            deck: deckObject,
            hands: handsObject,
            used: usedObject,
            discarded: discardedObject,
            field: fieldObject
        }
    }
}

export const createPilesList = [createPiles0, createPiles1];