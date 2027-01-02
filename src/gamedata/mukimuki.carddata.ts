import type { CardData } from "./carddata";

export const MUKIMUKI_CARD_DATA: { [k: string]: CardData } = {
    light_kick: {
        info: {
            id: "light_kick",
            name: "軽キック",
            description: "攻撃 (PW 30, 2 DM) ",
            imageFrame: "light_kick",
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
                        params: [30, 2],
                    },
                ],
            },
        },
    },
};
