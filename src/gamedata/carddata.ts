import type { CardInfo } from "../abstracts/card";
import type { InstStream } from "../inst";


interface CardData {
    info: CardInfo;
    stream: { [k: string] : InstStream }
}

export const CARD_DATA: { [k: string]: CardData } = {
    "sample": {
        info: {
            id: "sample",
            name: "サンプル",
            imageFrame: "sword",
            stream: {
                onUse: "sample_onUse"
            }
        },
        stream: {
            onUse: {
                body: [
                    {
                        type: "save_card",
                        value: {
                            type: "top",
                            max: 1,
                            source: {
                                type: "pile",
                                pile: {
                                    key: "deck",
                                    player: "r.current_player"
                                }
                            }
                        },
                        key: "card"
                    },
                    { type: "set_card_state", target: "card", key: "isFront", value: true },
                    { type: "move", target: "card", to: { key: "used", player: "r.current_player" } },
                ]
            }
        }
    },
    "sample2": {
        info: {
            id: "sample2",
            name: "サンプル2",
            imageFrame: "shuriken",
            stream: {
                onUse: "sample2_onUse"
            }
        },
        stream: {
            onUse: {
                body: [
                    { type: "save_num", key: "damage", value: 1 },
                    { type: "call", stream: "common.damage", params: ["r.current_player", "damage" ] }
                ]
            }
        }
    }
};