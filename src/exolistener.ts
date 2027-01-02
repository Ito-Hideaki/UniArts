interface SelectCardsJob {
    submitListener: () => void;
    player: number;
    destroyed: boolean;
    showButton: boolean;
}
interface FinishJob {
    listener: () => void;
    player: number;
    destroyed: boolean;
}

/** Explicit Only Listener */
export class ExoObject {
    selectCardsJob: SelectCardsJob | undefined = undefined;
    finishJob: FinishJob | undefined = undefined;
    submitCards() {
        if (this.selectCardsJob) {
            this.selectCardsJob.submitListener();
        }
    }
    finish() {
        if (this.finishJob) {
            this.finishJob.listener();
        }
    }
    update() {
        if (this.selectCardsJob?.destroyed) {
            this.selectCardsJob = undefined;
        }
        if (this.finishJob?.destroyed) {
            this.finishJob = undefined;
        }
    }
}
