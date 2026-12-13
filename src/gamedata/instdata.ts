import type { InstStream } from "../inst";

const NULL_STREAM: InstStream = { body: [] };

export const commonStream: { [k: string]: InstStream } = {
    null: NULL_STREAM,
    "attack": {
        paramAliases: ["target_p", "damage_num"],
        body: [
            { type: "save_card", key: "enemy_hands", value: {
                    type: "pile",
                    pile: {
                        key: "hands",
                        player: "target_p"
                    }
            } },
            { type: "choose_card", chooser: "target_p", target: "enemy_hands", saveTo: "defense" },
            { type: "move", target: "defense", to: { player: "target_p", key: "field" } },
            { type: "timeout", duration: 500 },
            { type: "call", stream: "common.damage", params: ["target_p", "damage_num"] },
            { type: "move", target: "defense", to: { player: "target_p", key: "used" } },
            { type: "timeout", duration: 500 },
        ]
    },
    "damage": {
        paramAliases: ["target_p", "amount_num"],
        body: [
            { type: "save_num", key: "i", value: 0 },
            { type: "loop" },
                { type: "save_card", key: "used_cards", value: {
                    type: "pile",
                        pile: {
                            key: "used",
                            player: "target_p"
                        }
                    }
                },
                { type: "save_card", key: "target", value: {
                    type: "top",
                    max: 1,
                    source: "used_cards"
                } },
                { type: "move", target: "target", to: { key: "discarded", player: "target_p" } },
                { type: "save_num", key: "i", value: { type: "+", v1: "i", v2: 1 } },
                { type: "break", if: { type: "==", v1: "i", v2: "amount_num" } },
            { type: "end_loop" },
            { type: "timeout", duration: 500 },
        ]
    },
    "draw": {
        paramAliases: ["player"],
        body: [
            {
                type: "save_card", key: "deck_cards", value: {
                    type: "pile",
                    pile: {
                        key: "deck",
                        player: "player"
                    }
                }
            },
            {
                type: "save_card",
                value: {
                    type: "top",
                    max: 1,
                    source: "deck_cards"
                },
                key: "drawn"
            },
            { type: "set_card_state", target: "drawn", key: "isFront", value: true },
            { type: "move", target: "drawn", to: { key: "hands", player: "player" } },
            { type: "timeout", duration: 300 }
        ]
    }
};

export const systemStream: { [k: string]: InstStream } = {
    start: {
        body: [
            { type: "call", stream: "system.deal_hands", params: [] },
            { type: "loop" },
                { type: "save_num", value: 0, key: "r.current_player" },
                { type: "loop" },
                    { type: "call", stream: "system.begin_turn", params: [] },
                    { type: "call", stream: "system.play_from_hands", params: [] },
                    { type: "save_num", key: "r.current_player", value: { type: "+", v1: "r.current_player", v2: 1 }},
                    { type: "break", if: { type: "==", v1: "r.current_player", v2: 2 } },
                { type: "end_loop" },
            { type: "end_loop" },
        ]
    },
    begin_turn: {
        body: [
            { type: "save_num", key: "player", value: "r.current_player" },
            { type: "save_card", key: "deck_cards", value: {
                type: "pile",
                pile: {
                    key: "deck",
                    player: "player"
                }
            } },
            { type: "if", condition: {
                type: "==",
                v1: { type: "cards_length", source: "deck_cards" },
                v2: 0
            },  },
                { type: "save_card", key: "used_cards", value: {
                    type: "pile",
                    pile: {
                        key: "used",
                        player: "player"
                    }
                } },
                { type: "move", target: "used_cards", to: { key: "deck", player: "player" } },
                { type: "set_card_state", target: "used_cards", key: "isFront", value: false },
                { type: "timeout", duration: 500 },
                { type: "shuffle", pile: { player: "player", key: "deck" } },
                { type: "timeout", duration: 500 },
            { type: "end_if" },
            { type: "call", stream: "common.draw", params: ["player"] },
        ]
    },
    deal_hands: {
        body: [
            { type: "save_num", value: 0, key: "pi" },
            { type: "loop" },
                { type: "save_num", value: 0, key: "i" },
                { type: "loop" },
                    { type: "save_num", key: "player", value: "pi" },
                    { type: "call", stream: "common.draw", params: ["player"] },

                    { type: "save_num", key: "i", value: { type: "+", v1: "i", v2: 1 } },
                    { type: "break", if: { type: "==", v1: "i", v2: 3 } },
                { type: "end_loop" },

                { type: "save_num", key: "pi", value: { type: "+", v1: "pi", v2: 1 } },
                { type: "break", if: { type: "==", v1: "pi", v2: 2 } },
            { type: "end_loop" },
        ]
    },
    play_from_hands: {
        body: [
            { type: "save_card", key: "hands", value: {
                    type: "pile",
                    pile: {
                        key: "hands",
                        player: "r.current_player"
                    }
            } },
            { type: "choose_card", chooser: "r.current_player", saveTo: "picked", max: 1, target: "hands" },
            { type: "move", target: "picked", to: { player: "r.current_player", key: "field" } },
            { type: "timeout", duration: 500 },
            { type: "call", stream: { type: "card_stream", card: "picked", stream: "onUse" }, params: [] },
            { type: "timeout", duration: 500 },
            { type: "move", target: "picked", to: { player: "r.current_player", key: "used" } },
            { type: "timeout", duration: 500 },
        ]
    }
};