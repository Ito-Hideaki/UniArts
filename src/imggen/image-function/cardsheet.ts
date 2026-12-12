import type { ImageFunctionExport } from "../type";
import { CARD_TEXTURE_DATA } from "../../texture/cardtexture";
import cardImageFunctionModule, { getKeyFromCardKey } from "./card";

export const  sheetWidth = CARD_TEXTURE_DATA.cardWidth * CARD_TEXTURE_DATA.cardsPerRow;
export const sheetHeight = CARD_TEXTURE_DATA.cardHeight * Math.ceil(CARD_TEXTURE_DATA.keys.length / CARD_TEXTURE_DATA.cardsPerRow);

export function getCardXY(i: number) {
    return {
        x: (i % CARD_TEXTURE_DATA.cardsPerRow) * CARD_TEXTURE_DATA.cardWidth,
        y: Math.floor(i / 10) * CARD_TEXTURE_DATA.cardHeight
    }
}

async function generate(ctx: CanvasRenderingContext2D, _: string) {
    for (let i = 0; i < CARD_TEXTURE_DATA.keys.length; i++) {
        const key = CARD_TEXTURE_DATA.keys[i];
        const { x, y } = getCardXY(i);
        ctx.save();
        ctx.translate(x, y);
        await cardImageFunctionModule.generate(ctx, getKeyFromCardKey(key));
        ctx.restore();
    };
}

export default {
    width: sheetWidth,
    height: sheetHeight,
    generate,
    getKeys: () => ["cardsheet"],
} satisfies ImageFunctionExport;