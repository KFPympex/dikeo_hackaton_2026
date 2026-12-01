import { BaseEntity } from './BaseEntity.js';
import { layout } from '../core/config.js';

export class Letter extends BaseEntity {
  constructor(assets, onOpen) { super(assets, 'letter_closed', layout.letter, onOpen, { cue: true }); }
}
