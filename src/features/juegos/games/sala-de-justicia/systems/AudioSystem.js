const tracks = {
  music: { path: 'music/soundtrack.mp3', volume: 0.14, loop: true, preload: 'metadata' },
  audience: { path: 'sfx/audience.mp3', volume: 0.26, loop: false, preload: 'metadata' },
  talk: { path: 'sfx/talk.ogg', volume: 0.38, loop: true, preload: 'auto' },
};

/** Un reproductor por pista; la música pertenece al juego y los efectos a la escena. */
export class AudioSystem {
  constructor(base, createAudio = (url) => new Audio(url)) {
    this.players = new Map(Object.entries(tracks).map(([id, { path, volume, loop, preload }]) => {
      const player = createAudio(new URL(path, base).href);
      Object.assign(player, { volume, loop, preload });
      return [id, player];
    }));
  }

  /** Llamar desde el gesto que inicia el juego o el diálogo para permitir audio en el navegador. */
  play(id) {
    const player = this.players.get(id);
    if (!player?.paused) return;
    // Una pista ausente, una restricción del navegador o una pausa inmediata no bloquean el juego.
    player.play().catch(() => {});
  }

  stop(id) {
    const player = this.players.get(id);
    if (!player) return;
    if (!player.paused) player.pause();
    if (player.currentTime !== 0) player.currentTime = 0;
  }

  destroy() {
    for (const [id, player] of this.players) {
      this.stop(id);
      player.removeAttribute('src');
      player.load();
    }
    this.players.clear();
  }
}
