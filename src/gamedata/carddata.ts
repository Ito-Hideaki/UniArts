import type { CardInfo } from "#abstracts/card";
import type { InstStream } from "#inst/inst";
import { MUKIMUKI_CARD_DATA } from "./mukimuki.carddata";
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
            description: "攻撃(PW 30, 1 DM)\n防御: PW 50",
            imageFrame: "sword",
        },
        stream: {
            usable: {
                body: [{ type: "return", value: 1 }],
            },
            onUse: {
                body: [
                    {
                        type: "call",
                        stream: "common.attack_to_next",
                        params: [30, 1],
                    },
                ],
            },
            defendable: {
                body: [{ type: "return", value: 1 }],
            },
            defense: {
                body: [
                    {
                        type: "call",
                        stream: "common.apply_defense",
                        params: [20, 1],
                    },
                ],
            },
        },
    },
    sample2: {
        info: {
            id: "sample2",
            name: "サンプル2",
            description: "自分に 1 DM",
            imageFrame: "shuriken",
        },
        stream: {
            onUse: {
                body: [
                    {
                        type: "call",
                        stream: "common.damage",
                        params: ["c.player", 1],
                    },
                ],
            },
            usable: {
                body: [{ type: "return", value: 1 }],
            },
        },
    },
    sample_shield: {
        info: {
            id: "sample_shield",
            name: "サンプル盾",
            description: "防御: PW 50",
            imageFrame: "shield",
        },
        stream: {
            defendable: {
                body: [{ type: "return", value: 1 }],
            },
            defense: {
                body: [
                    {
                        type: "call",
                        stream: "common.apply_defense",
                        params: [50, 0],
                    },
                ],
            },
        },
    },
    sample_bomb: {
        info: {
            id: "sample_bomb",
            name: "サンプル爆弾",
            description: "攻撃(PW 30, 3 DM)",
            imageFrame: "bomb",
        },
        stream: {
            usable: {
                body: [{ type: "return", value: 1 }],
            },
            onUse: {
                body: [
                    {
                        type: "call",
                        stream: "common.attack_to_next",
                        params: [30, 3],
                    },
                ],
            },
        },
    },
    sample_punch: {
        info: {
            id: "sample_punch",
            name: "サンプルパンチ",
            description: "攻撃 (PW 60, 1 DM)",
            imageFrame: "fist",
        },
        stream: {
            usable: {
                body: [{ type: "return", value: 1 }],
            },
            onUse: {
                body: [
                    {
                        type: "call",
                        stream: "common.attack_to_next",
                        params: [60, 1],
                    },
                ],
            },
        },
    },
    sample_katana: {
        info: {
            id: "sample_katana",
            name: "サンプル刀",
            description: "攻撃 (PW 70, 1 DM)\n防御: 1 DM",
            imageFrame: "katana",
        },
        stream: {
            usable: {
                body: [{ type: "return", value: 1 }],
            },
            onUse: {
                body: [
                    {
                        type: "call",
                        stream: "common.attack_to_next",
                        params: [70, 1],
                    },
                ],
            },
            defendable: {
                body: [{ type: "return", value: 1 }],
            },
            defense: {
                body: [
                    {
                        type: "call",
                        stream: "common.apply_defense",
                        params: [0, 1],
                    },
                ],
            },
        },
    },
    ...TRUMP_CARD_DATA,
    ...MUKIMUKI_CARD_DATA,
};
