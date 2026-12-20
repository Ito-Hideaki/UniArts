import Phaser from "phaser";

export const variationOrder = ["submit", "finish"];
export const w = 200;
export const h = 100;

export function addButtonTexture(scene: Phaser.Scene) {
    const buttonTexture = scene.textures.get("button");
    variationOrder.forEach((variation, i) => {
        buttonTexture.add(`button_${variation}`, 0, 0, h * i, w, h);
    });
}
