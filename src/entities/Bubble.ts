import { Sprite, Texture } from 'pixi.js';

export enum BubbleColor {
    RED = 0xff0000,
    GREEN = 0x00ff00,
    BLUE = 0x0000ff,
    YELLOW = 0xffff00,
    PURPLE = 0x800080,
    ORANGE = 0xffa500,
}

export class Bubble {
    public sprite: Sprite;
    public row: number = -1;
    public col: number = -1;
    public color: BubbleColor = BubbleColor.RED;
    public active: boolean = false;
    public radius: number = 0;

    constructor(radius: number) {
        this.radius = radius;
        this.sprite = new Sprite();
        this.sprite.anchor.set(0.5);
        this.sprite.width = radius * 2;
        this.sprite.height = radius * 2;
    }

    public reset(): void {
        this.row = -1;
        this.col = -1;
        this.active = false;
        this.sprite.visible = false;
        this.sprite.alpha = 1;
    }

    public setTexture(texture: Texture) {
        this.sprite.texture = texture;
    }

    public setColor(color: BubbleColor) {
        this.color = color;
        // Texture update should happen externally or via a lookup if we want specific textures per color
        // For now, we will rely on Game/Renderer to call setTexture when color changes
        // OR we map color to texture here if we had access to the registry.
        // Let's keep color property but rely on external texture set for the "pretty" version.
        // Fallback tint if texture is white
        this.sprite.tint = 0xffffff; // Reset tint if using colored textures
    }

    public setPosition(x: number, y: number) {
        this.sprite.x = x;
        this.sprite.y = y;
    }
}
