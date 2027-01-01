import type { InstStream } from "#inst/inst";

const NULL_STREAM: InstStream = { body: [] };

export const commonStream: { [k: string]: InstStream } = {
    null: NULL_STREAM,
    apply_defense: {
        paramAliases: ["power", "damage"],
        body: [
            {
                type: "save_num",
                key: "current_power",
                value: {
                    type: "var",
                    key: {
                        type: "nest",
                        head: "r.defense_power",
                        keys: ["c.player"],
                    },
                },
            },
            {
                type: "save_num",
                key: "current_damage",
                value: {
                    type: "var",
                    key: {
                        type: "nest",
                        head: "r.defense_damage",
                        keys: ["c.player"],
                    },
                },
            },
            {
                type: "save_num",
                key: {
                    type: "nest",
                    head: "r.defense_power",
                    keys: ["c.player"],
                },
                value: { type: "+", v1: "current_power", v2: "power" },
            },
            {
                type: "save_num",
                key: {
                    type: "nest",
                    head: "r.defense_damage",
                    keys: ["c.player"],
                },
                value: { type: "max", v1: "current_damage", v2: "damage" },
            },
        ],
    },
    attack: {
        paramAliases: ["target_p", "power_num", "damage_num"],
        body: [
            {
                type: "save_card",
                key: "attacking_card",
                value: {
                    type: "pile",
                    pile: {
                        key: "field",
                        player: "c.player",
                    },
                },
            },
            {
                type: "show_attack_info",
                player: "c.player",
                power: "power_num",
                damage: "damage_num",
            },
            {
                type: "save_card",
                value: { type: "or", source: [] },
                key: "defense",
            },
            {
                type: "save_num",
                value: 0,
                key: {
                    type: "nest",
                    head: "r.defense_power",
                    keys: ["c.player"],
                },
            },
            {
                type: "save_num",
                value: 0,
                key: {
                    type: "nest",
                    head: "r.defense_damage",
                    keys: ["c.player"],
                },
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
            {
                type: "call",
                stream: {
                    type: "card_stream",
                    card: "picked_defense",
                    stream: "defense",
                },
                params: [],
            },
            {
                type: "show_defense_info",
                power: {
                    type: "var",
                    key: {
                        type: "nest",
                        head: "r.defense_power",
                        keys: ["c.player"],
                    },
                },
                damage: {
                    type: "var",
                    key: {
                        type: "nest",
                        head: "r.defense_damage",
                        keys: ["c.player"],
                    },
                },
                player: "target_p",
            },
            { type: "end_loop" },
            { type: "timeout", duration: 300 },
            {
                type: "save_num",
                key: "total_defense_power",
                value: {
                    type: "var",
                    key: {
                        type: "nest",
                        head: "r.defense_power",
                        keys: ["c.player"],
                    },
                },
            },
            {
                type: "save_num",
                key: "final_defense_damage",
                value: {
                    type: "var",
                    key: {
                        type: "nest",
                        head: "r.defense_damage",
                        keys: ["c.player"],
                    },
                },
            },
            {
                type: "if",
                condition: {
                    type: ">",
                    v1: "power_num",
                    v2: "total_defense_power",
                },
            },
            {
                type: "save_num",
                key: "damage_remained",
                value: "damage_num",
            },

            { type: "else" },
            {
                type: "save_num",
                key: "damage_remained",
                value: {
                    type: "max",
                    v1: 0,
                    v2: {
                        type: "-",
                        v1: "damage_num",
                        v2: "final_defense_damage",
                    },
                },
            },
            { type: "end_if" },

            {
                type: "call",
                stream: "common.damage",
                params: ["target_p", "damage_remained"],
            },
            { type: "timeout", duration: 300 },
            { type: "hide_defense_info", player: "target_p" },
            {
                type: "move",
                target: "defense",
                to: { player: "target_p", key: "used" },
            },
            {
                type: "hide_attack_info",
                player: "c.player",
            },
        ],
    },
    attack_to_next: {
        paramAliases: ["power_num", "damage_num"],
        body: [
            {
                type: "save_num",
                value: { type: "!", v: "c.player" },
                key: "enemy_p",
            },
            {
                type: "call",
                stream: "common.attack",
                params: ["enemy_p", "power_num", "damage_num"],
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
                type: "call",
                stream: "common.pick_one_from_deck",
                params: [],
                callingPlayer: "target_p",
                saveTo: "target",
            },
            {
                type: "set_card_state",
                target: "target",
                key: "isFront",
                value: 1,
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
        body: [
            {
                type: "call",
                stream: "common.pick_one_from_deck",
                params: [],
                saveTo: "drawn",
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
                to: { key: "hands", player: "c.player" },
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
                defaultValue: 0,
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
    filter_usable: {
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
                    stream: "usable",
                },
                saveTo: "usable",
                defaultValue: 0,
            },
            {
                type: "save_numbers",
                value: {
                    type: "flat",
                    source: ["evaluation_numbers", ["usable"]],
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
                key: "usable_cards",
            },
            { type: "return", value: "usable_cards" },
        ],
    },
    lose: {
        body: [
            {
                type: "save_num",
                key: "r.winner",
                value: { type: "!", v: "c.player" },
            },
            { type: "jump", stream: "system.finish" },
        ],
    },
    pick_one_from_deck: {
        body: [
            {
                type: "save_card",
                key: "deck_cards",
                value: {
                    type: "pile",
                    pile: {
                        key: "deck",
                        player: "c.player",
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
                type: "call",
                stream: "common.replenish_deck",
                params: [],
            },
            {
                type: "save_card",
                key: "deck_cards",
                value: {
                    type: "pile",
                    pile: {
                        key: "deck",
                        player: "c.player",
                    },
                },
            },
            { type: "end_if" },
            {
                type: "if",
                condition: {
                    type: "==",
                    v1: { type: "cards_length", source: "deck_cards" },
                    v2: 0,
                },
            },
            { type: "call", stream: "common.lose", params: [] },
            { type: "end_if" },
            {
                type: "save_card",
                key: "picked",
                value: {
                    type: "top",
                    source: "deck_cards",
                    max: 1,
                },
            },
            { type: "return", value: "picked" },
        ],
    },

    replenish_deck: {
        body: [
            {
                type: "save_card",
                key: "used_cards",
                value: {
                    type: "pile",
                    pile: {
                        key: "used",
                        player: "c.player",
                    },
                },
            },
            {
                type: "move",
                target: "used_cards",
                to: { key: "deck", player: "c.player" },
            },
            {
                type: "set_card_state",
                target: "used_cards",
                key: "isFront",
                value: 0,
            },
            { type: "timeout", duration: 500 },
            { type: "shuffle", pile: { player: "c.player", key: "deck" } },
            { type: "timeout", duration: 500 },
        ],
    },
};
