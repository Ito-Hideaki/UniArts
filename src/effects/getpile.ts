import type { PileEntry } from "../inst";
import { FullMemory, getNumber } from "../instdecoder";
import type { Run } from "../run";

export function getPile(run: Run, memory: FullMemory, entry: PileEntry) {
    return run.piles[getNumber(entry.player, memory)][entry.key];
}