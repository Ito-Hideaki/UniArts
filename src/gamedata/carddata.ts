import type { CardInfo } from "#abstracts/card";
import type { InstStream } from "#inst/inst";
import { TRUMP_CARD_DATA } from "./trump.carddata";

export interface CardData {
    info: CardInfo;
    stream: { [k: string]: InstStream };
}

export const CARD_DATA: { [k: string]: CardData } = {
    sample: {
        info: {
            id: "sample",
            name: "サンプル",
            description: "",
            imageFrame: "sword",
        },
        stream: {
            onUse: {
                body: [
                    {
                        type: "save_num",
                        value: { type: "!", v: "r.current_player" },
                        key: "enemy_p",
                    },
                    {
                        type: "call",
                        stream: "common.attack",
                        params: ["enemy_p", 30, 1],
                    },
                ],
            },
            defendable: {
                body: [{ type: "return", value: 1 }],
            },
            defensePower: {
                body: [{ type: "return", value: 20 }],
            },
        },
    },
    sample2: {
        info: {
            id: "sample2",
            name: "サンプル2",
            description: "",
            imageFrame: "shuriken",
        },
        stream: {
            onUse: {
                body: [
                    {
                        type: "call",
                        stream: "common.damage",
                        params: ["r.current_player", 1],
                    },
                ],
            },
            defendable: {
                body: [{ type: "return", value: 0 }],
            },
        },
    },
    ...TRUMP_CARD_DATA,
};
