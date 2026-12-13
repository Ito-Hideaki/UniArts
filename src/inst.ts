import type { Card, CardState } from "#abstracts/card";

export type MemoryEntry = MemoryKey | {
    type: "nest";
    head: string;
    keys: NumberEntry[];
};

export type StreamEntry = MemoryEntry | {
    type: "card_stream";
    card: CardEntry;
    stream: string;
};

export type BinaryExpressionType = "+" | "==";
type BinaryExpression = {
    type: BinaryExpressionType;
    v1: NumberEntry;
    v2: NumberEntry;
};
export type UnaryExpressionType = "!";
type UnaryExpression = {
    type: "cards_length";
    source: CardEntry;
} | {
    type: UnaryExpressionType,
    v: NumberEntry;
};
type Expression = UnaryExpression | BinaryExpression;

export type NumberEntry = number | MemoryKey | Expression;
export type NumbersEntry = NumberEntry[] | MemoryKey | {
    type: "at";
    source: NumbersEntry;
    index: NumberEntry;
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
    },
    Top: {
        type: "top";
        source: CardSelectorEntry;
        max: NumberEntry;
    }
}

export type Selector = SelectorType[keyof SelectorType];
export type CardSelectorEntry = Selector | MemoryKey;
export type CardEntry = MemoryKey;

export type MemoryKey = string;
export type MemoryValue = Card[] | number[] | number;

type SetCardStateEffect<K extends keyof CardState> = {
    type: "set_card_state";
    target: CardEntry;
    key: K;
    value: CardState[K];
};
export type EffectType = {
    Test: {
        type: "test";
        value: string;
    },
    Move: {
        type: "move";
        target: CardEntry;
        to?: PileEntry;
    },
    Shuffle: {
        type: "shuffle";
        pile: PileEntry;
    },
    ChooseCard: {
        type: "choose_card";
        chooser: NumberEntry;
        target: CardEntry;
        max?: NumberEntry;
        saveTo: MemoryEntry;
    },
    CreateCard: {
        type: "create_card";
        id: string;
        pile: PileEntry;
        saveTo: MemoryEntry;
    },
    GetCardState: {
        type: "get_card_state";
        source: CardEntry;
        key: keyof CardState;
        saveTo: MemoryEntry;
    },
    SetCardAttackDamage: SetCardStateEffect<"attackDamage">;
    SetCardAttackPower: SetCardStateEffect<"attackPower">;
    SetCardIsFront: SetCardStateEffect<"isFront">;
    SaveCard: {
        type: "save_card";
        value: CardSelectorEntry;
        key: MemoryEntry;
    },
    SaveNumbers: {
        type: "save_numbers";
        value: NumbersEntry;
        key: MemoryEntry;
    },
    SaveNumber: {
        type: "save_num";
        value: NumberEntry;
        key: MemoryEntry;
    },
    Timeout: {
        type: "timeout";
        duration: NumberEntry;
    },
    Call: {
        type: "call";
        stream: StreamEntry;
        params: MemoryKey[];
        saveTo?: MemoryEntry;
    }
}

export type Effect = EffectType[keyof EffectType]
export type ControlType = {
    Jump: {
        type: "jump";
        stream: StreamEntry;
    },
    Return: {
        type: "return";
        return?: MemoryKey;
    },
    Loop: {
        type: "loop";
    },
    EndLoop: {
        type: "end_loop";
    },
    Break: {
        type: "break";
        if?: NumberEntry;
    },
    If: {
        type: "if";
        condition: NumberEntry;
    },
    EndIf: {
        type: "end_if";
    },
    Else: {
        type: "else";
    },
    ElseIf: {
        type: "else_if";
        condition: NumberEntry;
    }
}
export const EFFECT_TYPES: EffectType[keyof EffectType]["type"][] = [
    "move",
    "shuffle",
    "choose_card",
    "create_card",
    "get_card_state",
    "set_card_state",
    "save_card",
    "save_numbers",
    "save_num",
    "test",
    "timeout",
    "call"
];
export type Control = ControlType[keyof ControlType];
export const CONTROL_TYPES: ControlType[keyof ControlType]["type"][] = [
    "jump",
    "return",
    "loop",
    "end_loop",
    "break",
    "if",
    "end_if",
    "else",
    "else_if"
];
export type Inst = Effect | Control;

export function isEffect(inst: Inst): inst is Effect {
    for(const type of EFFECT_TYPES) {
        if(type === inst.type) return true;
    }
    return false;
}
export function isControl(inst: Inst): inst is Control {
    for(const type of CONTROL_TYPES) {
        if(type === inst.type) return true;
    }
    return false;
}

export interface InstStream {
    paramAliases?: MemoryKey[];
    body: Inst[];
}