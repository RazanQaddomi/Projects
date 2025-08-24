import { Entity } from './Entity.js';
export class Bullet extends Entity {
  constructor(x, y, vx, vy) {
    super(x,y,4);
    this.vx = vx; this.vy = vy;
  }
  update(dt, game) {
    super.update(dt, game);
    if (this.y < -10 || this.y > game.h+10 || this.x < -10 || this.x > game.w+10) this.dead = true;
  }
  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.beginPath(); ctx.moveTo(0,-6); ctx.lineTo(0,6); ctx.stroke();
    ctx.restore();
  }
}
