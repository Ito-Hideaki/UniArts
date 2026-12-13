import type { ImageFunctionExport } from "#imggen/type";
import { CARD_TEXTURE_DATA } from "#imggen/data/cardtexture";
import { loadImage } from "#imggen/util";
import { TRUMP_CARD_DATA, type Suit } from "#gamedata/trump.carddata";

const w = CARD_TEXTURE_DATA.cardWidth;
const h = CARD_TEXTURE_DATA.cardHeight;
const COLOR = {
    black: "#000000",
    red: "#d70000ff",
};
const suitColor: { [s in Suit]: string } = {
    s: COLOR.black,
    h: COLOR.red,
    c: COLOR.black,
    d: COLOR.red,
};

function drawVerticalText(ctx: CanvasRenderingContext2D, text: string, color: string, startY: number) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.font = "20px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for(let i = 0; i < text.length; i++) {
        ctx.fillText(text[i], (20 + 2)/2, startY + 20 * i + 20/2);
    }
    ctx.restore();
}

async function drawSuitAndRank(ctx: CanvasRenderingContext2D, suit: Suit, rank: string) {
    ctx.drawImage(await loadImage(18, 18, `assets/suit_${suit}.svg`), 2, 2, 18, 18);

    const color = suitColor[suit];
    drawVerticalText(ctx, rank, color, 20 + 2);
}

async function generate(ctx: CanvasRenderingContext2D, key: string) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);

    const id = key.split("_")[1];
    if(id.slice(0, 5) === "joker") {
        const color = id[5] === "1" ? COLOR.black : COLOR.red;
        ctx.save();
        drawVerticalText(ctx, "JOKER", color, 2);
        ctx.translate(w/2, h/2);
        ctx.rotate(Math.PI);
        ctx.translate(-w/2, -h/2);
        drawVerticalText(ctx, "JOKER", color, 2);
        ctx.restore();
    } else {
        const suit = id.slice(0, 1) as Suit;
        const rank = id.slice(1);
        await drawSuitAndRank(ctx, suit, rank);
        ctx.save();
        ctx.translate(w/2, h/2);
        ctx.rotate(Math.PI);
        ctx.translate(-w/2, -h/2);
        await drawSuitAndRank(ctx, suit, rank);
        ctx.restore();
    }
}

export default {
    width: w,
    height: h,
    generate,
    getKeys: () => {
        const keys = [];
        for(const key in TRUMP_CARD_DATA) {
            keys.push(`trumppattern_${TRUMP_CARD_DATA[key].info.id}`);
        }
        return keys;
    },
} satisfies ImageFunctionExport;