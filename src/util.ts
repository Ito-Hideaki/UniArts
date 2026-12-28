/** Resolve relative path to URL using env provided by vite */
export function vPath(path: string) {
    if (path.at(0) === "/") path = path.slice(1);
    return import.meta.env.BASE_URL + path;
}

export function storagePath(path: string) {
    if (path.at(0) === "/") path = path.slice(1);
    return `https://pub-6fca0b5f19e84d1cb5a4fc1ef8e49f09.r2.dev/${path}`;
}

export class ExhaustiveError extends Error {
    constructor(value: never, message = `Unsupported type: ${value}`) {
        super(message);
    }
}
