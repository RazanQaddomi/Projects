import { Game } from './game.js';
import { UI } from './ui.js';
import { Storage } from './storage.js';
import { eventBus } from './eventBus.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const ui = new UI();
const storage = new Storage();
const game = new Game(canvas, ctx, storage);

let running = false;
let paused = false;

const overlay = document.getElementById('overlay');
const btnStart = document.getElementById('btn-start');
const btnRestart = document.getElementById('btn-restart');

function showStart() {
  overlay.classList.remove('hidden');
  document.getElementById('overlay-title').textContent = 'Star Runner';
  document.getElementById('overlay-sub').textContent = 'Dodge, shoot, collect power-ups.';
  btnStart.classList.remove('hidden');
  btnRestart.classList.add('hidden');
}
function showGameOver(finalScore) {
  overlay.classList.remove('hidden');
  document.getElementById('overlay-title').textContent = 'Game Over';
  document.getElementById('overlay-sub').textContent = 'Score: ' + finalScore;
  btnStart.classList.add('hidden');
  btnRestart.classList.remove('hidden');
}

btnStart.addEventListener('click', async () => {
  overlay.classList.add('hidden');
  await startGame();
});
btnRestart.addEventListener('click', async () => {
  overlay.classList.add('hidden');
  await startGame();
});

eventBus.on('score:change', (score)=> ui.setScore(score));
eventBus.on('lives:change', (lives)=> ui.setLives(lives));
eventBus.on('level:change', (lvl)=> ui.setLevel(lvl));
eventBus.on('highscore:change', (hs)=> ui.setHighScore(hs));
eventBus.on('game:over', ({ score })=> {
  running = false;
  showGameOver(score);
});

window.addEventListener('keydown', (e)=>{
  if (e.code === 'KeyP' && running) {
    paused = !paused;
    game.setPaused(paused);
  }
});

async function startGame() {
  running = true; paused = false;
  await game.init();
  loop(0);
}

let last = 0;
function loop(ts) {
  if (!running) return;
  const dt = Math.min((ts - last)/1000, 0.033);
  last = ts;
  if (!paused) { game.update(dt); game.render(); }
  else { game.render(true); }
  requestAnimationFrame(loop);
}

ui.init(storage.getHighScore());
showStart();
