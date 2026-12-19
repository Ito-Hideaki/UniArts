import { getIndex } from "./function-index";
import type { Context } from "./type";

function result(result: string, color: string) {
    const resultElm = document.getElementById("result");
    if (resultElm) {
        resultElm.innerHTML = `<span style="color: ${color}">${result}</span>`;
    }
}

function output(canvas: HTMLElement) {
    const outputBox = document.getElementById("output-box");
    if (outputBox) {
        outputBox.insertBefore(
            document.createElement("br"),
            outputBox.firstChild,
        );
        outputBox.insertBefore(canvas, outputBox.firstChild);
    }
}

async function draw(
    ctx: CanvasRenderingContext2D,
    key: string,
    context: Context,
) {
    const data = context.index[key];
    await data.generate(ctx, key, context);
}

async function runImageFunction(context: Context, key: string) {
    const data = context.index[key];
    const canvas = document.createElement("canvas");
    canvas.width = data.width;
    canvas.height = data.height;
    output(canvas);
    draw(canvas.getContext("2d")!, key, context);
}

async function onFuncInput(context: Context, value: string) {
    result("Generating...", "black");
    try {
        if (context.index.hasOwnProperty(value)) {
            await runImageFunction(context, value);
            result("successfully generated", "black");
        } else {
            throw new Error("error: undefined function name");
        }
    } catch (e) {
        if (e instanceof Error) {
            result(e.message, "red");
        }
    }
}

addEventListener("DOMContentLoaded", async () => {
    const index = await getIndex();
    const context: Context = {
        index,
        draw,
    };

    const funcInput = document.getElementById("func-input") as HTMLInputElement;
    if (!funcInput) throw "element not enough";
    funcInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            onFuncInput(context, funcInput.value);
        }
    });

    const keyFromQuery = new URL(window.location.href).searchParams.get("key");
    if (keyFromQuery) {
        onFuncInput(context, keyFromQuery);
    }
});
