import type { Run } from "#run";
import Phaser from "phaser";
import { findPileObject } from "./pileobject";

interface AttackInfoJob {
    power: number;
    damage: number;
}

interface DefenseInfoJob {
    power: number;
    damage: number;
}

class InfoObject<T extends {}> extends Phaser.GameObjects.Text {
    job: T | undefined = undefined;
    player;
    run;
    constructor(scene: Phaser.Scene, run: Run, player: number) {
        super(scene, 0, 0, "", {
            font: "bold 50px serif",
        });
        this.setOrigin(0.5, 0.5);
        this.player = player;
        this.run = run;

        scene.events.on("update", this.update, this);
        this.on("destroy", () => {
            scene.events.off("update", this.update, this);
        });
    }

    update() {
        if (this.job) {
            this.setVisible(true);
            this.text = this.getText();
            const direction = [1, -1][this.player];
            const pileObject = findPileObject(
                this.run.piles[this.player]["field"],
                this.run.pileObjects,
            )!;
            const { x, y } = pileObject.getTopCardXY();
            this.y = y;
            this.x = x + 50 * direction;
        } else {
            this.setVisible(false);
        }
    }

    getText(): string {
        return "";
    }
}

export class AttackInfo extends InfoObject<AttackInfoJob> {
    constructor(scene: Phaser.Scene, run: Run, player: number) {
        super(scene, run, player);
        this.setColor("#ff0000");
    }

    getText(): string {
        if (this.job) {
            return `PW: ${this.job.power}\nDM: ${this.job.damage}`;
        } else return "";
    }
}

export class DefenseInfo extends InfoObject<DefenseInfoJob> {
    constructor(scene: Phaser.Scene, run: Run, player: number) {
        super(scene, run, player);
        this.setColor("#7171ff");
    }

    getText(): string {
        if (this.job) {
            const powerText = this.job.power ? `PW: ${this.job.power}` : "";
            const damageText = this.job.damage ? `DM: ${this.job.damage}` : "";
            const lineBreak = powerText.length && damageText.length ? "\n" : "";
            return powerText + lineBreak + damageText;
        } else return "";
    }
}
