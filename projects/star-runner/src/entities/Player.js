import { Entity } from './Entity.js';
import { Bullet } from './Bullet.js';

export class Player extends Entity {
  constructor(x, y) {
    super(x,y,14);
    this.speed = 260;
    this.cooldown = 0;
    this.fireDelay = 0.25;
    this.lives = 3;
    this.power = { rapid:false, spread:false, shield:false };
  }
  input(keys) {
    this.vx = (keys['ArrowRight']?1:0) - (keys['ArrowLeft']?1:0);
    this.vy = (keys['ArrowDown']?1:0) - (keys['ArrowUp']?1:0);
    const len = Math.hypot(this.vx, this.vy) || 1;
    this.vx = (this.vx/len) * this.speed;
    this.vy = (this.vy/len) * this.speed;
  }
  shoot(game) {
    if (this.cooldown > 0) return;
    this.cooldown = this.power.rapid ? this.fireDelay * 0.4 : this.fireDelay;
    if (this.power.spread) {
      game.spawn(new Bullet(this.x, this.y-18, 0, -480));
      game.spawn(new Bullet(this.x, this.y-18, -120, -480));
      game.spawn(new Bullet(this.x, this.y-18, 120, -480));
    } else {
      game.spawn(new Bullet(this.x, this.y-18, 0, -520));
    }
  }
  update(dt, game) {
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.x = Math.max(this.r, Math.min(game.w - this.r, this.x + this.vx * dt));
    this.y = Math.max(this.r, Math.min(game.h - this.r, this.y + this.vy * dt));
  }
  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.beginPath();
    ctx.moveTo(0, -16); ctx.lineTo(10, 12); ctx.lineTo(-10, 12); ctx.closePath();
    ctx.stroke();
    if (this.power.shield) {
      ctx.globalAlpha = 0.6;
      ctx.beginPath(); ctx.arc(0,0,this.r+6,0,Math.PI*2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
}
