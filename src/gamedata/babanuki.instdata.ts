import type { InstStream } from "#inst.ts";

export const babanukiStream: { [k: string]: InstStream } = {
    deal_hands: {
        body: [
            { type: "save_num", value: 0, key: "pi" },
            { type: "loop" },
            { type: "save_num", value: 0, key: "i" },
            { type: "loop" },
            { type: "save_num", key: "player", value: "pi" },
            { type: "call", stream: "common.draw", params: ["player"] },

            {
                type: "save_num",
                key: "i",
                value: { type: "+", v1: "i", v2: 1 },
            },
            { type: "break", if: { type: "==", v1: "i", v2: 3 } },
            { type: "end_loop" },

            {
                type: "save_num",
                key: "pi",
                value: { type: "+", v1: "pi", v2: 1 },
            },
            { type: "break", if: { type: "==", v1: "pi", v2: 2 } },
            { type: "end_loop" },
        ],
    },
    start: {
        body: [
            { type: "call", stream: "babanuki.deal_hands", params: [] },
            { type: "loop" },
            { type: "save_num", value: 0, key: "r.current_player" },
            { type: "loop" },
            { type: "call", stream: "system.begin_turn", params: [] },
            { type: "call", stream: "system.play_from_hands", params: [] },
            {
                type: "save_num",
                key: "r.current_player",
                value: { type: "+", v1: "r.current_player", v2: 1 },
            },
            {
                type: "break",
                if: { type: "==", v1: "r.current_player", v2: 2 },
            },
            { type: "end_loop" },
            { type: "end_loop" },
        ],
    },
};
