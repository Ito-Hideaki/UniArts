import type { Board } from "#abstracts/board";
import type { Card } from "#abstracts/card";
import { executeCallEffect } from "#effects/call";
import { executeChooseCardEffect } from "#effects/choosecard";
import { executeCreateCardEffect } from "#effects/createcard";
import { DoneEffect } from "#effects/done";
import { RunningEffect } from "#effects/effect";
import { executeMoveEffect } from "#effects/move";
import { RunningShuffleEffect } from "#effects/shuffle";
import {
    executeStartAttackingVisualCardEffect,
    executeStartDefendingVisualCardEffect,
    executeStopVisualCardEffect,
} from "#effects/cardvisualeffect";
import { executeTimeoutEffect } from "#effects/timeout";
import { ExhaustiveError } from "#util";
import {
    CategorizeInst,
    type CardSelectorEntry,
    type Control,
    type ControlType,
    type Effect,
    type InstStream,
    type MemoryKey,
    type MemoryValue,
} from "./inst";
import {
    fetchCards,
    getNumArray,
    getNumber,
    getStreamKey,
} from "./instdecoder";
import { type Memory, FullMemory } from "./instdecoder";
import type { Run } from "../run";

export type CallInfo = {
    params: MemoryValue[];
    return: (value?: MemoryValue) => void;
};

function getCardsFromSelector(
    entry: CardSelectorEntry,
    memory: FullMemory,
    board: Board,
): Card[] {
    if (typeof entry === "string") {
        return fetchCards(entry, memory);
    }
    const selector = entry;
    switch (selector.type) {
        case "pile":
            if (
                typeof selector.pile !== "string" &&
                selector.pile.player !== undefined
            ) {
                const player = getNumber(selector.pile.player, memory);
                if (player === undefined) {
                    console.error("found no player to choose pile from");
                    return [];
                }
                return board.piles[player][selector.pile.key].cards;
            } else return [];
        case "top": {
            const sourceCards = getCardsFromSelector(
                selector.source,
                memory,
                board,
            );
            return sourceCards.slice(-selector.max);
        }
        case "filter": {
            const sourceCards = getCardsFromSelector(
                selector.source,
                memory,
                board,
            );
            const evaluator = getNumArray(selector.evaluator, memory);
            return sourceCards.filter((_, i) => evaluator.at(i));
        }
        case "at": {
            const sourceCards = getCardsFromSelector(
                selector.source,
                memory,
                board,
            );
            const index = getNumber(selector.index, memory);
            const at = sourceCards.at(index);
            return at !== undefined ? [at] : [];
        }
    }
}

export class EffectExecutor {
    scene;
    run: Run;

    constructor(run: Run) {
        this.run = run;
        this.scene = run.scene;
    }

    executeEffect(effect: Effect, context: RunningInstStream): RunningEffect {
        const run = this.run;
        const fullMemory: FullMemory = {
            run: this.run.state,
            local: context.localMemory,
        };

        switch (effect.type) {
            case "test":
                return new DoneEffect();
            case "get_card_state": {
                const cards = fetchCards(effect.source, fullMemory);
                const states = cards.map((card) => {
                    const value = card.state[effect.key];
                    const parsed = typeof value === "boolean" ? +value : value;
                    return parsed;
                });
                FullMemory.set(fullMemory, effect.saveTo, states);
                return new DoneEffect();
            }
            case "set_card_state": {
                const cards = fetchCards(effect.target, fullMemory);
                for (const card of cards) {
                    switch (effect.key) {
                        case "isFront":
                            card.state[effect.key] = !!getNumber(
                                effect.value,
                                context.fullMemory,
                            );
                            break;
                    }
                }
                return new DoneEffect();
            }
            case "start_card_visual_effect": {
                const cards = getCardsFromSelector(
                    effect.target,
                    fullMemory,
                    run.board,
                );
                switch (effect.effect) {
                    case "attacking": {
                        const damage = getNumber(effect.damage, fullMemory);
                        const power = getNumber(effect.power, fullMemory);
                        executeStartAttackingVisualCardEffect(
                            run,
                            effect,
                            cards,
                            power,
                            damage,
                        );
                        break;
                    }
                    case "defending":
                        const power = getNumber(effect.power, fullMemory);
                        executeStartDefendingVisualCardEffect(
                            run,
                            effect,
                            cards,
                            power,
                        );
                        break;
                }
                return new DoneEffect();
            }
            case "stop_card_visual_effect": {
                const cards = getCardsFromSelector(
                    effect.target,
                    fullMemory,
                    run.board,
                );
                executeStopVisualCardEffect(run, effect, cards);
                return new DoneEffect();
            }
            case "save_card":
                const cardsToSave = getCardsFromSelector(
                    effect.value,
                    fullMemory,
                    run.board,
                );
                FullMemory.set(fullMemory, effect.key, cardsToSave);
                return new DoneEffect();
            case "save_numbers":
                const numbers = getNumArray(effect.value, fullMemory);
                FullMemory.set(fullMemory, effect.key, numbers);
                return new DoneEffect();
            case "save_num":
                FullMemory.set(
                    fullMemory,
                    effect.key,
                    getNumber(effect.value, fullMemory),
                );
                return new DoneEffect();
            case "move": {
                return executeMoveEffect(this.run, effect, context);
            }
            case "shuffle": {
                return new RunningShuffleEffect(effect, this.run, context);
            }
            case "choose_card":
                return executeChooseCardEffect(
                    this.run,
                    effect,
                    context,
                    fetchCards(effect.target, fullMemory),
                );
            case "create_card":
                return executeCreateCardEffect(this.run, effect, context);
            case "timeout":
                return executeTimeoutEffect(this.run, effect, context);
            case "call":
                return executeCallEffect(this.run, effect, context);
            default:
                throw new ExhaustiveError(effect);
        }
    }
}

