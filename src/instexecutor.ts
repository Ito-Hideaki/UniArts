import type { Board } from "#abstracts/board";
import type { Card } from "#abstracts/card";
import { executeCallEffect } from "#effects/call";
import { executeChooseCardEffect } from "#effects/choosecard";
import { executeCreateCardEffect } from "#effects/createcard";
import { RunningEffect } from "#effects/effect";
import { executeMoveEffect } from "#effects/move";
import { RunningShuffleEffect } from "#effects/shuffle";
import { executeTimeoutEffect } from "#effects/timeout";
import { isEffect, type CardSelectorEntry, type Control, type ControlType, type Effect, type InstStream, type MemoryKey, type MemoryValue } from "./inst";
import { fetchCards, getNumArray, getNumber, getStreamKey } from "./instdecoder";
import { type Memory, FullMemory } from "./instdecoder";
import type { Run } from "./run";

export type CallInfo = {
    params: MemoryValue[]
    return: (value?: MemoryValue) => void;
};

function getCardsFromSelector(entry: CardSelectorEntry, memory: FullMemory, board: Board): Card[] {
    if(typeof entry === "string") {
        return fetchCards(entry, memory);
    }
    const selector = entry;
    switch(selector.type) {
        case "pile":
            if(typeof selector.pile !== "string" && selector.pile.player !== undefined) {
                const player = getNumber(selector.pile.player, memory);
                if(player === undefined) {
                    console.error("found no player to choose pile from");
                    return [];
                }
                return board.piles[player][selector.pile.key].cards;
            } else return [];
        case "top":
            const sourceCards = getCardsFromSelector(selector.source, memory, board);
            return sourceCards.slice(-selector.max);
    }
}

export class EffectExecutor {
    scene;
    run: Run;

    constructor(run: Run) {
        this.run = run;
        this.scene = run.scene;
    }

    executeEffect(effect: Effect, context: RunningInstStream): false | RunningEffect {
        const run = this.run;
        const fullMemory: FullMemory = { run: this.run.state, local: context.localMemory };

        try {
            switch(effect.type) {
                case "test":
                    return false;
                case "get_card_state": {
                    const card = fetchCards(effect.source, fullMemory).at(0);
                    if(!card) return false;
                    const value = card.state[effect.key];
                    const parsed = typeof value === "boolean" ? +value : value;
                    FullMemory.set(fullMemory, effect.saveTo, parsed);
                    return false;
                }
                case "set_card_state": {
                    const cards = fetchCards(effect.target, fullMemory);
                    for(const card of cards) {
                        switch(effect.key) {
                            case "attackDamage":
                            case "attackPower":
                                card.state[effect.key] = effect.value;
                                return false;
                            case "isFront":
                                card.state[effect.key] = effect.value;
                        }
                    }
                    return false;
                }
                case "save_card":
                    const cardsToSave = getCardsFromSelector(effect.value, fullMemory, run.board);
                    FullMemory.set(fullMemory, effect.key, cardsToSave);
                    return false;
                case "save_numbers":
                    const numbers = getNumArray(effect.value, fullMemory);
                    FullMemory.set(fullMemory, effect.key, numbers);
                    return false;
                case "save_num":
                    FullMemory.set(fullMemory, effect.key, getNumber(effect.value, fullMemory));
                    return false;
                case "move": {
                    return executeMoveEffect(this.run, effect, context);
                }
                case "shuffle": {
                    return new RunningShuffleEffect(effect, this.run, context);
                }
                case "choose_card":
                    return executeChooseCardEffect(this.run, effect, context, fetchCards(effect.target, fullMemory));
                case "create_card":
                    return executeCreateCardEffect(this.run, effect, context);
                case "timeout":
                    return executeTimeoutEffect(this.run, effect, context);
                case "call":
                    return executeCallEffect(this.run, effect, context);
            }
        } catch(e) {
            console.error(e);
        }
        return false;
    }
}

