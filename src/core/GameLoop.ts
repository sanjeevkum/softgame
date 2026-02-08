export class GameLoop {
    private lastTime: number = 0;
    private accumulator: number = 0;
    private readonly timestep: number = 1000 / 60; // 60 FPS fixed timestep
    private loopId: number | null = null;

    private update: (delta: number) => void;
    private render: () => void;

    constructor(update: (delta: number) => void, render: () => void) {
        this.update = update;
        this.render = render;
    }

    public start(): void {
        if (this.loopId !== null) return;
        this.lastTime = performance.now();
        this.loopId = requestAnimationFrame(this.loop);
    }

    public stop(): void {
        if (this.loopId !== null) {
            cancelAnimationFrame(this.loopId);
            this.loopId = null;
        }
    }

    private loop = (time: number): void => {
        const deltaTime = time - this.lastTime;
        this.lastTime = time;

        this.accumulator += deltaTime;

        // Fixed timestep update to ensure deterministic physics
        while (this.accumulator >= this.timestep) {
            this.update(this.timestep / 1000); // Pass delta in seconds
            this.accumulator -= this.timestep;
        }

        this.render();
        this.loopId = requestAnimationFrame(this.loop);
    };
}
