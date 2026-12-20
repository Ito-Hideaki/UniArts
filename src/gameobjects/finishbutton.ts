import Phaser from "phaser";
import type { GameScene } from "#gamescene";
import { ClickNotifier } from "./clickdetector";
import { RENDERING_DEPTH } from "./depth";
import { LAYOUT } from "./layout";
import type { Run } from "#run";

export class FinishButton extends Phaser.GameObjects.Image {
    clickNotifier: ClickNotifier;
    run;
    player;

    constructor(scene: GameScene, run: Run, y: number, player: number) {
        super(scene, LAYOUT.CANVAS_WIDTH - 200, y, "button");
        this.run = run;
        this.player = player;
        this.setDepth(RENDERING_DEPTH.UI);
        scene.events.on("update", this.update, this);
        this.setInteractive();
        this.clickNotifier = new ClickNotifier(this, this.onClick.bind(this));
        this.once(
            "destroy",
            () => {
                this.clickNotifier.removeEvents();
            },
            this,
        );
    }

    update() {
        if (
            this.run.exoListener.finishJob &&
            this.run.exoListener.finishJob.player === this.player
        ) {
            this.setVisible(true);
            this.setFrame("button_finish");
        } else {
            this.setVisible(false);
        }
    }

    onClick() {
        this.run.exoListener.finishJob?.listener();
    }
}