function findBeginningOfWrap(index: number, type: "if" | "loop", stream: InstStream) {
    let depth = 0;
    for(let i = index - 1; i >= 0; i--) {
        const inst = stream.body[i];
        switch(inst.type) {
            case "loop":
            case "if":
                if(depth === 0) {
                    if(inst.type === type) return i;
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

function findEndOfWrap(index: number, type: "end_if" | "else" | "else_if" | "end_loop", stream: InstStream) {
    let depth = 0;
    for(let i = index + 1; i < stream.body.length; i++) {
        const inst = stream.body[i];
        switch(inst.type) {
            case "loop":
            case "if":
                depth++;
                break;
            case "else":
                if(depth === 0) {
                    if(type === "else") return i;
                }
                break;
            case "else_if":
                if(depth === 0) {
                    if(type === "else_if") return i;
                }
                break;
            case "end_loop":
            case "end_if":
                if(depth === 0) {
                    if(inst.type === type) return i;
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
        if(callInfo) this.getParams(callInfo);
    }

    getParams(callInfo: CallInfo) {
        const aliases = this.stream.paramAliases;
        callInfo.params.forEach((param, i) => {
            this.localMemory.set(`param${i}`, param);
            if(aliases && i < aliases.length) {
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
        if(this.runningIndex >= this.stream.body.length) return;
        const inst = this.stream.body[this.runningIndex];
        if(this.runningEffect || isEffect(inst)) {
            //@ts-ignore
            const stillRunning = this.runningEffect ? this.runningEffect.progress() : this.executeEffect(inst);
            if(stillRunning) {
                return 2;
            } else {
                this.runningEffect = undefined;
                this.runningIndex++;
                return 1;
            }
        } else {
            return this.executeControl(inst);
        }
    }

    /** @return if the effect is still running */
    private executeEffect(next: Effect) {
        const runningEffect = this.run.get.effectExecutor().executeEffect(next, this);
        if(!runningEffect) return false;
        this.runningEffect = runningEffect;
        return this.runningEffect.progress();
    }

    /** @return stream that the manager will run after this control */
    private executeControl(control: Control): RunningInstStream | undefined {
        switch(control.type) {
            case "jump":
                const streamKey = getStreamKey(control.stream, this.fullMemory);
                const stream = this.run.registeredStream.get(streamKey);
                if(stream) {
                    return new RunningInstStream(this.run, stream);
                } else {
                    console.error(`stream ${control.stream} was not found`);
                    return this;
                }
            case "return":
                if(this.callInfo) {
                    const returnValue = control.return ? this.localMemory.get(control.return) : undefined;
                    this.callInfo.return(returnValue);
                }
                return undefined;
            case "loop":
                this.runningIndex++;
                return this;
            case "end_loop":
                const beginningIndex = findBeginningOfWrap(this.runningIndex, "loop", this.stream);
                if(beginningIndex === undefined) throw "unable to find the beginning of the loop";
                this.runningIndex = beginningIndex;
                return this;
            case "break":
                if (control.if !== undefined && !getNumber(control.if, this.fullMemory)) {
                    this.runningIndex++;
                } else {
                    const endIndex = findEndOfWrap(this.runningIndex, "end_loop", this.stream);
                    if(endIndex === undefined) throw "unable to find the end of the loop";
                    this.runningIndex = endIndex + 1;
                }
                return this;
            case "if":
                if(getNumber(control.condition, this.fullMemory)) {
                    this.runningIndex++;
                    return this;
                } else {
                    let stopAtElseIf = false;
                    while(1) {
                        const elseIfIndex = findEndOfWrap(this.runningIndex, "else_if", this.stream);
                        if(elseIfIndex === undefined) break;
                        this.runningIndex = elseIfIndex;
                        const elseIf = (this.stream.body[elseIfIndex]) as ControlType["ElseIf"];
                        if(getNumber(elseIf.condition, this.fullMemory)) {
                            stopAtElseIf = true;
                            break;
                        }
                    }
                    if(stopAtElseIf) {
                        this.runningIndex++;
                        return this;
                    }

                    const elseIndex = findEndOfWrap(this.runningIndex, "else", this.stream);
                    if(elseIndex !== undefined) {
                        this.runningIndex = elseIndex + 1;
                        return this;
                    }

                    const endIndex = findEndOfWrap(this.runningIndex, "end_if", this.stream);
                    if(endIndex === undefined) {
                        throw "unable to find the end of the if";
                    } else {
                        this.runningIndex = endIndex + 1;
                        return this;
                    }
                }
                throw "unreachable";
            case "else":
            case "else_if":
                const endIndex = findEndOfWrap(this.runningIndex, "end_if", this.stream);
                if(endIndex === undefined) {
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
        if(this.running) throw "not finished previous stream yet";
        this.running = new RunningInstStream(this.run, stream);
    }

    /** @return if it's completed or not (running) */
    progress(): boolean {
        while(true) {
            if(!this.running) return true;
            const result = this.running.progress();
            switch(result) {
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
