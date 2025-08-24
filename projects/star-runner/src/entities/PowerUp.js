import { Entity } from './Entity.js';

export class PowerUp extends Entity {
  constructor(x, y, kind='rapid') {
    super(x,y,10);
    this.kind = kind;
    this.vy = 80;
  }
  update(dt, game) {
    this.y += this.vy * dt;
    if (this.y > game.h + 20) this.dead = true;
  }
  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.beginPath();
    if (this.kind==='rapid') { ctx.moveTo(-8,0); ctx.lineTo(8,0);}
    if (this.kind==='spread') { ctx.moveTo(-8,-6); ctx.lineTo(8,6); ctx.moveTo(-8,6); ctx.lineTo(8,-6); }
    if (this.kind==='shield') { ctx.arc(0,0,8,0,Math.PI*2); }
    ctx.stroke();
    ctx.restore();
  }
}
