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
                    { type: "save_num", value: 1, key: "damage_num" },
                    { type: "save_num", value: 30, key: "power_num" },
                    {
                        type: "call",
                        stream: "common.attack",
                        params: ["enemy_p", "power_num", "damage_num"],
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
                    { type: "save_num", key: "damage", value: 1 },
                    {
                        type: "call",
                        stream: "common.damage",
                        params: ["r.current_player", "damage"],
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
