const KEY = 'judge-game:progress:v3';

export class SaveSystem {
  constructor(storage) { this.storage = storage; }

  /** El almacenamiento puede estar bloqueado; la sesión en memoria sigue funcionando. */
  load() {
    try {
      const data = JSON.parse((this.storage ?? globalThis.localStorage).getItem(KEY));
      return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
    } catch {
      return {};
    }
  }

  save(snapshot) {
    try {
      (this.storage ?? globalThis.localStorage).setItem(KEY, JSON.stringify(snapshot));
      return true;
    } catch {
      return false;
    }
  }
}
