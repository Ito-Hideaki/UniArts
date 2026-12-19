import type { CardObject } from "./cardobject";
import Phaser from "phaser";

export class AttackInfo extends Phaser.GameObjects.Text {
    constructor(
        scene: Phaser.Scene,
        cardObject: CardObject,
        power: number,
        damage: number,
    ) {
        const text = `PW: ${power}\nDM: ${damage}`;
        super(scene, cardObject.x, cardObject.y, text, {
            color: "red",
            font: "bold 50px serif",
        });
        this.setOrigin(-1, 0.5);
    }
}
