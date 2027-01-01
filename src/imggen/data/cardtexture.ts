import { TRUMP_CARD_DATA } from "#gamedata/trump.carddata";
import { getTypedKeys } from "#imggen/util";

const trumpcardKeys = (() => {
    const keys = [];
    for (const key in TRUMP_CARD_DATA) {
        keys.push(`${TRUMP_CARD_DATA[key].info.id}`);
    }
    return keys;
})();

const fundamentalcardKeys = [
    "back",
    "sword",
    "shuriken",
    "bomb",
    "fist",
    "katana",
    "long_sword",
    "shield",
];
const mukimukicardKeys = ["light_kick"];

export const cardsheetKeys = {
    trump: trumpcardKeys,
    fundamental: fundamentalcardKeys,
    mukimuki: mukimukicardKeys,
} as const;
const allCardSheetId = getTypedKeys(cardsheetKeys);
const imageCardSheetId: (keyof typeof cardsheetKeys)[] = [
    "fundamental",
    "mukimuki",
];
export const imagecardKeys = imageCardSheetId
    .map((id) => cardsheetKeys[id])
    .flat();

export const allCardKeys = allCardSheetId.map((id) => cardsheetKeys[id]).flat();

export const CARD_TEXTURE_DATA = {
    cardWidth: 140,
    cardHeight: 200,
    cardsPerRow: 10,
    maxRow: 10,
};
