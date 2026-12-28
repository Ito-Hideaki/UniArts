import { vPath } from "#util";

export function loadImage(width: number, height: number, filePath: string) {
    const image = document.createElement("img");
    image.src = vPath(filePath);
    image.width = width;
    image.height = height;
    image.style.height = "10px";
    document.body.appendChild(image);
    return new Promise<typeof image>((res, rej) => {
        image.addEventListener("load", () => {
            document.body.removeChild(image);
            res(image);
        });
        setTimeout(
            () => rej(new Error(`error: unable to load image "${filePath}"`)),
            5000,
        );
    });
}

export function getTypedKeys<T extends object>(
    obj: T,
): Extract<keyof T, string>[] {
    const keys: Extract<keyof T, string>[] = [];
    for (const key in obj) {
        keys.push(key);
    }
    return keys;
}
