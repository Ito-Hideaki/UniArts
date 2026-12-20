import { vPath } from "#util";
import type { ImageFunctionIndex, ImageFunctionExport } from "./type";

const fileNames = [
    "button",
    "buttonsheet",
    "card",
    "cardsheet",
    "trumppattern",
    "imagecardpattern",
    "grid",
];

export async function getIndex() {
    const object: ImageFunctionIndex = {};

    const setFuncForEachKey = async (fileName: string) => {
        const path = vPath(`src/imggen/image-function/${fileName}.ts`);
        const data: ImageFunctionExport = await (await import(path)).default;
        data.getKeys().forEach((key) => {
            object[key] = data;
        });
    };

    await Promise.all(fileNames.map((fileName) => setFuncForEachKey(fileName)));

    console.log(object);
    return object;
}
