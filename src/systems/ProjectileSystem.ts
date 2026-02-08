import { GridSystem } from './GridSystem';
import { Bubble } from '../entities/Bubble';

export class ProjectileSystem {
    private activeBubble: Bubble | null = null;
    private velocity: { x: number, y: number } = { x: 0, y: 0 };
    private readonly speed: number = 2500; // Pixels per second
    private gridSystem: GridSystem;
    private onSnap: (row: number, col: number) => void;

    constructor(gridSystem: GridSystem, onSnap: (row: number, col: number) => void) {
        this.gridSystem = gridSystem;
        this.onSnap = onSnap;
    }

    public get isBusy(): boolean {
        return !!this.activeBubble;
    }

    public fire(bubble: Bubble, angle: number, startX: number, startY: number) {
        if (this.activeBubble) return; // Already firing

        this.activeBubble = bubble;
        this.activeBubble.setPosition(startX, startY);
        this.activeBubble.active = true;
        this.activeBubble.sprite.visible = true;

        this.velocity.x = Math.cos(angle) * this.speed;
        this.velocity.y = Math.sin(angle) * this.speed;
    }

    public update(delta: number) {
        if (!this.activeBubble) return;

        const bubble = this.activeBubble;
        const nextX = bubble.sprite.x + this.velocity.x * delta;
        const nextY = bubble.sprite.y + this.velocity.y * delta;

        // Wall collisions
        if (nextX - bubble.radius < 0 || nextX + bubble.radius > this.gridSystem.width) {
            this.velocity.x *= -1;
            // clamp
            bubble.setPosition(Math.max(bubble.radius, Math.min(this.gridSystem.width - bubble.radius, nextX)), nextY);
        } else {
            bubble.setPosition(nextX, nextY); // Move first
        }

        // Ceiling col
        if (bubble.sprite.y - bubble.radius < 0) {
            this.snapToGrid(bubble.sprite.x, bubble.sprite.y);
            return;
        }

        // Object collision
        // Check neighbors of current position
        const nearby = this.getNearbyBubbles(bubble.sprite.x, bubble.sprite.y);
        for (const other of nearby) {
            const dx = other.sprite.x - bubble.sprite.x;
            const dy = other.sprite.y - bubble.sprite.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const minDist = other.radius + bubble.radius;

            // Allow small overlap for "feeling" of impact? Or strict? 
            // Strict < minDist usually triggers too early if low FPS.
            // Let's us squared distance.
            if (dist < minDist * 0.9) { // 0.9 epsilon to prevent early trigger? Or late? Epsilon < 1 means we allow overlap.
                // Collision!
                // We should back up to collision point?
                // For simplicity: Snap to grid based on current pos.
                this.snapToGrid(bubble.sprite.x, bubble.sprite.y);
                return;
            }
        }
    }

    private getNearbyBubbles(x: number, y: number): Bubble[] {
        const center = this.gridSystem.getGridFromPixel(x, y);
        const bubbles: Bubble[] = [];
        // Check around center 3x3
        for (let r = center.row - 2; r <= center.row + 2; r++) {
            for (let c = center.col - 2; c <= center.col + 2; c++) {
                const b = this.gridSystem.getBubble(r, c);
                if (b) bubbles.push(b);
            }
        }
        return bubbles;
    }

    private snapToGrid(x: number, y: number) {
        // 1. Get approximate grid pos
        const { row, col } = this.gridSystem.getGridFromPixel(x, y);

        // 2. If valid and empty, use it.
        if (this.gridSystem.isValid(row, col) && !this.gridSystem.getBubble(row, col)) {
            this.gridSystem.setBubble(row, col, this.activeBubble!);
            this.activeBubble = null;
            this.onSnap(row, col);
            return;
        }

        // 3. If invalid or occupied, find closest empty neighbor
        // We look at all neighbors of the *occupied* cell we might have hit, 
        // OR neighbors of the current approximate cell.
        // Let's search neighbors of (row, col) and the "previous" cell in trajectory?
        // Simpler: Check 6 neighbors of (row, col) and pick closest to (x,y)

        // const neighbors = this.gridSystem.getNeighbors(row, col);
        // Add current cell to candidates if we want to be safe (though we checked it above)
        // Also check neighbors of neighbors? 
        // Let's just check neighbors of the mapped position.

        let bestCandidate = null;
        let bestDist = Infinity;

        // Also consider the "neighbors" of the position if we treat (x,y) as a free point
        // and project to all nearby hex centers.
        // brute force: check all neighbors of current approx cell

        // Include the cell itself in candidates? (Already checked empty above)

        // If we are here, (row,col) is occupied or invalid.
        // So we MUST move to a neighbor.

        const candidates = this.gridSystem.getNeighbors(row, col);

        // Also add neighbors of the current mapped cell even if occupied, 
        // because we might have mapped to an occupied cell, but we need to land in an empty one.

        for (const cand of candidates) {
            if (!this.gridSystem.getBubble(cand.row, cand.col)) {
                const pos = this.gridSystem.getGridPosition(cand.row, cand.col);
                const dx = pos.x - x;
                const dy = pos.y - y;
                const dist = dx * dx + dy * dy;
                if (dist < bestDist) {
                    bestDist = dist;
                    bestCandidate = cand;
                }
            }
        }

        if (bestCandidate) {
            this.gridSystem.setBubble(bestCandidate.row, bestCandidate.col, this.activeBubble!);
            this.activeBubble = null;
            this.onSnap(bestCandidate.row, bestCandidate.col);
        } else {
            // Game Over or completely stuck?
            // For now, destroy bubble to prevent lock
            console.warn("Could not snap bubble!");
            if (this.activeBubble) {
                this.activeBubble.active = false;
                this.activeBubble.sprite.visible = false;
                this.activeBubble = null;
            }
        }
    }
}
