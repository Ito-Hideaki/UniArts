import type { InstStream } from "#inst/inst";

export const babanukiStream: { [k: string]: InstStream } = {
    deal_hands: {
        body: [
            { type: "loop" },
            { type: "state_iteration", var: "pi", initAs: 0, until: 2 },
            { type: "loop" },
            { type: "state_iteration", var: "i", initAs: 0, until: 3 },
            { type: "call", stream: "common.draw", params: ["pi"] },
            { type: "end_loop" },
            { type: "end_loop" },
        ],
    },
    start: {
        body: [
            { type: "call", stream: "babanuki.deal_hands", params: [] },
            { type: "loop" },
            { type: "loop" },
            {
                type: "state_iteration",
                var: "r.current_player",
                initAs: 0,
                until: 2,
            },
            { type: "call", stream: "system.begin_turn", params: [] },
            { type: "call", stream: "system.play_from_hands", params: [] },
            { type: "end_loop" },
            { type: "end_loop" },
        ],
    },
};
