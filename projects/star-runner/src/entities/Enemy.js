import { Entity } from './Entity.js';

export class Enemy extends Entity {
  constructor(x, y, r=12, type='basic') {
    super(x,y,r);
    this.type = type;
    this.hp = type==='heavy' ? 3 : 1;
    this.vy = type==='sine' ? 90 : 120;
    this.phase = Math.random()*Math.PI*2;
  }
  update(dt, game) {
    if (this.type === 'sine') {
      this.phase += dt*3;
      this.x += Math.sin(this.phase) * 120 * dt;
      this.y += this.vy * dt;
    } else {
      this.y += this.vy * dt;
    }
    if (this.y > game.h + 40) this.dead = true;
  }
  hit() {
    this.hp--; if (this.hp<=0) this.dead = true;
  }
  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.beginPath();
    if (this.type==='heavy') {
      ctx.rect(-12,-12,24,24);
    } else {
      ctx.arc(0,0,this.r,0,Math.PI*2);
    }
    ctx.stroke();
    ctx.restore();
  }
}
