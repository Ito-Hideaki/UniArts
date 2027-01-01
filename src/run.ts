import { Board } from "#abstracts/board";
import type { Pile } from "#abstracts/pile";
import type { GameInfo } from "./gameinfo";
import type { CardObject } from "#gameobjects/cardobject";
import type { PileObject } from "#gameobjects/pileobject";
import type { GameScene } from "./gamescene";
import { EffectExecutor } from "#effects/effectexecutor";
import { InstStreamManager } from "./inst/instexecutor";
import { isMemoryNumber, type Memory } from "./inst/instdecoder";
import type { InstStream, MemoryKey } from "./inst/inst";
import type { CardVisualEffectEntity } from "#effects/cardvisualeffect";
import { ExoObject } from "#exolistener";
import { RunSession } from "#runsession";

type PlayerPiles = { [k: string]: Pile };

export const Run = {
    addPileObject: function (scene: Phaser.Scene, run: Run, pile: PileObject) {
        scene.add.existing(pile);
        run.pileObjects.add(pile);
    },
    progress: function (run: Run) {
        const instStreamManager = run.get.instStreamManager();
        instStreamManager.progress();
    },
    update: function (run: Run) {
        run.exoListener.update();
    },
    getNumberState: function (run: Run, key: MemoryKey) {
        return isMemoryNumber(run.state.get(key));
    },
};
export interface Run {
    pileObjects: Set<PileObject>;
    cardObjects: Set<CardObject>;
    cardEffectEntities: Set<CardVisualEffectEntity>;
    piles: PlayerPiles[];
    board: Board;
    info: GameInfo;
    get: {
        instStreamManager: () => InstStreamManager;
        effectExecutor: () => EffectExecutor;
        session: () => RunSession;
    };
    getUI: GameScene["getUI"];
    /** Explicit One and Only Listener */
    exoListener: ExoObject;
    state: Memory;
    scene: Phaser.Scene;
    registeredStream: Map<string, InstStream>;
}

export function startRun(scene: GameScene): Run {
    const getFrom: {
        instStreamManager?: InstStreamManager;
        effectExecutor?: EffectExecutor;
        session?: RunSession;
    } = {};
    const info: GameInfo = {
        playerNum: 2,
    };
    const piles: PlayerPiles[] = new Array(info.playerNum).fill(0).map(() => {
        return {};
    });
    const board = new Board(scene, piles);
    const state: Memory = new Map();
    const registeredStream: Map<string, InstStream> = new Map();

    const run: Run = {
        info,
        pileObjects: new Set(),
        cardObjects: new Set(),
        cardEffectEntities: new Set(),
        piles,
        board,
        registeredStream,
        get: {
            session: () => {
                if (!getFrom.session) throw "getFrom.session is not set";
                return getFrom.session;
            },
            instStreamManager: () => {
                if (!getFrom.instStreamManager)
                    throw "getFrom.instStreamManager is not initialized";
                return getFrom.instStreamManager;
            },
            effectExecutor: () => {
                if (!getFrom.effectExecutor)
                    throw "getFrom.effectExecutor is not initialized";
                return getFrom.effectExecutor;
            },
        },
        exoListener: new ExoObject(),
        getUI: scene.getUI.bind(scene),
        state,
        scene,
    };

    getFrom.effectExecutor = new EffectExecutor(run);
    getFrom.instStreamManager = new InstStreamManager(run);
    getFrom.session = new RunSession(run);
    return run;
}
