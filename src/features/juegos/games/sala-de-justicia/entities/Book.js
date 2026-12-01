import { BaseEntity } from './BaseEntity.js';
import { layout } from '../core/config.js';

export class Book extends BaseEntity {
  constructor(assets, onOpen) { super(assets, 'book_closed', layout.book, onOpen); }
}
