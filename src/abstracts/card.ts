import type { Board } from "./board";
import type { Pile } from "./pile";

export interface CardInfo {
    id: string;
    name: string;
    description: string;
    imageFrame: string;
}

export type CardState = {
    isFront: boolean;
};

export type CardGetter = {
    defendable: number;
    defensePower: number;
};

export type Card = {
    info: CardInfo;
    board: Board;
    pile?: Pile;
    state: CardState;
};
