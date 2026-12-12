export interface ImageFunctionExport {
    width: number;
    height: number;
    generate: (ctx: CanvasRenderingContext2D, key: string) => void;
    getKeys: () => string[];
}