import type { Context, ImageFunctionExport } from "#imggen/type";
import { allCardKeys, CARD_TEXTURE_DATA } from "#imggen/data/cardtexture";
import { getPatternKeyFromFrameKey } from "./imagecardpattern";

const w = CARD_TEXTURE_DATA.cardWidth;
const h = CARD_TEXTURE_DATA.cardHeight;

async function generate(
    ctx: CanvasRenderingContext2D,
    key: string,
    context: Context,
) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);

    const textureKey = getFrameKeyFromCardKey(key);
    await context.draw(ctx, getPatternKeyFromFrameKey(textureKey), context);

    if (key !== "card_back") {
        ctx.strokeStyle = "#8787878c";
        const edge = 2;
        ctx.lineWidth = edge;
        ctx.strokeRect(edge / 2, edge / 2, w - edge, h - edge);
    }
}

export function getCardKeyFromFrameKey(key: string) {
    return `card_${key}`;
}
const prefixLength = "card_".length;
function getFrameKeyFromCardKey(key: string) {
    return key.slice(prefixLength);
}

export default {
    width: w,
    height: h,
    generate,
    getKeys: () => allCardKeys.map(getCardKeyFromFrameKey),
} satisfies ImageFunctionExport;
