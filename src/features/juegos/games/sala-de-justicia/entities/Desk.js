import { BaseEntity } from './BaseEntity.js';
import { layout } from '../core/config.js';

export class Desk extends BaseEntity {
  constructor(assets) { super(assets, 'desk', layout.desk); }
}
