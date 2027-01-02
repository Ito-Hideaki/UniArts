import type { Card, CardState } from "#abstracts/card";
import type { CardVisualEffectData } from "#effects/cardvisualeffect";

export type MemoryEntry =
    | MemoryKey
    | {
          type: "nest";
          head: string;
          keys: NumberEntry[];
      };

export type StreamEntry =
    | MemoryEntry
    | {
          type: "card_stream";
          card: CardEntry;
          stream: string;
      };

export type CalculationEntry =
    | {
          type: "!";
          v: NumberEntry;
      }
    | {
          type: "+" | "-" | "==" | ">" | "max";
          v1: NumberEntry;
          v2: NumberEntry;
      };
type Expression =
    | {
          type: "cards_length";
          source: CardEntry;
      }
    | CalculationEntry
    | {
          type: "at";
          source: NumbersEntry;
          index: NumberEntry;
      };

export type NumberEntry =
    | number
    | MemoryKey
    | Expression
    | {
          type: "var";
          key: MemoryEntry;
      };
type NumbersExpression = {
    type: "flat";
    source: NumbersEntry[];
};
export type NumbersEntry =
    | NumberEntry[]
    | MemoryKey
    | NumbersExpression
    | {
          type: "var";
          key: MemoryEntry;
      };

export type PileSelector = {
    player: NumberEntry;
    key: string;
};
export type PileEntry = PileSelector;

export type SelectorType = {
    Pile: {
        type: "pile";
        pile: PileEntry;
    };
    Top: {
        type: "top";
        source: CardSelectorEntry;
        max: NumberEntry;
    };
    At: {
        type: "at";
        source: CardSelectorEntry;
        index: NumberEntry;
    };
    Filter: {
        type: "filter";
        source: CardSelectorEntry;
        evaluator: NumbersEntry;
    };
    Or: {
        type: "or";
        source: CardSelectorEntry[];
    };
};

export type Selector = SelectorType[keyof SelectorType];
export type CardSelectorEntry =
    | Selector
    | MemoryKey
    | {
          type: "var";
          key: MemoryEntry;
      };
export type CardEntry = MemoryKey;

export type UnknownEntry = MemoryKey | number | number[];

export type MemoryKey = string;
export type MemoryValue = Card[] | number[] | number;

type AcceptableType =
    | number
    | string
    | boolean
    | { [k: string]: AcceptableType };
type EntryValue<T> = T extends number | boolean
    ? NumberEntry
    : T extends string
      ? string
      : T extends object
        ? {
              [k in keyof T]: EntryValue<T[k]>;
          }
        : never;
type Entry<T extends AcceptableType> = EntryValue<T>;

type SetCardStateEffect<K extends keyof CardState> = {
    type: "set_card_state";
    target: CardEntry;
    key: K;
    value: Entry<CardState[K]>;
};
export type StartCardVisualEffectEffect<K extends keyof CardVisualEffectData> =
    K extends unknown
        ? {
              type: "start_card_visual_effect";
              target: CardEntry;
              effect: K;
          } & Entry<CardVisualEffectData[K]>
        : never;

export type EffectType = {
    Test: {
        type: "test";
        value: string;
    };
    Move: {
        type: "move";
        target: CardEntry;
        to?: PileEntry;
        waitCompletion?: boolean;
    };
    Shuffle: {
        type: "shuffle";
        pile: PileEntry;
    };
    ChooseCard: {
        type: "choose_card";
        chooser: NumberEntry;
        target: CardEntry;
        max?: NumberEntry;
        saveTo: MemoryEntry;
        chooseOne: boolean;
    };
    CreateCard: {
        type: "create_card";
        id: string;
        pile: PileEntry;
        saveTo: MemoryEntry;
    };
    GetCardState: {
        type: "get_card_state";
        source: CardEntry;
        key: keyof CardState;
        saveTo: MemoryEntry;
    };
    Finish: {
        type: "finish";
        winner: NumberEntry;
    };
    SetCardState: SetCardStateEffect<keyof CardState>;
    StartCardVisualEffect: StartCardVisualEffectEffect<
        keyof CardVisualEffectData
    >;
    StopCardVisualEffect: {
        type: "stop_card_visual_effect";
        target: CardEntry;
        effect: keyof CardVisualEffectData;
    };
    ShowAttackInfo: {
        type: "show_attack_info";
        player: NumberEntry;
        power: NumberEntry;
        damage: NumberEntry;
    };
    HideAttackInfo: {
        type: "hide_attack_info";
        player: NumberEntry;
    };
    ShowDefenseInfo: {
        type: "show_defense_info";
        player: NumberEntry;
        power: NumberEntry;
        damage: NumberEntry;
    };
    HideDefenseInfo: {
        type: "hide_defense_info";
        player: NumberEntry;
    };
    SaveCard: {
        type: "save_card";
        value: CardSelectorEntry;
        key: MemoryEntry;
    };
    SaveNumbers: {
        type: "save_numbers";
        value: NumbersEntry;
        key: MemoryEntry;
    };
    SaveNumber: {
        type: "save_num";
        value: NumberEntry;
        key: MemoryEntry;
    };
    Timeout: {
        type: "timeout";
        duration: NumberEntry;
    };
    Call: {
        type: "call";
        stream: StreamEntry;
        params: UnknownEntry[];
        saveTo?: MemoryEntry;
        callingPlayer?: NumberEntry;
        defaultValue?: UnknownEntry;
    };
};

export type Effect = EffectType[keyof EffectType];
export type ControlType = {
    Interrupt: {
        type: "interrupt";
    };
    Return: {
        type: "return";
        value?: MemoryKey | number;
    };
    Loop: {
        type: "loop";
    };
    StateIteration: {
        type: "state_iteration";
        var: MemoryEntry;
        initAs: NumberEntry;
        until: NumberEntry;
    };
    EndLoop: {
        type: "end_loop";
    };
    Break: {
        type: "break";
        if?: NumberEntry;
    };
    If: {
        type: "if";
        condition: NumberEntry;
    };
    EndIf: {
        type: "end_if";
    };
    Else: {
        type: "else";
    };
    ElseIf: {
        type: "else_if";
        condition: NumberEntry;
    };
};
export type Control = ControlType[keyof ControlType];
export type Inst = Effect | Control;

export function CategorizeInst(
    inst: Inst,
):
    | { category: "effect"; inst: Effect }
    | { category: "control"; inst: Control } {
    switch (inst.type) {
        case "call":
        case "choose_card":
        case "create_card":
        case "get_card_state":
        case "finish":
        case "move":
        case "save_card":
        case "save_num":
        case "save_numbers":
        case "set_card_state":
        case "shuffle":
        case "stop_card_visual_effect":
        case "show_attack_info":
        case "hide_attack_info":
        case "hide_defense_info":
        case "show_defense_info":
        case "test":
        case "timeout":
            return { category: "effect", inst: inst };
        case "break":
        case "else":
        case "else_if":
        case "end_if":
        case "end_loop":
        case "if":
        case "interrupt":
        case "loop":
        case "state_iteration":
        case "return":
            return { category: "control", inst: inst };
    }
}

export interface InstStream {
    paramAliases?: MemoryKey[];
    body: Inst[];
}
