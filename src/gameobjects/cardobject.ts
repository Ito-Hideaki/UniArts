import Phaser from "phaser";
import type { Card } from "#abstracts/card";
import { findPileObject, PileObject } from "./pileobject";
import type { Run } from "#run";
import { ClickNotifier, HoverDetector } from "./clickdetector";
import { RENDERING_DEPTH } from "./depth";
import type { CardMoveEvent } from "#abstracts/board.ts";
import { CardDescriptionTooltip } from "./tooltip";

export type CardSelectionListener = (card: Card) => void;

function calculateScaleIncrease(velocity: Phaser.Math.Vector2) {
    const MAX_SPEED = 1000;
    const MAX_SCALE_INCREASE = 0.25;
    const speed = velocity.length();
    const rangedSpeed = Math.min(1, speed / MAX_SPEED);
    const scaleIncrease =
        MAX_SCALE_INCREASE * Phaser.Math.Easing.Quadratic.Out(rangedSpeed);
    return scaleIncrease;
}

function calcNextFramePosition(
    pos: Phaser.Math.Vector4,
    velocity: Phaser.Math.Vector4,
    dest: Phaser.Math.Vector4,
    delta_ms: number,
) {
    const MIN_SPEED_SQ = 10;
    const MIN_DISTANCE_SQ = 10;

    const posDiff = dest.clone().subtract(pos);

    const posDiff2d = new Phaser.Math.Vector2(posDiff);
    const velocity2d = new Phaser.Math.Vector2(velocity);
    if (
        posDiff2d.lengthSq() < MIN_DISTANCE_SQ &&
        velocity2d.lengthSq() < MIN_SPEED_SQ
    ) {
        pos.copy(dest);
        velocity.reset();
        return;
    } else {
        const delta = delta_ms / 1000;

        const CARD_ACCELERATION_FACTOR = 200;
        const acceleration = posDiff.scale(CARD_ACCELERATION_FACTOR);
        velocity.add(acceleration.clone().scale(delta));

        const CARD_VELOCITY_DECREASE_FACTOR = 1;
        const CARD_VELOCITY_DAMPING = 20;
        velocity.subtract(
            velocity
                .clone()
                .scale(Math.pow(posDiff2d.length(), -2))
                .scale(delta * CARD_VELOCITY_DECREASE_FACTOR),
        );
        velocity.scale(1 - CARD_VELOCITY_DAMPING * delta);

        pos.add(velocity.clone().scale(delta));
        return;
    }
}

export class CardObject extends Phaser.GameObjects.Image {
    card;
    velocity = new Phaser.Math.Vector4();
    depthVelocity = 0;
    stillScale = 1;
    isMoving = false;
    isMovingBetweenPile = false;
    selectable = false;
    selected = false;
    direction: 1 | -1 = 1;
    relativeDepth = 0;
    clickNotifier;
    hoverDetector;
    tooltip;
    darkenColorMatrix;
    highlightBlend;
    run: Run;

    constructor(run: Run, card: Card) {
        super(run.scene, 0, 0, "card");
        this.card = card;
        this.run = run;

        this.setOrigin(0.5, 0.5);
        this.enableFilters();
        this.darkenColorMatrix = this.filters?.internal.addColorMatrix();
        this.darkenColorMatrix?.colorMatrix.brightness(0.75);
        this.highlightBlend = this.filters?.internal.addBlend(
            "__WHITE",
            Phaser.BlendModes.SCREEN,
            0.5,
        );
        this.hoverDetector = new HoverDetector(this);
        this.tooltip = new CardDescriptionTooltip(run.scene, this);
        run.scene.add.existing(this.tooltip);
        this.once(Phaser.Input.Events.DESTROY, () => this.tooltip.destroy());

        run.scene.events.on("update", this.update, this);

        this.setInteractive();
        this.clickNotifier = new ClickNotifier(this, this.onClick.bind(this));
        this.on(
            "destroy",
            () => {
                this.clickNotifier.removeEvents();
            },
            this,
        );

        run.board.onCardMove(this.onCardMoveListener, this);
        this.once("destroy", () => {
            run.board.offCardMove(this.onCardMoveListener, this);
        });
    }

