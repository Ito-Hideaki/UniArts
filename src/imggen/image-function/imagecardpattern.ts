import type { ImageFunctionExport } from "#imggen/type";
import { CARD_TEXTURE_DATA, imagecardKeys } from "#imggen/data/cardtexture";
import { loadImage } from "#imggen/util";

const w = CARD_TEXTURE_DATA.cardWidth;
const h = CARD_TEXTURE_DATA.cardHeight;
export const IMAGECARD_KEYS = ["back", "sword", "shuriken"];

async function generate(ctx: CanvasRenderingContext2D, key: string) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);

    ctx.drawImage(await loadImage(w, h, `assets/${key}.png`), 0, 0, w, h);
}

export function getPatternKeyFromFrameKey(textureKey: string) {
    return `cardpattern_${textureKey}`;
}
const prefixLength = "cardpattern_".length;
export function getFrameKeyFromPatternKey(patternKey: string) {
    return patternKey.slice(prefixLength);
}

export default {
    width: w,
    height: h,
    generate,
    getKeys: () => imagecardKeys.map(getPatternKeyFromFrameKey),
} satisfies ImageFunctionExport;
