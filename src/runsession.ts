import type { Inst } from "#inst/inst";
import type { Run } from "#run";

function prepareDeck(player: number, cards: string[]): Inst[] {
    const array: Inst[] = [];
    cards.forEach((cardId) => {
        array.push(
            {
                type: "create_card",
                id: cardId,
                saveTo: "card",
                pile: { key: "deck", player },
            },
            {
                type: "set_card_state",
                target: "card",
                key: "isFront",
                value: 0,
            },
        );
    });
    return array;
}

export class RunSession {
    run;
    state: "not_started" | "playing" | "finished";
    constructor(run: Run) {
        this.run = run;
        this.state = "not_started";
    }

    startGame() {
        if (this.state !== "not_started") {
            throw new Error(`session has been already started`);
        }
        this.state = "playing";

        const array: Inst[] = [];
        const sampleDeckCards = [
            "sample_shield",
            "sample_shield",
            "sample_shield",
            "sample_shield",
            "sample_punch",
            "sample_punch",
            "sample_punch",
            "sample_punch",
            "sample_katana",
            "sample_katana",
            "sample_bomb",
            "sample_bomb",
        ];
        const cards = [sampleDeckCards, sampleDeckCards];
        for (let player = 0; player < this.run.info.playerNum; player++) {
            array.push(...prepareDeck(player, cards[player]));
        }

        array.push({
            type: "call",
            stream: "system.start",
            params: [],
        });

        this.run.get.instStreamManager().executeStream({
            body: array,
        });
        this.run.get.instStreamManager().executeStream({
            body: [
                {
                    type: "call",
                    stream: "system.finish",
                    params: [],
                },
            ],
        });
    }

    finishGame(winner: number) {
        if (this.state !== "playing") {
            throw new Error(`game is finished or not started yet`);
        }
        this.state = "finished";

        const win = winner === 0;
        this.run.getUI("syouhaiDisplay").emerge(win);
    }
}