    onCardMoveListener(event: CardMoveEvent) {
        if (event.card !== this.card) return;
        if (event.from) this.isMovingBetweenPile = true;
    }

    onClick() {
        this.emit("click");
    }

    update(_: number, delta_ms: number) {
        if (!this.selectable) this.selected = false;

        this.updateFrame();

        if (this.darkenColorMatrix) {
            this.darkenColorMatrix.active = this.darkened();
        }
        if (this.highlightBlend) {
            this.highlightBlend.active = this.highlighted();
        }

        const pileObject = this.getPileObject();

        if (pileObject) {
            this.direction = pileObject.direction;

            const baseDest = this.getDestinationFromPile(pileObject);
            if (baseDest) {
                const destVec = new Phaser.Math.Vector4(
                    baseDest.x,
                    baseDest.y +
                        ((this.highlighted() && this.selectable) ||
                        this.selected
                            ? -50 * this.direction
                            : 0),
                    baseDest.relativeDepth,
                    baseDest.stillScale,
                );
                this.updatePosition(delta_ms, destVec);
            }
        }

        this.angle = this.direction === 1 ? 0 : 180;
    }

    private updateFrame() {
        if (this.card.state.isFront) {
            this.setFrame(this.card.info.imageFrame);
        } else this.setFrame("back");
    }

    private updatePosition(delta_ms: number, destVec: Phaser.Math.Vector4) {
        const baseDepth = this.isMovingBetweenPile
            ? RENDERING_DEPTH.MOVING_CARD
            : RENDERING_DEPTH.CARD;
        const posVec = new Phaser.Math.Vector4(
            this.x,
            this.y,
            this.relativeDepth,
            this.stillScale,
        );
        calcNextFramePosition(posVec, this.velocity, destVec, delta_ms);

        this.x = posVec.x;
        this.y = posVec.y;
        this.relativeDepth = posVec.z;
        this.depth = baseDepth + this.relativeDepth;
        this.stillScale = posVec.w;
        const velocityScaleFactor = this.isMovingBetweenPile
            ? 1 + calculateScaleIncrease(new Phaser.Math.Vector2(this.velocity))
            : 1;
        this.scale = this.stillScale * velocityScaleFactor;
        if (posVec.distance(destVec) === 0 && this.velocity.lengthSq() === 0) {
            this.isMoving = false;
            this.isMovingBetweenPile = false;
        } else {
            this.isMoving = true;
        }
    }

    private getDestinationFromPile(pileObject: PileObject) {
        const { x, y } = pileObject.getCardXY(this.card);
        const relativeDepth = pileObject.getCardRelativeDepth(this.card);
        const stillBaseScale = 1;
        const stillScale = pileObject
            ? pileObject.getCardScale(stillBaseScale)
            : stillBaseScale;
        return { x, y, relativeDepth, stillScale };
    }

    getPileObject(): PileObject | undefined {
        return this.card.pile
            ? findPileObject(this.card.pile, this.run.pileObjects)
            : undefined;
    }

    warpToDestination(
        pileObject: PileObject | undefined = this.getPileObject(),
    ) {
        if (!pileObject) return;
        const dest = this.getDestinationFromPile(pileObject);
        if (!dest) return;
        this.x = dest.x;
        this.y = dest.y;
        this.relativeDepth = dest.relativeDepth;
        this.update(0, 0);
    }

    darkened() {
        return Boolean(this.run.exoListener.selectCardsJob && !this.selectable);
    }

    highlighted() {
        return Boolean(
            !this.darkened() &&
            !this.isMovingBetweenPile &&
            this.hoverDetector.hovered,
        );
    }
}

export function findCardObject(card: Card, cards: Set<CardObject>) {
    const cardObjects = [...cards.values()];
    return cardObjects.find((cardObject) => {
        return cardObject.card === card;
    });
}
