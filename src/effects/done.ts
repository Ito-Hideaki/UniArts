import { RunningEffect } from "./effect";

export class DoneEffect extends RunningEffect {
    constructor() {
        super();
    }

    progress() {
        return false;
    }
}
