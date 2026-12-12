import { vPath } from "../util";
import type { ImageFunctionExport } from "./type";

const fileNames = [
    "button",
    "card",
    "cardsheet",
    "infosidepanelbg",
];

export type ImageFunctionIndex = Record<string, ImageFunctionExport>;
export async function getIndex() {

    const object: ImageFunctionIndex = {};

    const setFuncForEachKey = async (fileName: string) => {
        const path = vPath(`src/imggen/image-function/${fileName}.ts`);
        const data: ImageFunctionExport = await (await import(path)).default;
        data.getKeys().forEach(key => {
            object[key] = data;
        });
    };

    await Promise.all(fileNames.map(fileName => setFuncForEachKey(fileName)));

    return object;
}