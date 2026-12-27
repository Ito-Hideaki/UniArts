import { TRUMP_CARD_DATA } from "#gamedata/trump.carddata";

export const trumpcardKeys = (() => {
    const keys = [];
    for (const key in TRUMP_CARD_DATA) {
        keys.push(`${TRUMP_CARD_DATA[key].info.id}`);
    }
    return keys;
})();

export const imagecardKeys = ["back", "sword", "shuriken", "light_kick"];

export const CARD_TEXTURE_DATA = {
    cardWidth: 140,
    cardHeight: 200,
    cardsPerRow: 10,
    keys: [...imagecardKeys, ...trumpcardKeys],
};
