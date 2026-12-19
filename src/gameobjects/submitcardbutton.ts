import Phaser from "phaser";
import type { GameScene } from "#gamescene";
import { ClickNotifier } from "./clickdetector";
import { RENDERING_DEPTH } from "./depth";
import { LAYOUT } from "./layout";

const ButtonJobType = {
    None: "none",
    Shiyou: "shiyou",
} as const;
type ButtonJob = (typeof ButtonJobType)[keyof typeof ButtonJobType];

export class SubmitCardButton extends Phaser.GameObjects.Image {
    job: ButtonJob = "none";
    clickNotifier: ClickNotifier;

    constructor(scene: GameScene, y: number) {
        super(scene, LAYOUT.CANVAS_WIDTH - 200, y, "button");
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
        if (this.job === "none") {
            this.setVisible(false);
        } else {
            this.setVisible(true);
            this.setFrame(
                {
                    shiyou: "submit_card_button_shiyou",
                }[this.job],
            );
        }
    }

    onClick() {
        this.scene.events.emit("submit_card_button_click");
    }
}
