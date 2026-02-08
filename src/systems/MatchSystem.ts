import { GridSystem } from './GridSystem';

export class MatchSystem {
    private gridSystem: GridSystem;

    constructor(gridSystem: GridSystem) {
        this.gridSystem = gridSystem;
    }

    public findMatches(startRow: number, startCol: number): { row: number, col: number }[] {
        const startBubble = this.gridSystem.getBubble(startRow, startCol);
        if (!startBubble) return [];

        const color = startBubble.color;
        const matches: { row: number, col: number }[] = [];
        const visited = new Set<string>();
        const queue: { row: number, col: number }[] = [{ row: startRow, col: startCol }];

        visited.add(`${startRow},${startCol}`);
        matches.push({ row: startRow, col: startCol });

        while (queue.length > 0) {
            const current = queue.shift()!;
            const neighbors = this.gridSystem.getOccupiedNeighbors(current.row, current.col);

            for (const neighbor of neighbors) {
                const key = `${neighbor.row},${neighbor.col}`;
                if (visited.has(key)) continue;

                const bubble = this.gridSystem.getBubble(neighbor.row, neighbor.col);
                if (bubble && bubble.color === color) {
                    visited.add(key);
                    matches.push(neighbor);
                    queue.push(neighbor);
                }
            }
        }

        return matches.length >= 3 ? matches : [];
    }

    public findFloatingClusters(): { row: number, col: number }[] {
        const visited = new Set<string>();
        const queue: { row: number, col: number }[] = [];

        // Start from the top row (roots)
        for (let c = 0; c < this.gridSystem.cols; c++) {
            if (this.gridSystem.getBubble(0, c)) {
                queue.push({ row: 0, col: c });
                visited.add(`0,${c}`);
            }
        }

        // BFS to find all connected bubbles anchored to the top
        while (queue.length > 0) {
            const current = queue.shift()!;
            const neighbors = this.gridSystem.getOccupiedNeighbors(current.row, current.col);

            for (const neighbor of neighbors) {
                const key = `${neighbor.row},${neighbor.col}`;
                if (!visited.has(key)) {
                    visited.add(key);
                    queue.push(neighbor);
                }
            }
        }

        // Any bubble not visited is floating
        const floating: { row: number, col: number }[] = [];
        for (let r = 0; r < this.gridSystem.rows; r++) {
            for (let c = 0; c < this.gridSystem.cols; c++) {
                if (this.gridSystem.getBubble(r, c) && !visited.has(`${r},${c}`)) {
                    floating.push({ row: r, col: c });
                }
            }
        }

        return floating;
    }
}
