import type { ImageFunctionExport } from "#imggen/type";
import { CARD_TEXTURE_DATA } from "#imggen/data/cardtexture";
import { loadImage } from "#imggen/util";

const w = CARD_TEXTURE_DATA.cardWidth;
const h = CARD_TEXTURE_DATA.cardHeight;

async function generate(ctx: CanvasRenderingContext2D, key: string) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);

    ctx.drawImage(await loadImage(w, h, `assets/${key}.png`), 0, 0, w, h);

    if(key !== "card_back") {
        ctx.strokeStyle = "#8787878c";
        const edge = 2;
        ctx.lineWidth = edge;
        ctx.strokeRect(edge/2, edge/2, w - edge, h - edge);
    }
}

export function getKeyFromCardKey(key: string) {
    return `card_${key}`;
}

export default {
    width: w,
    height: h,
    generate,
    getKeys: () => CARD_TEXTURE_DATA.keys.map(getKeyFromCardKey),
} satisfies ImageFunctionExport;