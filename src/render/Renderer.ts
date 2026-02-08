import { Application, Container, Graphics } from 'pixi.js';
import { GridSystem } from '../systems/GridSystem';
import { Bubble } from '../entities/Bubble';

export class Renderer {
    private app: Application;
    private gridSystem: GridSystem;
    private gameContainer: Container;
    private gridContainer: Container;
    private projectileContainer: Container;
    private background: Graphics;
    private aimingLine: Graphics;

    constructor(app: Application, gridSystem: GridSystem) {
        this.app = app;
        this.gridSystem = gridSystem;

        this.gameContainer = new Container();
        this.gridContainer = new Container();
        this.projectileContainer = new Container();
        this.background = new Graphics();
        this.aimingLine = new Graphics();

        this.app.stage.addChild(this.background);
        this.app.stage.addChild(this.gameContainer);

        // Center the game container
        const gameWidth = this.gridSystem.width;
        this.gameContainer.x = (this.app.screen.width - gameWidth) / 2;
        this.gameContainer.y = 0;

        // Clip mask for game area
        const mask = new Graphics();
        mask.rect(0, 0, gameWidth, this.app.screen.height);
        mask.fill(0xff0000);
        this.gameContainer.mask = mask;
        this.gameContainer.addChild(mask);

        this.gameContainer.addChild(this.gridContainer);
        this.gameContainer.addChild(this.aimingLine); // Draw line behind projectiles? or on top?
        this.gameContainer.addChild(this.projectileContainer);
    }

    public init() {
        // Draw nice background
        const width = this.app.screen.width;
        const height = this.app.screen.height;

        this.background.rect(0, 0, width, height);
        this.background.fill({ color: 0x1a252f }); // Dark slate

        // Game area background
        const gameBg = new Graphics();
        gameBg.rect(0, 0, this.gridSystem.width, height);
        gameBg.fill({ color: 0x2c3e50, alpha: 0.5 });
        this.gameContainer.addChildAt(gameBg, 0);
    }

    public drawAimingLine(startX: number, startY: number, angle: number) {
        this.aimingLine.clear();
        this.aimingLine.moveTo(startX, startY);
        const length = 1000;
        this.aimingLine.lineTo(startX + Math.cos(angle) * length, startY + Math.sin(angle) * length);
        this.aimingLine.stroke({ width: 2, color: 0xffffff, alpha: 0.5 });
    }

    public addBubbleSprite(bubble: Bubble) {
        if (!bubble.sprite.parent) {
            // Check if projectile or grid? 
            // For now, simple logic: all bubbles go to gridContainer, 
            // except active projectile could go to projectileContainer if we managed it there.
            // But Game logic puts everything in one pool.
            // Let's use `bubble.active` implicitly? 
            // Actually, we can just add to gridContainer for now.
            this.gridContainer.addChild(bubble.sprite);
        }
    }

    public removeBubbleSprite(bubble: Bubble) {
        if (bubble.sprite.parent) {
            bubble.sprite.parent.removeChild(bubble.sprite);
        }
    }

    public render() {
        this.app.render();
    }
}
