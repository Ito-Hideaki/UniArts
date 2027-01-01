import { RunningEffect } from "#effects/effect";
import {
    CategorizeInst,
    type Control,
    type ControlType,
    type InstStream,
    type MemoryKey,
    type MemoryValue,
} from "./inst";
import { getNumber, getStreamKey } from "./instdecoder";
import { FullMemory, Memory } from "./instdecoder";
import type { Run } from "#run";

export type CallInfo = {
    params: MemoryValue[];
    return: (value?: MemoryValue) => void;
    interrupt: () => void;
    callingPlayer?: number;
};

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
        if (callInfo) {
            this.getParams(callInfo);
        }

        this.setCVariables();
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

    setCVariables() {
        const callingPlayer = this.callInfo
            ? this.callInfo.callingPlayer
            : this.callInfo;
        if (callingPlayer !== undefined) {
            Memory.set(this.localMemory, "c.player", callingPlayer);
        }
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

    interrupt() {
        this.runningIndex = this.stream.body.length;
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
        try {
            switch (control.type) {
                case "interrupt":
                    this.interrupt();
                    this.callInfo?.interrupt();
                    return;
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
                    if (!endloopIndex)
                        throw "unable to find the end of the loop";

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
        } catch (e) {
            throw new Error(
                `${String(e)}\nat control ${JSON.stringify(control)}`,
            );
        }
    }
}

export class InstStreamManager {
    running: RunningInstStream | undefined;
    queue: InstStream[] = [];
    private run;

    constructor(run: Run) {
        this.run = run;
    }

    executeStream(stream: InstStream) {
        if (this.running) {
            this.queue.push(stream);
        } else {
            this.running = new RunningInstStream(this.run, stream);
        }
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
                case undefined:
                    const next = this.queue.shift();
                    if (next) {
                        this.running = new RunningInstStream(this.run, next);
                    } else {
                        this.running = undefined;
                    }
                    break;
                default:
                    this.running = result;
            }
        }
    }
}
