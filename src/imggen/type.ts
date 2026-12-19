export type ImageFunctionIndex = Record<string, ImageFunctionExport>;

export interface Context {
    index: ImageFunctionIndex;
    draw: DrawFunction;
}

export type DrawFunction = (
    ctx: CanvasRenderingContext2D,
    key: string,
    context: Context,
) => Promise<void>;

export interface ImageFunctionExport {
    width: number;
    height: number;
    generate: DrawFunction;
    getKeys: () => string[];
}
