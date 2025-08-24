import { Enemy } from './entities/Enemy.js';
import { PowerUp } from './entities/PowerUp.js';

export const Factory = {
  create(spec) {
    switch(spec.type) {
      case 'enemy':
        return new Enemy(spec.x, spec.y, spec.r ?? 12, spec.variant ?? 'basic');
      case 'powerup':
        return new PowerUp(spec.x, spec.y, spec.kind ?? 'rapid');
      default:
        throw new Error('Unknown spec type: ' + spec.type);
    }
  }
}
