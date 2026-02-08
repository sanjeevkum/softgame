import { Application, Graphics, Texture } from 'pixi.js';

export class TextureFactory {
    private static cache: Map<number, Texture> = new Map();

    public static generateBubbleTexture(app: Application, radius: number, color: number): Texture {
        const key = color;
        if (this.cache.has(key)) {
            return this.cache.get(key)!;
        }

        const g = new Graphics();
        // Base circle
        g.circle(0, 0, radius);
        g.fill(color);

        // Highlight (shine)
        g.circle(-radius * 0.3, -radius * 0.3, radius * 0.2);
        g.fill(0xffffff);
        g.alpha = 1;

        // Shadow/Gradient effect is harder with basic Graphics API without filters, 
        // but let's add a darker stroke for definition
        g.stroke({ width: 2, color: 0x000000, alpha: 0.2 });

        const texture = app.renderer.generateTexture(g);
        this.cache.set(key, texture);
        return texture;
    }

    public static getCached(color: number): Texture | undefined {
        return this.cache.get(color);
    }
}
