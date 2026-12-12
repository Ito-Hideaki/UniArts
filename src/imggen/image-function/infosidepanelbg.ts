import type { ImageFunctionExport } from "#imggen/type";
import { GAME_DATA } from "#imggen/data/game";

const w = 400;
const h = GAME_DATA.height;
const cornerRadius = 24;

async function generate(ctx: CanvasRenderingContext2D, _: string) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();

    const background = ctx.createLinearGradient(0, 0, 0, h);
    background.addColorStop(0, "#739abb");
    background.addColorStop(0.05, "#6a92b6");
    background.addColorStop(0.2, "#1d4f77");
    background.addColorStop(1, "#063a65");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, w, h);

    const edgeShade = ctx.createLinearGradient(0, 0, w, 0);
    edgeShade.addColorStop(0, "#00000055");
    edgeShade.addColorStop(0.02, "#00000000");
    edgeShade.addColorStop(0.98, "#00000000");
    edgeShade.addColorStop(1, "#00000044");
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = edgeShade;
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = "source-over";
    ctx.beginPath();
    ctx.roundRect(2, 2, w - 4, h - 4, cornerRadius);
    ctx.strokeStyle = "#a9c7dc88";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.globalCompositeOperation = "destination-in";
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, cornerRadius);
    ctx.fill();

    ctx.restore();
}

export default {
    width: w,
    height: h,
    generate,
    getKeys: () => ["info_side_panel_bg"],
} satisfies ImageFunctionExport;