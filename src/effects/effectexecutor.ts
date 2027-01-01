import type { Board } from "#abstracts/board";
import type { Card } from "#abstracts/card";
import { executeCallEffect } from "#effects/call";
import { executeChooseCardEffect } from "#effects/choosecard";
import { executeCreateCardEffect } from "#effects/createcard";
import { DoneEffect } from "#effects/done";
import { RunningEffect } from "#effects/effect";
import { executeMoveEffect } from "#effects/move";
import { RunningShuffleEffect } from "#effects/shuffle";
import { executeStopVisualCardEffect } from "#effects/cardvisualeffect";
import { executeTimeoutEffect } from "#effects/timeout";
import { ExhaustiveError } from "#util";
import type { CardSelectorEntry, Effect } from "#inst/inst";
import {
    fetchCards,
    FullMemory,
    getNumArray,
    getNumber,
} from "#inst/instdecoder";
import type { RunningInstStream } from "#inst/instexecutor";
import type { Run } from "#run";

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
        case "or": {
            const arrays = selector.source.map((entry) =>
                getCardsFromSelector(entry, memory, board),
            );
            const set = new Set<Card>(arrays.flat());
            return [...set];
        }
        case "var": {
            const key = FullMemory.getKeyFromEntry(memory, selector.key);
            return fetchCards(key, memory);
        }
        default:
            throw new ExhaustiveError(selector);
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
        try {
            switch (effect.type) {
                case "test":
                    return new DoneEffect();
                case "get_card_state": {
                    const cards = fetchCards(effect.source, fullMemory);
                    const states = cards.map((card) => {
                        const value = card.state[effect.key];
                        const parsed =
                            typeof value === "boolean" ? +value : value;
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
                case "stop_card_visual_effect": {
                    const cards = getCardsFromSelector(
                        effect.target,
                        fullMemory,
                        run.board,
                    );
                    executeStopVisualCardEffect(run, effect, cards);
                    return new DoneEffect();
                }
                case "finish": {
                    const winner = getNumber(effect.winner, fullMemory);
                    run.get.session().finishGame(winner);
                    return new DoneEffect();
                }
                case "show_attack_info": {
                    const player = getNumber(effect.player, fullMemory);
                    run.getUI("attackInfo")[player].job = {
                        damage: getNumber(effect.damage, fullMemory),
                        power: getNumber(effect.power, fullMemory),
                    };
                    return new DoneEffect();
                }
                case "hide_attack_info": {
                    const player = getNumber(effect.player, fullMemory);
                    run.getUI("attackInfo")[player].job = undefined;
                    return new DoneEffect();
                }
                case "show_defense_info": {
                    const player = getNumber(effect.player, fullMemory);
                    run.getUI("defenseInfo")[player].job = {
                        power: getNumber(effect.power, fullMemory),
                        damage: getNumber(effect.damage, fullMemory),
                    };
                    return new DoneEffect();
                }
                case "hide_defense_info": {
                    const player = getNumber(effect.player, fullMemory);
                    run.getUI("defenseInfo")[player].job = undefined;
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
        } catch (e) {
            throw new Error(
                `${String(e)}\nat effect ${JSON.stringify(effect)}`,
            );
        }
    }
}
