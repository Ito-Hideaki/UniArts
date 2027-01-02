import Phaser from "phaser";
import type { GameScene } from "#gamescene";
import { ClickNotifier } from "./clickdetector";
import { RENDERING_DEPTH } from "./depth";
import { LAYOUT } from "./layout";
import type { Run } from "#run";

export class SubmitCardButton extends Phaser.GameObjects.Image {
    clickNotifier: ClickNotifier;
    player;
    run;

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
            this.run.exoListener.selectCardsJob &&
            this.run.exoListener.selectCardsJob.showButton &&
            this.run.exoListener.selectCardsJob.player === this.player
        ) {
            this.setVisible(true);
            this.setFrame("button_submit");
        } else {
            this.setVisible(false);
        }
    }

    onClick() {
        this.run.exoListener.selectCardsJob?.submitListener();
    }
}
