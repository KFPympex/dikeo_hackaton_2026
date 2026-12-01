import { BaseEntity } from './BaseEntity.js';
import { ARRIVAL_MS, WIDTH, layout } from '../core/config.js';
import { arrivalPose } from '../utils/courtMotion.js';

export class NPC extends BaseEntity {
  constructor(assets, participant, onTalk, onHover) {
    const box = layout[participant.side];
    super(assets, participant.sprite, box, () => onTalk(participant), { onHover });
    this.startOffset = (participant.side === 'left' ? -box.w : WIDTH + box.w) - box.x;
  }

  arrive(elapsed) {
    const { x, y, angle } = arrivalPose(elapsed, ARRIVAL_MS, this.startOffset);
    this.view.position.set(x, y);
    this.art.rotation = angle;
  }
}
