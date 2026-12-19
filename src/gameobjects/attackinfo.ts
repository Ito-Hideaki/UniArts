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
        super(
            scene,
            cardObject.x + cardObject.direction * 200,
            cardObject.y,
            text,
            {
                color: "red",
                font: "bold 50px serif",
            },
        );
        this.setOrigin(0.5, 0.5);
    }
}

export class DefenseInfo extends Phaser.GameObjects.Text {
    constructor(scene: Phaser.Scene, cardObject: CardObject, power: number) {
        const text = `PW: ${power}`;
        super(
            scene,
            cardObject.x + cardObject.direction * 200,
            cardObject.y,
            text,
            {
                color: "#7171ff",
                font: "bold 50px serif",
            },
        );
        this.setOrigin(0.5, 0.5);
    }
}
