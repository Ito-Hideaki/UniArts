import Phaser from "phaser";
import type { GameScene } from "#gamescene";
import { Run } from "#run";
import { RENDERING_DEPTH } from "./depth";
import { LAYOUT } from "./layout";

export class TurnDisplay extends Phaser.GameObjects.Image {
    scene: GameScene;
    constructor(scene: GameScene) {
        super(scene, 200, LAYOUT.CANVAS_HEIGHT / 2, "turn_display", "you");
        this.setDepth(RENDERING_DEPTH.PANEL + 1);
        scene.events.on("update", this.update, this);
        this.scene = scene;
    }

    update() {
        const currentPlayer = Run.getNumberState(
            this.scene.getRun(),
            "current_player",
        );
        this.setFrame(currentPlayer === 0 ? "you" : "opponent");
    }
}
