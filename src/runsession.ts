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
    state: "not_started" | "playing";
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
        const cards = [
            ["sample", "sample_shield"],
            ["sample", "sample_shield"],
        ];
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
    }
}
