import { Bubble } from '../entities/Bubble';

export class GridSystem {
    private grid: (Bubble | null)[][];
    public readonly rows: number;
    public readonly cols: number;
    public readonly bubbleRadius: number;
    public readonly width: number;

    constructor(rows: number, cols: number, bubbleRadius: number, width: number) {
        this.rows = rows;
        this.cols = cols;
        this.bubbleRadius = bubbleRadius;
        this.width = width;
        this.grid = Array.from({ length: rows }, () => Array(cols).fill(null));
    }

    public getBubble(row: number, col: number): Bubble | null {
        if (!this.isValid(row, col)) return null;
        return this.grid[row][col];
    }

    public setBubble(row: number, col: number, bubble: Bubble): void {
        if (this.isValid(row, col)) {
            this.grid[row][col] = bubble;
            bubble.row = row;
            bubble.col = col;

            const pos = this.getGridPosition(row, col);
            bubble.setPosition(pos.x, pos.y);
        }
    }

    public removeBubble(row: number, col: number): Bubble | null {
        if (!this.isValid(row, col)) return null;
        const bubble = this.grid[row][col];
        this.grid[row][col] = null;
        return bubble;
    }

    public isValid(row: number, col: number): boolean {
        // Hexagonal grid: odd rows might have 1 less column or be shifted
        // For simplicity, we assume strictly rectangular array logic but render shifted
        // However, standard bubble shooter has alternating row lengths.
        // Even rows: cols bubbles. Odd rows: cols or cols-1 bubbles.
        // We'll stick to fixed cols for array, but handle connectivity differently.
        return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
    }

    public getGridPosition(row: number, col: number): { x: number, y: number } {
        const diameter = this.bubbleRadius * 2;
        const offset = (row % 2 !== 0) ? this.bubbleRadius : 0;

        const x = col * diameter + this.bubbleRadius + offset;
        const y = row * (this.bubbleRadius * Math.sqrt(3)) + this.bubbleRadius;
        return { x, y };
    }

    public getGridFromPixel(x: number, y: number): { row: number, col: number } {
        // Approximate for now, or use heavy hex math
        // Simple approach: Divide y by row height

        const rowHeight = this.bubbleRadius * Math.sqrt(3);
        const row = Math.round((y - this.bubbleRadius) / rowHeight);

        const offset = (row % 2 !== 0) ? this.bubbleRadius : 0;
        const col = Math.round((x - this.bubbleRadius - offset) / (this.bubbleRadius * 2));

        return { row, col };
    }

    public getNeighbors(row: number, col: number): { row: number, col: number }[] {
        // Hex neighbor offsets
        // Even Row (0, 2...): (r-1, c-1), (r-1, c), (r, c-1), (r, c+1), (r+1, c-1), (r+1, c)
        // Odd Row (1, 3...):  (r-1, c), (r-1, c+1), (r, c-1), (r, c+1), (r+1, c), (r+1, c+1)

        const isEven = row % 2 === 0;
        const offsets = isEven ? [
            { r: -1, c: -1 }, { r: -1, c: 0 },
            { r: 0, c: -1 }, { r: 0, c: 1 },
            { r: 1, c: -1 }, { r: 1, c: 0 }
        ] : [
            { r: -1, c: 0 }, { r: -1, c: 1 },
            { r: 0, c: -1 }, { r: 0, c: 1 },
            { r: 1, c: 0 }, { r: 1, c: 1 }
        ];

        const neighbors: { row: number, col: number }[] = [];
        for (const offset of offsets) {
            const nRow = row + offset.r;
            const nCol = col + offset.c;
            if (this.isValid(nRow, nCol)) {
                neighbors.push({ row: nRow, col: nCol });
            }
        }
        return neighbors;
    }

    public getOccupiedNeighbors(row: number, col: number): { row: number, col: number }[] {
        const neighbors = this.getNeighbors(row, col);
        return neighbors.filter(n => this.grid[n.row][n.col] !== null);
    }
}
