import type { Card, CardInfo, CardState } from "./card";
import type { Pile } from "./pile";

export type CardMoveEvent = {
    card: Card;
    from?: Pile;
    to?: Pile;
};
type CardMoveListener = (event: CardMoveEvent) => void;

export class Board {
    cards: Set<Card> = new Set();
    piles;
    private scene;

    constructor(scene: Phaser.Scene, piles: { [k: string]: Pile }[] = []) {
        this.scene = scene;
        this.piles = piles;
    }

    onCardMove(listener: CardMoveListener, context: any) {
        this.scene.events.on("cardmove", listener, context);
    }

    offCardMove(listener: CardMoveListener, context: any) {
        this.scene.events.off("cardmove", listener, context);
    }

    createCard(info: CardInfo, state: CardState) {
        const card: Card = { info, board: this, state };
        this.cards.add(card);

        return card;
    }

    removeCard(card: Card) {
        this.cards.delete(card);
        return card;
    }

    getPile(key: string, player: number): Pile | undefined {
        return this.piles[player] && this.piles[player][key];
    }

    moveCard(card: Card, to?: { key: string; player?: number }) {
        const from = card.pile;
        if (from) {
            const index = from.cards.indexOf(card);
            if (index !== -1) from.cards.splice(index, 1);
        }
        const targetPlayer = to?.player ?? from?.pID;
        const dest =
            (to !== undefined &&
                targetPlayer !== undefined &&
                this.getPile(to.key, targetPlayer)) ||
            undefined;
        if (dest && !dest.cards.includes(card)) dest.cards.push(card);
        card.pile = dest;

        this.scene.events.emit("cardmove", { card, from, to: dest });
    }
}
