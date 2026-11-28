import type { GameScene } from "./gamescene";
import { Pile } from "./abstracts/pile";
import { PileObject } from "./gameobjects/pileobject";

function createPilesX(scene: GameScene, center: { x: number; y: number }, scale: number, player: number) {
    function X(x: number) {
        return (x - center.x) * scale + center.x;
    }
    function Y(y: number) {
        return (y - center.y) * scale + center.y;
    }

    const deck = new Pile(player);
    const deckObject = new PileObject(scene, deck, X(400), Y(800));
    deckObject.cardGap.y = -5;

    const hands = new Pile(player);
    const handsObject = new PileObject(scene, hands, X(1000), Y(900));
    handsObject.cardGap.x = 100;
    handsObject.bottomAdjustment.x = 0.5;

    const used = new Pile(player);
    const usedObject = new PileObject(scene, used, X(1600), Y(800));
    usedObject.cardGap.y = -5;

    const discarded = new Pile(player);
    const discardedObject = new PileObject(scene, discarded, X(200), Y(800));
    discardedObject.cardGap.y = -5;

    const field = new Pile(player);
    const fieldObject = new PileObject(scene, field, X(700), Y(700));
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

const screenW = 1920;
const screenH = 1080;
const CANVAS_CENTER = { x: screenW / 2, y: screenH / 2 };

export function createPiles(scene: GameScene, player: number) {
    if(player === 0) {
        return createPilesX(scene, CANVAS_CENTER, 1, 0);
    } else {
        return createPilesX(scene, CANVAS_CENTER, -1, 1);
    }
}