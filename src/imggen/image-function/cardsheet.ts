import type { Context, ImageFunctionExport } from "#imggen/type";
import { CARD_TEXTURE_DATA, cardsheetKeys } from "#imggen/data/cardtexture";
import { getCardKeyFromFrameKey } from "./card";

export const sheetWidth =
    CARD_TEXTURE_DATA.cardWidth * CARD_TEXTURE_DATA.cardsPerRow;
export const sheetHeight =
    CARD_TEXTURE_DATA.cardHeight * CARD_TEXTURE_DATA.maxRow;

export function getCardXY(i: number) {
    return {
        x: (i % CARD_TEXTURE_DATA.cardsPerRow) * CARD_TEXTURE_DATA.cardWidth,
        y: Math.floor(i / 10) * CARD_TEXTURE_DATA.cardHeight,
    };
}

const SHEET_ID = {
    cardsheet_trump: "trump",
    cardsheet_fundamental: "fundamental",
    cardsheet_mukimuki: "mukimuki",
} as const;

async function generate(
    ctx: CanvasRenderingContext2D,
    key: string,
    context: Context,
) {
    const sheetId: keyof typeof cardsheetKeys =
        SHEET_ID[key as keyof typeof SHEET_ID];
    const keys = cardsheetKeys[sheetId];
    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        const { x, y } = getCardXY(i);
        ctx.save();
        ctx.translate(x, y);
        await context.draw(ctx, getCardKeyFromFrameKey(key), context);
        ctx.restore();
    }
}

export default {
    width: sheetWidth,
    height: sheetHeight,
    generate,
    getKeys: () => Object.keys(SHEET_ID),
} satisfies ImageFunctionExport;
