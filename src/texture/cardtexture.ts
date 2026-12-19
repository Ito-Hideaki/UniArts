import Phaser from "phaser";
import { CARD_TEXTURE_DATA } from "#imggen/data/cardtexture";
import { getCardXY } from "#imggen/image-function/cardsheet";

export function addCardTextureFrames(texture: Phaser.Textures.Texture) {
    CARD_TEXTURE_DATA.keys.forEach((key, i) => {
        const { x, y } = getCardXY(i);
        texture.add(
            key,
            0,
            x,
            y,
            CARD_TEXTURE_DATA.cardWidth,
            CARD_TEXTURE_DATA.cardHeight,
        );
    });
}
