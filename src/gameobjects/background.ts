import Phaser from "phaser";
import { LAYOUT } from "./layout";

export class Background extends Phaser.GameObjects.Image {
    constructor(scene: Phaser.Scene) {
        super(scene, 0, 0, "grid_gray");
        this.setOrigin(0, 0);
        this.setDisplaySize(LAYOUT.CANVAS_WIDTH, LAYOUT.CANVAS_HEIGHT);
    }
}
