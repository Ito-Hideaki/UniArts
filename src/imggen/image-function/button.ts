import type { ImageFunctionExport } from "#imggen/type";

const w = 200;
const h = 100;

async function generate(ctx: CanvasRenderingContext2D, _: string) {

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#739abb");
    bg.addColorStop(0.05, "#6a92b6");
    bg.addColorStop(0.2, "#1d4f77");
    bg.addColorStop(1, "#063a65");
    ctx.fillStyle = bg;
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
    ctx.fillStyle = "#fff";
    ctx.font = "bold 60px 'UD デジタル 教科書体 N'";
    ctx.textAlign = "center";
    ctx.fillText("使用", w / 2, h / 2 + 20);

    ctx.globalCompositeOperation = "destination-in";
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 20);
    ctx.fill();
}

export default {
    width: w,
    height: h,
    generate,
    getKeys: () => ["button"],
} satisfies ImageFunctionExport;