import type { Card } from "#abstracts/card";
import type {
    CalculationEntry,
    MemoryEntry,
    MemoryKey,
    MemoryValue,
    NumberEntry,
    NumbersEntry,
    StreamEntry,
    UnknownEntry,
} from "./inst";

export type Memory = Map<MemoryKey, MemoryValue>;
export const Memory = {
    set: function (memory: Memory, key: MemoryKey, value: MemoryValue) {
        const copied = Array.isArray(value) ? value.slice() : value;
        memory.set(key, copied);
    },
    get: function (memory: Memory, key: MemoryKey) {
        const raw = memory.get(key);
        if (Array.isArray(raw)) return raw.slice();
        else return raw;
    },
};
export type FullMemory = {
    local: Memory;
    run: Memory;
};
export const FullMemory = {
    getKeyFromEntry(memory: FullMemory, entry: MemoryEntry): MemoryKey {
        if (typeof entry === "string") return entry;
        switch (entry.type) {
            case "nest":
                const numbers = entry.keys.map((keyEntry) =>
                    getNumber(keyEntry, memory),
                );
                return [entry.head, ...numbers].join(".");
        }
    },
    get: function (memory: FullMemory, keyEntry: MemoryEntry) {
        const key = FullMemory.getKeyFromEntry(memory, keyEntry);
        if (key.slice(0, 2) === "r.") {
            return Memory.get(memory.run, key.slice(2));
        } else {
            return Memory.get(memory.local, key);
        }
    },
    set: function (
        memory: FullMemory,
        keyEntry: MemoryEntry,
        value: MemoryValue,
    ) {
        const key = FullMemory.getKeyFromEntry(memory, keyEntry);
        if (key.slice(0, 2) === "r.") {
            return Memory.set(memory.run, key.slice(2), value);
        } else {
            return Memory.set(memory.local, key, value);
        }
    },
};

export function isMemoryCards(raw: MemoryValue | undefined): Card[] {
    if (!Array.isArray(raw)) throw "value is not array";
    const filtered = raw.filter((value) => typeof value === "object");
    if (filtered.length !== raw.length) throw "value is not object array";
    return filtered;
}

export function isMemoryNumArray(raw: MemoryValue | undefined): number[] {
    if (!Array.isArray(raw)) throw "value is not array";
    const filtered = raw.filter((value) => typeof value === "number");
    if (filtered.length !== raw.length) throw "value is not number array";
    return filtered;
}

export function isMemoryNumber(raw: MemoryValue | undefined): number {
    if (typeof raw !== "number") throw "value is not number";
    return raw;
}

function getCardsFromMemory(key: MemoryKey, memory: FullMemory): Card[] {
    const raw = FullMemory.get(memory, key);
    return isMemoryCards(raw);
}

function getNumbersFromMemory(key: MemoryKey, memory: FullMemory): number[] {
    const raw = FullMemory.get(memory, key);
    return isMemoryNumArray(raw);
}

function getNumberFromMemory(key: MemoryKey, memory: FullMemory): number {
    const raw = FullMemory.get(memory, key);
    return isMemoryNumber(raw);
}

export const fetchCards = getCardsFromMemory;
export const fetchNumber = getNumberFromMemory;
export const fetchNumArray = getNumbersFromMemory;

export function getNumArray(entry: NumbersEntry, memory: FullMemory): number[] {
    if (typeof entry === "string") {
        return fetchNumArray(entry, memory);
    } else if (Array.isArray(entry)) {
        return entry.map((numEntry) => getNumber(numEntry, memory));
    } else {
        switch (entry.type) {
            case "flat":
                const arrays = entry.source.map((entry) =>
                    getNumArray(entry, memory),
                );
                return arrays.flat();
            case "var":
                const key = FullMemory.getKeyFromEntry(memory, entry.key);
                return fetchNumArray(key, memory);
        }
    }
}

function doOperation(entry: CalculationEntry, memory: FullMemory): number {
    switch (entry.type) {
        case "!":
            return getNumber(entry.v, memory) ? 0 : 1;
        case "+":
            return getNumber(entry.v1, memory) + getNumber(entry.v2, memory);
        case "-":
            return getNumber(entry.v1, memory) - getNumber(entry.v2, memory);
        case "==":
            return getNumber(entry.v1, memory) == getNumber(entry.v2, memory)
                ? 1
                : 0;
        case ">":
            return +(getNumber(entry.v1, memory) > getNumber(entry.v2, memory));
        case "max":
            return Math.max(
                getNumber(entry.v1, memory),
                getNumber(entry.v2, memory),
            );
    }
}
export function getNumber(entry: NumberEntry, memory: FullMemory): number {
    if (typeof entry === "string") return fetchNumber(entry, memory);
    if (typeof entry === "number") return entry;
    switch (entry.type) {
        case "cards_length":
            const cards = fetchCards(entry.source, memory);
            return cards.length;
        case "at": {
            const source = getNumArray(entry.source, memory);
            const index = getNumber(entry.index, memory);
            const result = source.at(index);
            if (result === undefined) throw "index is not valid";
            return result;
        }
        case "+":
        case "-":
        case "==":
        case ">":
        case "!":
        case "max":
            return doOperation(entry, memory);
        case "var":
            const key = FullMemory.getKeyFromEntry(memory, entry.key);
            return fetchNumber(key, memory);
    }
}

export function getUnknown(
    entry: UnknownEntry,
    memory: FullMemory,
): MemoryValue | undefined {
    switch (typeof entry) {
        case "number":
        case "object":
            return entry;
        case "string":
            return FullMemory.get(memory, entry);
    }
}

export function getStreamKey(entry: StreamEntry, memory: FullMemory): string {
    if (typeof entry === "object") {
        switch (entry.type) {
            case "card_stream":
                const card = fetchCards(entry.card, memory).at(0);
                if (!card)
                    throw "error: card to refer stream from was not found";
                return `${card.info.id}_${entry.stream}`;
            default:
                return FullMemory.getKeyFromEntry(memory, entry);
        }
    }

    return FullMemory.getKeyFromEntry(memory, entry);
}
