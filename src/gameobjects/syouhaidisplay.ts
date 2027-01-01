import Phaser from "phaser";
import { LAYOUT } from "./layout";
import { RENDERING_DEPTH } from "./depth";

const SCALE = 2;
export class SyouhaiDisplay extends Phaser.GameObjects.Image {
    curtain;
    constructor(scene: Phaser.Scene) {
        super(scene, LAYOUT.CANVAS_WIDTH / 2, 300, "syouhai");
        this.setOrigin(0.5);
        this.setScale(SCALE);
        this.setDepth(RENDERING_DEPTH.UI);
        this.alpha = 0;

        this.curtain = scene.add.graphics();
        this.curtain.setDepth(RENDERING_DEPTH.UI - 1);
        this.curtain.alpha = 0;
        scene.events.on("update", () => {
            this.curtain.clear();
            this.curtain.fillStyle(0x000000, this.curtain.alpha);
            this.curtain.fillRect(
                0,
                0,
                LAYOUT.CANVAS_WIDTH,
                LAYOUT.CANVAS_HEIGHT,
            );
        });
    }

    emerge(win: boolean) {
        this.setFrame(win ? "win" : "lose");
        const emergingTweenConfig = win
            ? {
                  targets: this,
                  alpha: 1,
                  scale: { start: SCALE * 1.25, to: SCALE },
                  duration: 300,
                  ease: "Cubic.easeIn",
              }
            : {
                  targets: this,
                  alpha: 1,
                  ease: "Linear",
                  duration: 1000,
              };
        this.scene.tweens.chain({
            tweens: [
                {
                    targets: this.curtain,
                    alpha: 0.6,
                    ease: "Sine.easeOut",
                    duration: 1000,
                },
                emergingTweenConfig,
                {
                    onActive: () => console.log("aaa"),
                },
            ],
        });
    }
}
