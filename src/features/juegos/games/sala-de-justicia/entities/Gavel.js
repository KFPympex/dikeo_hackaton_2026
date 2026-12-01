import { BaseEntity } from './BaseEntity.js';
import { layout } from '../core/config.js';

export class Gavel extends BaseEntity {
  constructor(assets, onOpen) {
    super(assets, 'gavel', layout.gavel, onOpen);
    this.view.addChildAt(assets.create('gavel_base', layout.gavelBase, { showPlaceholderName: false }), 0);
  }
}
