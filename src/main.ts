import Phaser from "phaser";
import { GameScene } from "./gamescene";

addEventListener("DOMContentLoaded", () => {
    new Phaser.Game({
        width: 1920,
        height: 1080,
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        parent: "game-box",
        scene: GameScene,
        dom: {
            createContainer: true,
        },
    });
});

const gameOuterBox = document.getElementById("game-outer-box");

function isFullscreen() {
    return document.fullscreenElement === gameOuterBox;
}
document.getElementById("fullscreen-button")?.addEventListener("click", () => {
    if (isFullscreen()) {
        document.exitFullscreen();
    } else {
        gameOuterBox?.requestFullscreen();
    }
});
