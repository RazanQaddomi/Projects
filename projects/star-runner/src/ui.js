import { eventBus } from './eventBus.js';
export class UI {
  init(highScore=0) {
    this.scoreEl = document.getElementById('score');
    this.livesEl = document.getElementById('lives');
    this.levelEl = document.getElementById('level');
    this.hiEl = document.getElementById('highscore');
    this.setHighScore(highScore);
  }
  setScore(v){ this.scoreEl.textContent = v; }
  setLives(v){ this.livesEl.textContent = v; }
  setLevel(v){ this.levelEl.textContent = v; }
  setHighScore(v){ this.hiEl.textContent = v; }
}
