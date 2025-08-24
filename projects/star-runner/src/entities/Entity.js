export class Entity {
  constructor(x, y, r=12) {
    this.x = x; this.y = y; this.r = r;
    this.vx = 0; this.vy = 0;
    this.dead = false;
  }
  update(dt, game) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }
  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.strokeStyle = 'white';
    ctx.beginPath();
    ctx.arc(0,0,this.r,0,Math.PI*2);
    ctx.stroke();
    ctx.restore();
  }
  collides(other) {
    const dx = this.x - other.x, dy = this.y - other.y;
    const rr = (this.r + other.r);
    return dx*dx + dy*dy <= rr*rr;
  }
}
