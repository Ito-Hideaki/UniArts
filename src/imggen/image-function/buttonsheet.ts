import type { ImageFunctionExport } from "#imggen/type";
import ButtonModule from "./button";
import { variationOrder } from "#texture/buttontexture";

const variations = variationOrder;

async function generate(ctx: CanvasRenderingContext2D, _: string) {
    ButtonModule.getKeys().forEach((key, i) => {
        ctx.translate(0, 0);
        ctx.save();
        ctx.translate(0, ButtonModule.height * i);
        ButtonModule.generate(ctx, key);
        ctx.restore();
    });
}

export default {
    width: ButtonModule.width,
    height: variations.length * ButtonModule.height,
    generate,
    getKeys: () => ["buttonsheet"],
} satisfies ImageFunctionExport;
