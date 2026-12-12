import type { ImageFunctionExport } from "#imggen/type";
import { GAME_DATA } from "#imggen/data/game";

const w = 400;
const h = GAME_DATA.height;

async function generate(ctx: CanvasRenderingContext2D, _: string) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();

    ctx.fillStyle = "#063a65";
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
    ctx.moveTo(w - 2, 0);
    ctx.lineTo(w - 2, h);
    ctx.strokeStyle = "#a9c7dc88";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.restore();
}

export default {
    width: w,
    height: h,
    generate,
    getKeys: () => ["info_side_panel_bg"],
} satisfies ImageFunctionExport;