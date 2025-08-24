import { Player } from './entities/Player.js';
import { Enemy } from './entities/Enemy.js';
import { Bullet } from './entities/Bullet.js';
import { PowerUp } from './entities/PowerUp.js';
import { Factory } from './factory.js';
import { eventBus } from './eventBus.js';

export class Game {
  constructor(canvas, ctx, storage) {
    this.c = canvas; this.ctx = ctx; this.storage = storage;
    this.w = canvas.width; this.h = canvas.height;
    this.entities = [];
    this.enemies = []; this.bullets = []; this.powerups = [];
    this.player = new Player(this.w/2, this.h-60);
    this.keys = {};
    this.score = 0; this.level = 1;
    this.spawnTimer = 0;
    this.bgStars = this.makeStars(100);
    this.paused = false;
    this.levelData = null;
  }

  async init() {
    window.onkeydown = (e)=> { this.keys[e.key] = true; if (e.code==='Space') this.player.shoot(this); };
    window.onkeyup = (e)=> { this.keys[e.key] = false; };

    
    this.entities = []; this.enemies = []; this.bullets = []; this.powerups = [];
    this.player = new Player(this.w/2, this.h-60);
    this.score = 0; this.level = 1; this.spawnTimer = 0;
    eventBus.emit('score:change', this.score);
    eventBus.emit('lives:change', this.player.lives);
    eventBus.emit('level:change', this.level);
    eventBus.emit('highscore:change', this.storage.getHighScore());

    try {
      const res = await fetch('src/levels/level1.json');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      this.levelData = await res.json();
    } catch (err) {
      console.error('Failed to load level', err);
      this.levelData = { waves: [{ time: 0, enemies: 5, pattern: 'sine' }, { time: 5, enemies: 8, pattern: 'basic' }], powerups: [{ time: 6, kind:'rapid' }, { time: 12, kind:'spread' }, { time: 18, kind:'shield' }] };
    }
    this.time = 0;
  }

  setPaused(p){ this.paused = p; }

  makeStars(n){
    const arr = [];
    for (let i=0;i<n;i++) arr.push({ x: Math.random()*this.w, y: Math.random()*this.h, s: Math.random()*1.5+0.5, v: Math.random()*30+10 });
    return arr;
  }

  spawn(e) {
    if (e instanceof Bullet) this.bullets.push(e);
    else if (e instanceof PowerUp) this.powerups.push(e);
    else if (e) this.enemies.push(e);
  }

  update(dt) {
    this.time += dt;
    for (const s of this.bgStars) { s.y += s.v*dt; if (s.y>this.h) { s.y=0; s.x=Math.random()*this.w; } }

    this.player.input(this.keys);
    this.player.update(dt, this);

    for (const wave of (this.levelData?.waves || [])) {
      if (!wave.spawned && this.time >= wave.time) {
        wave.spawned = true;
        for (let i=0;i<wave.enemies;i++) {
          const x = 80 + Math.random()*(this.w-160);
          const y = -Math.random()*200 - 40;
          this.spawn(Factory.create({ type:'enemy', x, y, variant: wave.pattern==='sine'?'sine': (Math.random()<0.2?'heavy':'basic') }));
        }
      }
    }
    for (const p of (this.levelData?.powerups || [])) {
      if (!p.spawned && this.time >= p.time) {
        p.spawned = true;
        this.spawn(new PowerUp(80 + Math.random()*(this.w-160), -20, p.kind));
      }
    }

    for (const e of this.enemies) e.update(dt, this);
    for (const b of this.bullets) b.update(dt, this);
    for (const p of this.powerups) p.update(dt, this);

    for (const b of this.bullets) {
      for (const e of this.enemies) {
        if (!b.dead && !e.dead && b.collides(e)) {
          b.dead = true;
          e.hit();
          if (e.dead) this.addScore(e.type==='heavy'?200:100);
        }
      }
    }
    for (const e of this.enemies) {
      if (!e.dead && this.player.collides(e)) {
        if (this.player.power.shield) {
          e.dead = true; 
        } else {
          e.dead = true;
          this.loseLife();
        }
      }
    }
    for (const p of this.powerups) {
      if (!p.dead && this.player.collides(p)) {
        p.dead = true;
        this.applyPowerUp(p.kind);
      }
    }

    this.enemies = this.enemies.filter(e=>!e.dead);
    this.bullets = this.bullets.filter(b=>!b.dead);
    this.powerups = this.powerups.filter(p=>!p.dead);

    if ((this.levelData?.waves || []).every(w=>w.spawned) && this.enemies.length===0) {
      this.nextLevel();
    }
  }

  render(paused=false) {
    const ctx = this.ctx;
    ctx.clearRect(0,0,this.w,this.h);

    ctx.save();
    ctx.globalAlpha = 0.8;
    for (const s of this.bgStars) {
      ctx.beginPath(); ctx.arc(s.x, s.y, s.s, 0, Math.PI*2); ctx.stroke();
    }
    ctx.restore();

    this.player.render(ctx);
    for (const e of this.enemies) e.render(ctx);
    for (const b of this.bullets) b.render(ctx);
    for (const p of this.powerups) p.render(ctx);

    if (paused) {
      ctx.save();
      ctx.globalAlpha=0.8;
      ctx.fillStyle = '#000';
      ctx.fillRect(0,0,this.w,this.h);
      ctx.globalAlpha=1;
      ctx.textAlign='center'; ctx.font='24px system-ui';
      ctx.fillStyle='#e8ecff';
      ctx.fillText('Paused', this.w/2, this.h/2);
      ctx.restore();
    }
  }

  addScore(n){
    this.score += n;
    eventBus.emit('score:change', this.score);
    const hs = this.storage.setHighScore(this.score);
    eventBus.emit('highscore:change', hs);
  }

  loseLife(){
    this.player.lives--;
    eventBus.emit('lives:change', this.player.lives);
    if (this.player.lives <= 0) {
      eventBus.emit('game:over', { score: this.score });
    }
  }

  applyPowerUp(kind){
    const makeTimer = (() => {
      let tId = null;
      return (duration, onStart, onEnd) => {
        if (tId) clearTimeout(tId);
        onStart();
        tId = setTimeout(()=> { tId=null; onEnd(); }, duration);
      };
    })();
    if (kind==='rapid') {
      makeTimer(6000, ()=> this.player.power.rapid=true, ()=> this.player.power.rapid=false);
    }
    if (kind==='spread') {
      makeTimer(7000, ()=> this.player.power.spread=true, ()=> this.player.power.spread=false);
    }
    if (kind==='shield') {
      makeTimer(5000, ()=> this.player.power.shield=true, ()=> this.player.power.shield=false);
    }
  }

  nextLevel(){
    this.level++;
    eventBus.emit('level:change', this.level);
    for (let i=0;i<5+this.level*2;i++) {
      const type = Math.random()<0.3?'sine':(Math.random()<0.2?'heavy':'basic');
      this.spawn(new Enemy(80 + Math.random()*(this.w-160), -Math.random()*200, 12, type));
    }
  }
}