function findBeginningOfWrap(
    index: number,
    type: "if" | "loop",
    stream: InstStream,
) {
    let depth = 0;
    for (let i = index - 1; i >= 0; i--) {
        const inst = stream.body[i];
        switch (inst.type) {
            case "loop":
            case "if":
                if (depth === 0) {
                    if (inst.type === type) return i;
                    else return undefined;
                } else {
                    depth--;
                }
                break;
            case "end_if":
            case "end_loop":
                depth++;
                break;
        }
    }
    return undefined;
}

function findEndOfWrap(
    index: number,
    type: "end_if" | "else" | "else_if" | "end_loop",
    stream: InstStream,
) {
    let depth = 0;
    for (let i = index + 1; i < stream.body.length; i++) {
        const inst = stream.body[i];
        switch (inst.type) {
            case "loop":
            case "if":
                depth++;
                break;
            case "else":
                if (depth === 0) {
                    if (type === "else") return i;
                }
                break;
            case "else_if":
                if (depth === 0) {
                    if (type === "else_if") return i;
                }
                break;
            case "end_loop":
            case "end_if":
                if (depth === 0) {
                    if (inst.type === type) return i;
                    else return undefined;
                } else {
                    depth--;
                }
                break;
        }
    }
    return undefined;
}

export class RunningInstStream {
    localMemory: Memory = new Map<MemoryKey, MemoryValue>();
    fullMemory: FullMemory;
    run;
    runningIndex = 0;
    runningEffect: RunningEffect | undefined;
    stream;
    callInfo;

    constructor(run: Run, stream: InstStream, callInfo?: CallInfo) {
        this.stream = stream;
        this.callInfo = callInfo;
        this.run = run;
        this.fullMemory = { local: this.localMemory, run: run.state };
        if (callInfo) this.getParams(callInfo);
    }

    getParams(callInfo: CallInfo) {
        const aliases = this.stream.paramAliases;
        callInfo.params.forEach((param, i) => {
            this.localMemory.set(`param${i}`, param);
            if (aliases && i < aliases.length) {
                this.localMemory.set(aliases[i], param);
            }
        });
    }

    /**
     * RunningInstStream ... completed current stream, next run this
     *
     * 1 ... still able to progress at this moment
     *
     * 2 ... unable to progress anymore at this moment
     *
     * undefined ... completed current stream, no more for now
     */
    progress(): 1 | 2 | RunningInstStream | undefined {
        if (this.runningIndex >= this.stream.body.length) return;
        if (this.runningEffect) {
            const stillRunning = this.runningEffect.progress();
            if (stillRunning) {
                return 2;
            } else {
                this.runningIndex++;
                this.runningEffect = undefined;
                return 1;
            }
        } else {
            return this.executeNewInst();
        }
    }

    private executeNewInst(): 1 | 2 | RunningInstStream | undefined {
        const { category, inst } = CategorizeInst(
            this.stream.body[this.runningIndex],
        );
        if (category === "effect") {
            this.runningEffect = this.run.get
                .effectExecutor()
                .executeEffect(inst, this);
            return 1;
        } else {
            return this.executeControl(inst);
        }
    }

