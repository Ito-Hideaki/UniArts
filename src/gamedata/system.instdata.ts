import type { InstStream } from "#inst/inst";

export const systemStream: { [k: string]: InstStream } = {
    start: {
        body: [
            { type: "call", stream: "system.create_decks", params: [] },
            { type: "call", stream: "system.deal_hands", params: [] },
            { type: "loop" },
            { type: "loop" },
            {
                type: "state_iteration",
                var: "r.current_player",
                initAs: 0,
                until: 2,
            },
            { type: "call", stream: "system.begin_turn", params: [] },
            { type: "loop" },
            { type: "break", if: "r.end_turn" },
            { type: "call", stream: "system.play_from_hands", params: [] },
            { type: "end_loop" },
            { type: "end_loop" },
            { type: "end_loop" },
        ],
    },
    begin_turn: {
        body: [
            { type: "save_num", key: "player", value: "r.current_player" },
            { type: "save_num", key: "r.end_turn", value: 0 },
            {
                type: "save_card",
                key: "deck_cards",
                value: {
                    type: "pile",
                    pile: {
                        key: "deck",
                        player: "player",
                    },
                },
            },
            {
                type: "if",
                condition: {
                    type: "==",
                    v1: { type: "cards_length", source: "deck_cards" },
                    v2: 0,
                },
            },
            {
                type: "save_card",
                key: "used_cards",
                value: {
                    type: "pile",
                    pile: {
                        key: "used",
                        player: "player",
                    },
                },
            },
            {
                type: "move",
                target: "used_cards",
                to: { key: "deck", player: "player" },
            },
            {
                type: "set_card_state",
                target: "used_cards",
                key: "isFront",
                value: 0,
            },
            { type: "timeout", duration: 500 },
            { type: "shuffle", pile: { player: "player", key: "deck" } },
            { type: "timeout", duration: 500 },
            { type: "end_if" },
            { type: "call", stream: "common.draw", params: ["player"] },
        ],
    },
    create_decks: {
        body: [
            { type: "loop" },
            { type: "state_iteration", var: "pi", initAs: 0, until: 2 },
            { type: "loop" },
            { type: "state_iteration", var: "i", initAs: 0, until: 10 },
            { type: "if", condition: { type: "==", v1: "i", v2: 9 } },
            {
                type: "create_card",
                saveTo: "card",
                id: "sample2",
                pile: { key: "deck", player: "pi" },
            },
            { type: "else" },
            {
                type: "create_card",
                saveTo: "card",
                id: "sample",
                pile: { key: "deck", player: "pi" },
            },
            { type: "end_if" },
            {
                type: "set_card_state",
                target: "card",
                key: "isFront",
                value: 0,
            },
            { type: "end_loop" },
            { type: "end_loop" },
        ],
    },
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
    init: {
        body: [{ type: "save_num", key: "r.current_player", value: 0 }],
    },
    play_from_hands: {
        body: [
            {
                type: "save_card",
                key: "hands",
                value: {
                    type: "pile",
                    pile: {
                        key: "hands",
                        player: "r.current_player",
                    },
                },
            },
            {
                type: "choose_card",
                chooser: "r.current_player",
                saveTo: "picked",
                max: 1,
                target: "hands",
            },
            {
                type: "if",
                condition: { type: "cards_length", source: "picked" },
            },
            {
                type: "move",
                target: "picked",
                to: { player: "r.current_player", key: "field" },
            },
            { type: "timeout", duration: 500 },
            {
                type: "call",
                stream: {
                    type: "card_stream",
                    card: "picked",
                    stream: "onUse",
                },
                params: [],
            },
            { type: "timeout", duration: 500 },
            {
                type: "move",
                target: "picked",
                to: { player: "r.current_player", key: "used" },
            },
            { type: "timeout", duration: 500 },
            { type: "else" },
            { type: "save_num", key: "r.end_turn", value: 1 },
            { type: "end_if" },
        ],
    },
};
