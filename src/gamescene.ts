import Phaser from "phaser";
import { createPiles } from "./gameobjects/pilelayout";
import { storagePath } from "./util";
import { TurnDisplay } from "#gameobjects/turndisplay";
import { Run, startRun } from "./run";
import { addButtonTexture } from "#texture/buttontexture";
import { SubmitCardButton } from "#gameobjects/submitcardbutton";
import { CARD_DATA } from "#gamedata/carddata";
import { InfoSidePanel } from "#gameobjects/infosidepanel";
import { commonStream } from "#gamedata/common.instdata";
import { systemStream } from "#gamedata/system.instdata";
import { Background } from "#gameobjects/background";
import { FinishButton } from "#gameobjects/finishbutton";
import { AttackInfo, DefenseInfo } from "#gameobjects/attackinfo";
import { loadAndCreateCardTexture } from "#texture/cardtexture";

const MAX_PLAYER_NUM = 2;

export class GameScene extends Phaser.Scene {
    constructor() {
        super("game");
    }

    private run: Run | undefined;
    ui: {
        submitCardButtons?: SubmitCardButton[];
        finishButtons?: FinishButton[];
        attackInfo?: AttackInfo[];
        defenseInfo?: DefenseInfo[];
    } = {};

    preload() {
        this.load.image("grid_rb", storagePath("/image/grid_rb.png"));
        this.load.image("grid_gray", storagePath("/image/grid_gray.png"));
        loadAndCreateCardTexture(this);
        this.load.image("turn_display", storagePath("/image/turn_display.png"));
        this.load.once("complete", () => {
            const texture = this.textures.get("turn_display");
            texture.add("opponent", 0, 0, 0, 300, 100);
            texture.add("you", 0, 0, 100, 300, 100);
        });
        this.load.image("button", storagePath("/image/button.png"));
        this.load.once("complete", () => addButtonTexture(this));
        this.load.image(
            "info_side_panel_bg",
            storagePath("/image/info_side_panel_bg.svg"),
        );
        this.load.image("syouhai", storagePath("/image/syouhai_display.png"));
        this.load.once("complete", () => {
            const texture = this.textures.get("syouhai");
            texture.add("lose", 0, 0, 0, 420, 140);
            texture.add("win", 0, 0, 140, 420, 140);
        });
    }

    create() {
        this.add.existing(new Background(this));
        this.add.existing(new TurnDisplay(this));
        this.add.existing(new InfoSidePanel(this, 0, 0));

        const run = startRun(this);
        this.run = run;

        run.piles.forEach((targetPlayerPiles, pID) => {
            const { piles: sourcePlayerPiles, pileObjects } = createPiles(
                this,
                pID,
            );
            Object.assign(targetPlayerPiles, sourcePlayerPiles);
            for (const pileObject of Object.values(pileObjects)) {
                Run.addPileObject(this, run, pileObject);
            }
        });

        this.ui.submitCardButtons = new Array(MAX_PLAYER_NUM)
            .fill(0)
            .map((_, pID) => {
                return this.add.existing(
                    new SubmitCardButton(this, run, [700, 200][pID], pID),
                );
            });
        this.ui.finishButtons = new Array(MAX_PLAYER_NUM)
            .fill(0)
            .map((_, pID) => {
                return this.add.existing(
                    new FinishButton(this, run, [800, 300][pID], pID),
                );
            });
        this.ui.attackInfo = new Array(MAX_PLAYER_NUM).fill(0).map((_, pID) => {
            return this.add.existing(new AttackInfo(this, run, pID));
        });
        this.ui.defenseInfo = new Array(MAX_PLAYER_NUM)
            .fill(0)
            .map((_, pID) => {
                return this.add.existing(new DefenseInfo(this, run, pID));
            });

        for (const key in commonStream) {
            run.registeredStream.set("common." + key, commonStream[key]);
        }
        for (const key in systemStream) {
            run.registeredStream.set("system." + key, systemStream[key]);
        }
        for (const key in CARD_DATA) {
            const data = CARD_DATA[key];
            for (const streamKey in data.stream) {
                run.registeredStream.set(
                    `${key}_${streamKey}`,
                    data.stream[streamKey],
                );
            }
        }

        run.get.instStreamManager().executeStream({
            body: [
                {
                    type: "call",
                    stream: "system.init",
                    params: [],
                },
            ],
        });
        run.get.instStreamManager().progress();

        this.input.keyboard?.on("keydown", (e: KeyboardEvent) => {
            if (e.key.toLowerCase() === "k") {
                run.get.instStreamManager().executeStream({
                    body: [
                        {
                            type: "call",
                            stream: "system.start",
                            params: [],
                        },
                    ],
                });
            }

            if (e.key.toLowerCase() === "r") {
                this.scene.start("game");
            }
        });

        this.events.once("shutdown", () => {
            this.events.off("update");
            this.input.keyboard?.off("keydown");
        });
    }

    update() {
        if (this.run) {
            Run.progress(this.run);
            Run.update(this.run);
        }
    }

    getRun() {
        if (!this.run) throw "run is not set";
        return this.run;
    }
    getUI<T extends keyof GameScene["ui"]>(key: T) {
        const ui = this.ui[key];
        if (!ui) {
            throw `scene UI ${key} is not initialized`;
        }
        return ui;
    }
}
