import Phaser from "phaser";
import { CARD_TEXTURE_DATA, cardsheetKeys } from "#imggen/data/cardtexture";
import { getCardXY } from "#imggen/image-function/cardsheet";
import { storagePath } from "#util";

export function loadAndCreateCardTexture(scene: Phaser.Scene) {
    const cardsheetIdList: (keyof typeof cardsheetKeys)[] = [
        "fundamental",
        "trump",
        "mukimuki",
    ];
    const cardsheetImageKeys = cardsheetIdList.map((id) => `card_${id}`);
    cardsheetImageKeys.forEach((key) => {
        scene.load.image(key, storagePath(`image/${key}.png`));
    });
    scene.load.once("complete", () => {
        const sourceTextures = cardsheetImageKeys.map((key) => {
            return scene.textures.get(key).getSourceImage();
        });
        const cardTexture = scene.textures.create("card", sourceTextures)!;
        cardsheetIdList.forEach((id, i) => {
            addCardTextureFrames(cardTexture, i, cardsheetKeys[id]);
        });
    });
}

export function addCardTextureFrames(
    texture: Phaser.Textures.Texture,
    sourceIndex: number,
    frameKeys: string[],
) {
    frameKeys.forEach((key, i) => {
        const { x, y } = getCardXY(i);
        texture.add(
            key,
            sourceIndex,
            x,
            y,
            CARD_TEXTURE_DATA.cardWidth,
            CARD_TEXTURE_DATA.cardHeight,
        );
    });
}
