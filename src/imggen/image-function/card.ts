import type { ImageFunctionExport } from "#imggen/type";
import { CARD_TEXTURE_DATA } from "#imggen/data/cardtexture";
import { vPath } from "#util";

const w = CARD_TEXTURE_DATA.cardWidth;
const h = CARD_TEXTURE_DATA.cardHeight;

async function generate(ctx: CanvasRenderingContext2D, key: string) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);

    const image = document.createElement("img");
    image.src = vPath(`assets/${key}.png`);
    image.width = w;
    image.height = h;
    image.style.height = "10px";
    document.body.appendChild(image);
    await new Promise((res, rej) => {
        image.addEventListener("load", res);
        setTimeout(() => rej(new Error(`error: unable to load image "${key}"`)), 5000);
    });
    ctx.drawImage(image, 0, 0, w, h);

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