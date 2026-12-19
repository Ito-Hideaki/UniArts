import Phaser from "phaser";
import { RENDERING_DEPTH } from "./depth";

export class InfoSidePanel extends Phaser.GameObjects.Image {
    constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y, "info_side_panel_bg");
        this.setOrigin(0);
        this.setDepth(RENDERING_DEPTH.PANEL);
    }
}
