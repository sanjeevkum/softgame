# Bubble Shooter (PixiJS + TypeScript)

A production-quality HTML5 Bubble Shooter game optimized for instant gaming platforms.

## Tech Stack
- **Engine**: PixiJS (v8)
- **Language**: TypeScript
- **Bundler**: Vite
- **Architecture**: ECS-inspired (Systems, Entities, Loop)

## Architecture

The game uses a modular **Core + Systems** architecture:

- **Core**:
  - `Game.ts`: Entry point and composition root.
  - `GameLoop.ts`: Fixed timestep loop (60 FPS updates) for deterministic physics.
  - `ObjectPool.ts`: Generic object pool to eliminate garbage collection pauses during gameplay.

- **Systems**:
  - `GridSystem.ts`: Manages the hexagonal grid data, coordinate conversion, and neighbor lookups.
  - `ProjectileSystem.ts`: Handles bubble movement, wall bouncing, and collision detection.
  - `MatchSystem.ts`: Implements BFS/DFS to find color matches (3+) and detect floating clusters.
  - `InputManager.ts`: Handles touch/mouse interactions for aiming.

- **Rendering**:
  - `Renderer.ts`: Decouples logic from PixiJS display tree management.

## Performance Optimizations
1.  **Object Pooling**: Bubbles are reused; no `new Keyword` during gameplay loop.
2.  **Fixed Timestep**: Ensures consistent physics simulation across different refresh rates.
3.  **Hexagonal Math**: purely mathematical lookups for neighbors, no physics engine overhead.
4.  **Batch Rendering**: Using PixiJS Sprite batching (via default Container/Graphics).

## Setup & Run

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

The output in `dist/` is ready for Vercel, GitHub Pages, or any static host.
