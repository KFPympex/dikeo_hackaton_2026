import { Assets, Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import manifest from '../data/assets.json';
import { contain } from '../utils/layout.js';
import { drawPlaceholder } from './placeholderArt.js';
import { removeWhiteMatte } from '../utils/spriteMatte.js';
import { ASSETS_PATH } from './config.js';

export class AssetManager {
  textures = new Map();

  /** Los PNG opcionales nunca bloquean el arranque si faltan o no se pueden decodificar. */
  async load() {
    const base = new URL(`${import.meta.env.BASE_URL}${ASSETS_PATH}`, document.baseURI);
    await Promise.all(Object.entries(manifest).map(async ([alias, paths]) => {
      for (const path of [].concat(paths)) {
        try {
          const original = await Assets.load(new URL(path, base).href);
          const texture = this.prepareTexture(alias, original);
          texture.source.scaleMode = 'nearest';
          this.textures.set(alias, texture);
          break;
        } catch {
          // Intenta la siguiente ruta; si ninguna funciona, se dibuja un placeholder.
        }
      }
    }));
  }

  prepareTexture(alias, original) {
    if (alias === 'court') return original;
    try {
      const cleaned = removeWhiteMatte(original.source.resource);
      return cleaned ? Texture.from(cleaned) : original;
    } catch {
      return original;
    }
  }

  /** Crea una vista independiente en la caja indicada sin destruir texturas compartidas. */
  create(alias, { x, y, w, h, ax = 0, ay = 0, scale = 1 }, { showPlaceholderName = true } = {}) {
    const view = new Container({ label: alias, eventMode: 'none' });
    view.position.set(x, y);
    const art = new Container();
    art.position.set(-w * ax, -h * ay);
    const texture = this.textures.get(alias);
    if (texture) {
      const sprite = new Sprite(texture);
      const size = contain(texture.width, texture.height, w, h);
      sprite.setSize(size.width, size.height);
      sprite.position.set((w - size.width) / 2, (h - size.height) / 2);
      art.addChild(sprite);
    } else {
      const graphics = new Graphics();
      drawPlaceholder(graphics, alias, w, h);
      art.addChild(graphics);
      if (showPlaceholderName) {
        const name = new Text({
          text: `${alias}.png`,
          style: { fontFamily: 'monospace', fontSize: h < 100 ? 6 : 8, fill: 0xffdcaa, stroke: { color: 0x221321, width: 2 } },
        });
        name.anchor.set(0.5, 1);
        name.position.set(w / 2, h - 2);
        if (['court', 'desk', 'book_open', 'card_rectangle', 'card_square'].includes(alias) || alias.startsWith('bubble_')) {
          name.anchor.x = 1;
          name.x = w - 6;
        }
        art.addChild(name);
      }
    }
    view.scale.set(scale);
    view.addChild(art);
    return view;
  }
}