    /** @return stream that the manager will run after this control */
    private executeControl(control: Control): RunningInstStream | undefined {
        switch (control.type) {
            case "jump":
                const streamKey = getStreamKey(control.stream, this.fullMemory);
                const stream = this.run.registeredStream.get(streamKey);
                if (stream) {
                    return new RunningInstStream(this.run, stream);
                } else {
                    console.error(`stream ${control.stream} was not found`);
                    return this;
                }
            case "return":
                if (this.callInfo) {
                    const returnValue: MemoryValue | undefined =
                        typeof control.value === "string"
                            ? FullMemory.get(this.fullMemory, control.value)
                            : control.value;
                    this.callInfo.return(returnValue);
                }
                return undefined;
            case "loop": {
                const nextInst = this.stream.body[this.runningIndex + 1];
                if (nextInst.type === "state_iteration") {
                    const statement = nextInst;
                    const varKey = FullMemory.getKeyFromEntry(
                        this.fullMemory,
                        statement.var,
                    );
                    FullMemory.set(
                        this.fullMemory,
                        varKey,
                        getNumber(statement.initAs, this.fullMemory),
                    );
                }
                this.runningIndex++;
                return this;
            }
            case "state_iteration": {
                const loopIndex = this.runningIndex - 1;
                const loop = this.stream.body[loopIndex];
                if (loop.type !== "loop")
                    throw "statement position is invalid; previous instruction is not loop";
                const endloopIndex = findEndOfWrap(
                    this.runningIndex,
                    "end_loop",
                    this.stream,
                );
                if (!endloopIndex) throw "unable to find the end of the loop";

                const varKey = FullMemory.getKeyFromEntry(
                    this.fullMemory,
                    control.var,
                );
                if (
                    getNumber(varKey, this.fullMemory) >=
                    getNumber(control.until, this.fullMemory)
                ) {
                    this.runningIndex = endloopIndex + 1;
                } else {
                    this.runningIndex++;
                }
                return this;
            }
            case "end_loop":
                const beginningIndex = findBeginningOfWrap(
                    this.runningIndex,
                    "loop",
                    this.stream,
                );
                if (beginningIndex === undefined)
                    throw "unable to find the beginning of the loop";
                const mayStatement = this.stream.body[beginningIndex + 1];
                if (mayStatement.type === "state_iteration") {
                    const statement = mayStatement;
                    const varKey = FullMemory.getKeyFromEntry(
                        this.fullMemory,
                        statement.var,
                    );
                    FullMemory.set(
                        this.fullMemory,
                        varKey,
                        getNumber(varKey, this.fullMemory) + 1,
                    );
                }
                this.runningIndex = beginningIndex + 1;
                return this;
            case "break":
                if (
                    control.if !== undefined &&
                    !getNumber(control.if, this.fullMemory)
                ) {
                    this.runningIndex++;
                } else {
                    const endIndex = findEndOfWrap(
                        this.runningIndex,
                        "end_loop",
                        this.stream,
                    );
                    if (endIndex === undefined)
                        throw "unable to find the end of the loop";
                    this.runningIndex = endIndex + 1;
                }
                return this;
            case "if":
                if (getNumber(control.condition, this.fullMemory)) {
                    this.runningIndex++;
                    return this;
                } else {
                    let stopAtElseIf = false;
                    while (1) {
                        const elseIfIndex = findEndOfWrap(
                            this.runningIndex,
                            "else_if",
                            this.stream,
                        );
                        if (elseIfIndex === undefined) break;
                        this.runningIndex = elseIfIndex;
                        const elseIf = this.stream.body[
                            elseIfIndex
                        ] as ControlType["ElseIf"];
                        if (getNumber(elseIf.condition, this.fullMemory)) {
                            stopAtElseIf = true;
                            break;
                        }
                    }
                    if (stopAtElseIf) {
                        this.runningIndex++;
                        return this;
                    }

                    const elseIndex = findEndOfWrap(
                        this.runningIndex,
                        "else",
                        this.stream,
                    );
                    if (elseIndex !== undefined) {
                        this.runningIndex = elseIndex + 1;
                        return this;
                    }

                    const endIndex = findEndOfWrap(
                        this.runningIndex,
                        "end_if",
                        this.stream,
                    );
                    if (endIndex === undefined) {
                        throw "unable to find the end of the if";
                    } else {
                        this.runningIndex = endIndex + 1;
                        return this;
                    }
                }
                throw "unreachable";
            case "else":
            case "else_if":
                const endIndex = findEndOfWrap(
                    this.runningIndex,
                    "end_if",
                    this.stream,
                );
                if (endIndex === undefined) {
                    throw "unable to find the end of the if";
                } else {
                    this.runningIndex = endIndex + 1;
                }
                return this;
            case "end_if":
                this.runningIndex++;
                return this;
        }
    }
}

export class InstStreamManager {
    running: RunningInstStream | undefined;
    private run;

    constructor(run: Run) {
        this.run = run;
    }

    executeStream(stream: InstStream) {
        if (this.running) throw "not finished previous stream yet";
        this.running = new RunningInstStream(this.run, stream);
    }

    /** @return if it's completed or not (running) */
    progress(): boolean {
        while (true) {
            if (!this.running) return true;
            const result = this.running.progress();
            switch (result) {
                case 1:
                    break;
                case 2:
                    return false;
                default:
                    this.running = result;
            }
        }
    }
}
