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
                type: "choose_card",
                chooser: "target_p",
                target: "enemy_hands",
                saveTo: "defense",
            },
            {
                type: "move",
                target: "defense",
                to: { player: "target_p", key: "field" },
                waitCompletion: true,
            },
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
};
