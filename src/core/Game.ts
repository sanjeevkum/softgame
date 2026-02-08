import { Application } from 'pixi.js';
import { GameLoop } from './GameLoop';
import { ObjectPool } from './ObjectPool';
import { GridSystem } from '../systems/GridSystem';
import { InputManager } from '../systems/InputManager';
import { ProjectileSystem } from '../systems/ProjectileSystem';
import { MatchSystem } from '../systems/MatchSystem';
import { Renderer } from '../render/Renderer';
import { Bubble, BubbleColor } from '../entities/Bubble';
import { TextureFactory } from '../utils/TextureFactory';

export class Game {
    private app: Application;
    private gameLoop: GameLoop;
    private objectPool: ObjectPool<Bubble>;

    // Systems
    private gridSystem: GridSystem;
    // private inputManager: InputManager; // kept alive by event listeners
    private projectileSystem: ProjectileSystem;
    private matchSystem: MatchSystem;
    private renderer: Renderer;

    // Config
    private readonly ROWS = 10;
    private readonly COLS = 10; // Or 8 depending on packing
    private readonly BUBBLE_RADIUS = 20;

    constructor(app: Application) {
        this.app = app;

        // 0. Generate Textures
        Object.values(BubbleColor).forEach(color => {
            if (typeof color === 'number') {
                TextureFactory.generateBubbleTexture(this.app, this.BUBBLE_RADIUS, color);
            }
        });

        // 1. Initialize Object Pool
        this.objectPool = new ObjectPool<Bubble>(
            () => new Bubble(this.BUBBLE_RADIUS),
            (b) => b.reset(),
            200
        );

        // 2. Initialize Grid
        // Calculate responsive width/height? For now fixed width based on cols
        // Width = COLS * 2 * R + (padding)
        const gridWidth = this.COLS * 2 * this.BUBBLE_RADIUS + this.BUBBLE_RADIUS;
        this.gridSystem = new GridSystem(this.ROWS, this.COLS, this.BUBBLE_RADIUS, gridWidth);

        // 3. Initialize Renderer
        this.renderer = new Renderer(this.app, this.gridSystem);
        this.renderer.init();

        // 4. Initialize Logic Systems
        this.matchSystem = new MatchSystem(this.gridSystem);
        this.projectileSystem = new ProjectileSystem(
            this.gridSystem,
            this.handleSnap.bind(this)
        );

        // 5. Initialize Input
        // Shooter position is bottom center relative to GameContainer
        const shooterLocalX = gridWidth / 2;
        const shooterLocalY = this.app.screen.height - 100;

        // Calculate Global Shooter Position for Input
        // Note: gameContainer.x is calculated in Renderer.
        const gameX = (this.app.screen.width - gridWidth) / 2;
        const shooterGlobalX = gameX + shooterLocalX;
        const shooterGlobalY = shooterLocalY; // y is 0

        new InputManager(
            this.app.stage,
            { x: shooterGlobalX, y: shooterGlobalY },
            this.handleShoot.bind(this),
            this.handleAim.bind(this)
        );

        // 6. Game Loop
        this.gameLoop = new GameLoop(this.update.bind(this), this.render.bind(this));

        // Initial setup
        this.spawnNextProjectile();

        // Create some initial rows
        this.populateInitialGrid();
    }

    private handleAim(angle: number) {
        // Draw aiming line
        // Start is local shooter position
        const startX = this.gridSystem.width / 2;
        const startY = this.app.screen.height - 100;
        this.renderer.drawAimingLine(startX, startY, angle);
    }

    public start(): void {
        this.gameLoop.start();
        console.log('Game started');
    }

    private update(delta: number): void {
        this.projectileSystem.update(delta);
    }

    private render(): void {
        this.renderer.render();
    }

    private handleShoot(angle: number) {
        if (!this.projectileSystem.isBusy) {
            // We need to pass the projectile bubble. 
            // We likely store "nextBubble" in Game class
            if (this.currentProjectile) {
                const startX = this.gridSystem.width / 2;
                const startY = this.app.screen.height - 100;
                this.projectileSystem.fire(this.currentProjectile, angle, startX, startY);
                this.currentProjectile = null; // Fired
            }
        }
    }

    private currentProjectile: Bubble | null = null;

    private setBubbleColor(bubble: Bubble, color: BubbleColor) {
        bubble.setColor(color);
        const texture = TextureFactory.getCached(color);
        if (texture) {
            bubble.setTexture(texture);
        }
    }

    private spawnNextProjectile() {
        if (this.currentProjectile) return;

        const bubble = this.objectPool.get();
        bubble.active = true;
        this.setBubbleColor(bubble, this.getRandomColor());

        const startX = this.gridSystem.width / 2;
        const startY = this.app.screen.height - 100;
        bubble.setPosition(startX, startY);
        bubble.sprite.visible = true;

        this.renderer.addBubbleSprite(bubble);
        this.currentProjectile = bubble;
    }

    private handleSnap(row: number, col: number) {
        // Bubble has landed. 
        // 1. Check Matches
        const matches = this.matchSystem.findMatches(row, col);
        if (matches.length >= 3) {
            console.log('Match found!', matches.length);
            // Remove matches
            for (const m of matches) {
                const b = this.gridSystem.removeBubble(m.row, m.col);
                if (b) {
                    this.renderer.removeBubbleSprite(b);
                    this.objectPool.return(b);
                }
            }
            // Check floating
            const floating = this.matchSystem.findFloatingClusters();
            for (const f of floating) {
                const b = this.gridSystem.removeBubble(f.row, f.col);
                if (b) {
                    // Animate fall?
                    this.renderer.removeBubbleSprite(b);
                    this.objectPool.return(b);
                }
            }
        }

        // 2. Spawn next
        this.spawnNextProjectile();
    }

    private populateInitialGrid() {
        for (let r = 0; r < 5; r++) {
            for (let c = 0; c < this.COLS; c++) {
                // Skip some for pattern?
                if (Math.random() > 0.1) {
                    const b = this.objectPool.get();
                    this.setBubbleColor(b, this.getRandomColor());
                    b.active = true;
                    b.sprite.visible = true;
                    this.gridSystem.setBubble(r, c, b);
                    this.renderer.addBubbleSprite(b);
                }
            }
        }
    }

    private getRandomColor(): BubbleColor {
        const colors = [
            BubbleColor.RED, BubbleColor.GREEN, BubbleColor.BLUE,
            BubbleColor.YELLOW, BubbleColor.PURPLE, BubbleColor.ORANGE
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }
}
