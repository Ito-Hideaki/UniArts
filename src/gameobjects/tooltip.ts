import Phaser from "phaser";
import type { CardObject } from "./cardobject";
import { HoverDetector } from "./clickdetector";
import { LAYOUT } from "./layout";
import type { Card } from "#abstracts/card";

function addText(elm: HTMLElement, card: Card) {
    const nameE = document.createElement("div");
    nameE.textContent = card.info.name;
    nameE.style.marginBottom = "20px";
    nameE.style.fontSize = "40px";
    elm.appendChild(nameE);
    const descriptionE = document.createElement("div");
    descriptionE.style.fontSize = "30px";
    const sentences = card.info.description.split("\n");
    sentences.forEach((sentence) => {
        const sentenceE = document.createElement("div");
        sentenceE.style.marginBottom = "10px";
        sentenceE.textContent = sentence;
        descriptionE.appendChild(sentenceE);
    });
    elm.appendChild(descriptionE);
}

export class CardDescriptionTooltip extends Phaser.GameObjects.DOMElement {
    cardObject;
    hoverDetector;

    lastHovered = false;
    constructor(scene: Phaser.Scene, cardObject: CardObject) {
        const elm = document.createElement("div");
        super(scene, 0, 0, elm, {
            backgroundColor: "#000000",
            border: "5px solid #888888",
            padding: "10px",
            width: "300px",
            height: "300px",
            color: "#ffffff",
            fontFamily: "serif",
        });
        addText(elm, cardObject.card);
        this.cardObject = cardObject;
        this.hoverDetector = new HoverDetector(this.cardObject);
        this.addListener("mousemove");
        this.on("mousemove", () => {
            this.hoverDetector.onOut();
        });
        this.setOrigin(0, 0.5);
        scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
        this.on(Phaser.Input.Events.DESTROY, () => {
            scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
        });
    }

    update() {
        const hovered = this.hoverDetector.hovered;
        if (hovered) {
            this.setVisible(true);
            if (!this.lastHovered) {
                const idealX =
                    this.cardObject.x + this.cardObject.displayWidth / 2;
                const idealY = this.cardObject.y;
                const inX = Math.max(
                    this.displayWidth * this.originX,
                    Math.min(
                        idealX,
                        LAYOUT.CANVAS_WIDTH -
                            this.displayWidth * (1 - this.originX),
                    ),
                );
                const inY = Math.max(
                    this.displayHeight * this.originY,
                    Math.min(
                        idealY,
                        LAYOUT.CANVAS_HEIGHT -
                            this.displayHeight * (1 - this.originY),
                    ),
                );
                this.x = inX;
                this.y = inY;
            }
        } else {
            this.setVisible(false);
        }

        this.lastHovered = hovered;
    }
}
