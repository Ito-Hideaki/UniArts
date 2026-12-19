import type { EffectType } from "#inst/inst";
import type { RunningInstStream } from "#inst/instexecutor";
import type { Run } from "#run";
import { RunningEffect } from "./effect";
import { getPile } from "./getpile";
import Phaser from "phaser";

export class RunningShuffleEffect extends RunningEffect {
    pile;
    constructor(
        effect: EffectType["Shuffle"],
        run: Run,
        context: RunningInstStream,
    ) {
        super();
        this.pile = getPile(run, context.fullMemory, effect.pile);
        Phaser.Utils.Array.Shuffle(this.pile.cards);
    }

    progress() {
        return false;
    }
}
