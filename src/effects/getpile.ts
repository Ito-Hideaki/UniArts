import type { PileEntry } from "#inst/inst";
import { FullMemory, getNumber } from "#inst/instdecoder";
import type { Run } from "#run";

export function getPile(run: Run, memory: FullMemory, entry: PileEntry) {
    return run.piles[getNumber(entry.player, memory)][entry.key];
}
