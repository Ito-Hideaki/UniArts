import type { CardInfo } from "#abstracts/card";
import type { InstStream } from "#inst/inst";

interface CardData {
    info: CardInfo;
    stream: { [k: string]: InstStream };
}

const suits = [
    { id: "s", name: "スペード" },
    { id: "h", name: "ハート" },
    { id: "d", name: "ダイヤ" },
    { id: "c", name: "クラブ" },
] as const;
export type Suit = (typeof suits)[number]["id"];

const ranks = [
    { id: "A", name: "A" },
    { id: "2", name: "2" },
    { id: "3", name: "3" },
    { id: "4", name: "4" },
    { id: "5", name: "5" },
    { id: "6", name: "6" },
    { id: "7", name: "7" },
    { id: "8", name: "8" },
    { id: "9", name: "9" },
    { id: "10", name: "10" },
    { id: "J", name: "J" },
    { id: "Q", name: "Q" },
    { id: "K", name: "K" },
] as const;

const cardInfos: CardInfo[] = [
    ...suits.flatMap((suit) =>
        ranks.map((rank) => {
            const id = `${suit.id}${rank.id}`;
            return {
                id,
                name: `${suit.name}の${rank.name}`,
                imageFrame: id,
                stream: {},
            };
        }),
    ),
    ...["joker1", "joker2"].map((id) => ({
        id,
        name: "ジョーカー",
        imageFrame: id,
        stream: {},
    })),
];

export const TRUMP_CARD_DATA: { [k: string]: CardData } = Object.fromEntries(
    cardInfos.map((info) => [info.id, { info, stream: {} }] as const),
);
