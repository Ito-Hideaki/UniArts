import type { ImageFunctionExport } from "#imggen/type";
import { variationOrder, w, h } from "#texture/buttontexture";

interface ButtonVariation {
    color: string;
    backgroundColor: string;
    text: string;
}

function generateButton(ctx: CanvasRenderingContext2D, data: ButtonVariation) {
    ctx.save();

    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 20);
    ctx.clip();

    ctx.fillStyle = data.backgroundColor;
    ctx.fillRect(0, 0, w, h);

    const horizontal = ctx.createLinearGradient(0, 0, w, 0);
    horizontal.addColorStop(0, "#00000044");
    horizontal.addColorStop(0.1, "#00000000");
    horizontal.addColorStop(0.9, "#00000000");
    horizontal.addColorStop(1, "#00000044");
    ctx.fillStyle = horizontal;
    ctx.globalCompositeOperation = "multiply";
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = data.color;
    ctx.font = "bold 60px 'UD デジタル 教科書体 N'";
    ctx.textAlign = "center";
    ctx.fillText(data.text, w / 2, h / 2 + 20);

    ctx.restore();
}

const variationData: { [k: string]: ButtonVariation } = {
    submit: {
        text: "選択",
        color: "#ffffff",
        backgroundColor: "#0049e7",
    },
    finish: {
        text: "終了",
        color: "#ffffff",
        backgroundColor: "#ab0000",
    },
};

export function generateWithVariation(
    ctx: CanvasRenderingContext2D,
    variation: string,
) {
    generateButton(ctx, variationData[variation]);
}

async function generate(ctx: CanvasRenderingContext2D, key: string) {
    const variation = key.split("_")[1];
    generateButton(ctx, variationData[variation]);
}

export default {
    width: w,
    height: h,
    generate,
    getKeys: () => variationOrder.map((key) => `button_${key}`),
} satisfies ImageFunctionExport;
