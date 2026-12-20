import type { ImageFunctionExport } from "#imggen/type";

const width = 1600;
const height = 900;
const lineWidth = 2;
const lineOffset = lineWidth / 2;

function drawGrid(
    ctx: CanvasRenderingContext2D,
    columns: number,
    rows: number,
    offset: number,
    color: string,
) {
    ctx.beginPath();
    for (let column = 0; column <= columns; column++) {
        const x = (width * column) / columns + offset;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
    }
    for (let row = 0; row <= rows; row++) {
        const y = (height * row) / rows + offset;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
}

async function generate(ctx: CanvasRenderingContext2D, key: string) {
    const isGray = key === "grid_gray";
    ctx.fillStyle = isGray ? "#333333" : "#ffffff";
    ctx.fillRect(0, 0, width, height);

    if (isGray) {
        drawGrid(ctx, 16, 9, 0, "#b3b3b3");
    } else {
        drawGrid(ctx, 16, 9, -lineOffset, "#ff0000");
        drawGrid(ctx, 16, 9, lineOffset, "#0000ff");
    }
}

export default {
    width,
    height,
    generate,
    getKeys: () => ["grid_rb", "grid_gray"],
} satisfies ImageFunctionExport;
