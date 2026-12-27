import type { CardData } from "./carddata";

export const MUKIMUKI_CARD_DATA: { [k: string]: CardData } = {
    light_kick: {
        info: {
            id: "light_kick",
            name: "軽キック",
            description: "攻撃 (PW 30 DM 2) ",
            imageFrame: "light_kick",
        },
        stream: {
            onUse: {
                body: [
                    {
                        type: "call",
                        stream: "common.attack_to_next",
                        params: [30, 2],
                    },
                ],
            },
            defendable: {
                body: [{ type: "return", value: 0 }],
            },
        },
    },
};
