import { FederatedPointerEvent, Container, Rectangle } from 'pixi.js';

export class InputManager {
    private stage: Container;
    private onShoot: (angle: number) => void;
    private onAim: (angle: number) => void;
    private shooterPosition: { x: number, y: number };

    constructor(stage: Container, shooterPosition: { x: number, y: number }, onShoot: (angle: number) => void, onAim: (angle: number) => void) {
        this.stage = stage;
        this.shooterPosition = shooterPosition;
        this.onShoot = onShoot;
        this.onAim = onAim;
        this.init();
    }

    private init() {
        this.stage.eventMode = 'static';
        // Ensure full screen hits
        const bounds = this.stage.getBounds();
        this.stage.hitArea = new Rectangle(bounds.x, bounds.y, bounds.width, bounds.height);

        this.stage.on('pointerdown', this.handlePointerDown.bind(this));
        this.stage.on('pointermove', this.handlePointerMove.bind(this));
    }

    private handlePointerMove(e: FederatedPointerEvent) {
        const angle = this.calculateAngle(e);
        this.onAim(angle);
    }

    private handlePointerDown(e: FederatedPointerEvent) {
        const angle = this.calculateAngle(e);
        this.onShoot(angle);
    }

    private calculateAngle(e: FederatedPointerEvent): number {
        // We need local coordinates relative to the Game Container, NOT the stage, 
        // if the shooter position is local to Game Container.
        // However, InputManager receives `stage`. 
        // If shooterPosition is global, we are fine.
        // If shooterPosition is local to grid, we need to transform event.

        // In Game.ts, we passed `shooterX = gridWidth / 2`. 
        // And now `GameContainer` is offset by x.
        // So `shooterPosition` passed to InputManager is likely relative to `GameContainer`.
        // But `e.global` is global.
        // We need `e.getLocalPosition(this.stage)` ??
        // Or if we attach input to `GameContainer`?

        // Let's rely on Game to correct coordinate space or InputManager to translate.
        // Better: InputManager should be attached to GameContainer!
        // But stage is full screen.

        // Let's assume onAim/onShoot expects global or we convert.
        // Current implementation uses e.global and `this.shooterPosition`.
        // We need to sync spaces.

        // Quick fix: Use `e.global` and assume `shooterPosition` is global.
        // But `shooterPosition` is static in logic.
        // We should convert `shooterPosition` to global OR convert event to local.

        // Let's calculate angle based on the vector.
        // NOTE: this logic assumes shooter is at `this.shooterPosition`.

        const dx = e.global.x - this.shooterPosition.x;
        const dy = e.global.y - this.shooterPosition.y;
        return Math.atan2(dy, dx);
    }

    public updateShooterPosition(globalX: number, globalY: number) {
        this.shooterPosition = { x: globalX, y: globalY };
    }
}
