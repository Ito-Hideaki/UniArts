import type { GameScene } from "#gamescene";
import { Pile } from "#abstracts/pile";
import { PileObject } from "#gameobjects/pileobject";
import { LAYOUT } from "./layout";

function createPilesX(
    scene: GameScene,
    center: { x: number; y: number },
    scale: number,
    player: number,
    direction: 1 | -1,
) {
    function X(x: number) {
        return (x - center.x) * scale + center.x;
    }
    function Y(y: number) {
        return (y - center.y) * scale + center.y;
    }

    const deck = new Pile(player);
    const deckObject = new PileObject(
        scene,
        deck,
        X(600),
        Y(900),
        1,
        direction,
    );
    deckObject.cardGap.y = -5;

    const hands = new Pile(player);
    const handsObject = new PileObject(
        scene,
        hands,
        X(1200),
        Y(1000),
        1.25,
        direction,
    );
    handsObject.cardGap.x = 100;
    handsObject.bottomAdjustment.x = 0.5;

    const used = new Pile(player);
    const usedObject = new PileObject(
        scene,
        used,
        X(1650),
        Y(900),
        1,
        direction,
    );
    usedObject.cardGap.y = -5;

    const discarded = new Pile(player);
    const discardedObject = new PileObject(
        scene,
        discarded,
        X(600),
        Y(675),
        1,
        direction,
    );
    discardedObject.cardGap.y = -5;

    const field = new Pile(player);
    const fieldObject = new PileObject(
        scene,
        field,
        X(900),
        Y(650),
        1,
        direction,
    );
    fieldObject.cardGap.x = 200;

    return {
        piles: {
            deck,
            hands,
            used,
            discarded,
            field,
        },
        pileObjects: {
            deck: deckObject,
            hands: handsObject,
            used: usedObject,
            discarded: discardedObject,
            field: fieldObject,
        },
    };
}

const boardCenter = {
    x: (LAYOUT.CANVAS_WIDTH + LAYOUT.PLAY.BOARD_LEFT) / 2,
    y: LAYOUT.CANVAS_HEIGHT / 2,
};

export function createPiles(scene: GameScene, player: number) {
    if (player === 0) {
        return createPilesX(scene, boardCenter, 1, 0, 1);
    } else {
        return createPilesX(scene, boardCenter, -1, 1, -1);
    }
}
