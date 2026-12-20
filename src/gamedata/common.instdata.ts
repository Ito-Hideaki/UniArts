import type { InstStream } from "#inst/inst";

const NULL_STREAM: InstStream = { body: [] };

export const commonStream: { [k: string]: InstStream } = {
    null: NULL_STREAM,
    attack: {
        paramAliases: ["target_p", "damage_num"],
        body: [
            {
                type: "save_card",
                key: "attacking_card",
                value: {
                    type: "pile",
                    pile: {
                        key: "field",
                        player: "r.current_player",
                    },
                },
            },
            {
                type: "start_card_visual_effect",
                effect: "attacking",
                target: "attacking_card",
                power: 0,
                damage: "damage_num",
            },
            {
                type: "save_card",
                value: { type: "or", source: [] },
                key: "defense",
            },
            { type: "loop" },
            {
                type: "save_card",
                key: "enemy_hands",
                value: {
                    type: "pile",
                    pile: {
                        key: "hands",
                        player: "target_p",
                    },
                },
            },
            {
                type: "call",
                stream: "common.filter_defendable",
                params: ["enemy_hands"],
                saveTo: "defendable_enemy_hands",
            },
            {
                type: "choose_card",
                chooser: "target_p",
                target: "defendable_enemy_hands",
                max: 1,
                saveTo: "picked_defense",
            },
            {
                type: "break",
                if: {
                    type: "!",
                    v: { type: "cards_length", source: "picked_defense" },
                },
            },
            {
                type: "save_card",
                key: "defense",
                value: { type: "or", source: ["defense", "picked_defense"] },
            },
            {
                type: "move",
                target: "picked_defense",
                to: { player: "target_p", key: "field" },
            },
            { type: "end_loop" },
            {
                type: "start_card_visual_effect",
                effect: "defending",
                target: "defense",
                power: 0,
            },
            { type: "timeout", duration: 300 },
            {
                type: "call",
                stream: "common.damage",
                params: ["target_p", "damage_num"],
            },
            { type: "timeout", duration: 300 },
            {
                type: "stop_card_visual_effect",
                effect: "defending",
                target: "defense",
            },
            {
                type: "move",
                target: "defense",
                to: { player: "target_p", key: "used" },
            },
            {
                type: "stop_card_visual_effect",
                effect: "attacking",
                target: "attacking_card",
            },
        ],
    },
    damage: {
        paramAliases: ["target_p", "amount_num"],
        body: [
            { type: "loop" },
            {
                type: "state_iteration",
                var: "i",
                initAs: 0,
                until: "amount_num",
            },
            {
                type: "save_card",
                key: "used_cards",
                value: {
                    type: "pile",
                    pile: {
                        key: "used",
                        player: "target_p",
                    },
                },
            },
            {
                type: "save_card",
                key: "target",
                value: {
                    type: "top",
                    max: 1,
                    source: "used_cards",
                },
            },
            {
                type: "move",
                target: "target",
                to: { key: "discarded", player: "target_p" },
            },
            { type: "end_loop" },
            { type: "timeout", duration: 500 },
        ],
    },
    draw: {
        paramAliases: ["player"],
        body: [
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
                type: "save_card",
                value: {
                    type: "top",
                    max: 1,
                    source: "deck_cards",
                },
                key: "drawn",
            },
            {
                type: "set_card_state",
                target: "drawn",
                key: "isFront",
                value: 1,
            },
            {
                type: "move",
                target: "drawn",
                to: { key: "hands", player: "player" },
            },
            { type: "timeout", duration: 300 },
        ],
    },
    filter_defendable: {
        paramAliases: ["source"],
        body: [
            {
                type: "save_numbers",
                value: [],
                key: "evaluation_numbers",
            },
            { type: "loop" },
            {
                type: "state_iteration",
                var: "i",
                initAs: 0,
                until: { type: "cards_length", source: "source" },
            },
            {
                type: "save_card",
                value: { type: "at", source: "source", index: "i" },
                key: "target_card",
            },
            {
                type: "call",
                params: [],
                stream: {
                    type: "card_stream",
                    card: "target_card",
                    stream: "defendable",
                },
                saveTo: "defendable",
            },
            {
                type: "save_numbers",
                value: {
                    type: "flat",
                    source: ["evaluation_numbers", ["defendable"]],
                },
                key: "evaluation_numbers",
            },
            { type: "end_loop" },
            {
                type: "save_card",
                value: {
                    type: "filter",
                    source: "source",
                    evaluator: "evaluation_numbers",
                },
                key: "defendable_enemy_hands",
            },
            { type: "return", value: "defendable_enemy_hands" },
        ],
    },
};
