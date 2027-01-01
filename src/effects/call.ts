import { RunningEffect } from "./effect";
import { Run } from "#run";
import type { EffectType, InstStream, MemoryValue } from "#inst/inst";
import { RunningInstStream, type CallInfo } from "#inst/instexecutor";
import {
    FullMemory,
    getNumber,
    getStreamKey,
    getUnknown,
    Memory,
} from "#inst/instdecoder";
import { DoneEffect } from "./done";

class RunningCallEffect extends RunningEffect {
    subRunning: RunningInstStream;
    parentMemory;
    private returnFunction;
    private run;

    constructor(
        effect: EffectType["Call"],
        stream: InstStream,
        context: RunningInstStream,
        run: Run,
    ) {
        super();
        this.parentMemory = context.localMemory;
        this.run = run;
        const saveTo = effect.saveTo
            ? FullMemory.getKeyFromEntry(context.fullMemory, effect.saveTo)
            : undefined;
        this.returnFunction = (value?: MemoryValue) => {
            if (saveTo) {
                if (value !== undefined)
                    Memory.set(this.parentMemory, saveTo, value);
            }
        };
        const callInfo: CallInfo = {
            params: effect.params.map((entry) => {
                const value = getUnknown(entry, context.fullMemory);
                if (value === undefined)
                    throw `there was no param value at ${entry}`;
                return value;
            }),
            return: this.returnFunction,
            interrupt: () => {
                context.interrupt();
                if (context.callInfo) {
                    context.callInfo.interrupt();
                }
            },
        };
        if (effect.callingPlayer !== undefined) {
            callInfo.callingPlayer = getNumber(
                effect.callingPlayer,
                context.fullMemory,
            );
        } else {
            const fetched = FullMemory.get(context.fullMemory, "c.player");
            if (typeof fetched === "number") {
                callInfo.callingPlayer = fetched;
            }
        }
        this.subRunning = new RunningInstStream(this.run, stream, callInfo);
    }

    progress(): boolean {
        while (true) {
            const result = this.subRunning.progress();
            switch (result) {
                case 1:
                    break;
                case 2:
                    return true;
                case undefined:
                    return false;
                default:
                    this.subRunning = result;
                    break;
            }
        }
    }
}

export function executeCallEffect(
    run: Run,
    effect: EffectType["Call"],
    context: RunningInstStream,
): RunningEffect {
    const streamKey = getStreamKey(effect.stream, context.fullMemory);
    const stream = run.registeredStream.get(streamKey);

    if (effect.saveTo) {
        const key = FullMemory.getKeyFromEntry(
            context.fullMemory,
            effect.saveTo,
        );
        const defaultValue =
            effect.defaultValue !== undefined
                ? getUnknown(effect.defaultValue, context.fullMemory)
                : undefined;
        if (defaultValue !== undefined) {
            FullMemory.set(context.fullMemory, key, defaultValue);
        } else {
            context.localMemory.delete(key);
        }
    }
    if (stream) {
        return new RunningCallEffect(effect, stream, context, run);
    } else {
        console.error(`stream ${streamKey} was not found`);
        return new DoneEffect();
    }
}
