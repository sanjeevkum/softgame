import { Application } from 'pixi.js';
import { Game } from './core/Game';

(async () => {
  const app = new Application();
  await app.init({
    resizeTo: window,
    backgroundColor: 0x2c3e50, // Dark blue background
    autoDensity: true,
    resolution: window.devicePixelRatio || 1,
    autoStart: false, // We control the loop
  });
  document.body.appendChild(app.canvas);

  const game = new Game(app);
  game.start();
})();
