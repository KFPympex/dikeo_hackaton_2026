export class LawSystem {
  constructor(categories) {
    this.groups = categories;
    this.laws = new Map(categories.flatMap(({ id, title, code, entries }) => entries.map((entry) =>
      [entry.id, { ...entry, categoryId: id, categoryTitle: title, code }])));
  }

  get(id) { return this.laws.get(id); }

  /** Conserva el orden del índice y sus referencias cruzadas. */
  categories() { return this.groups; }

  /** Prioriza las penas de la categoría y completa con otras fichas si faltan alternativas distintas. */
  sentenceChoices(categoryId, random = Math.random) {
    const category = this.groups.find(({ id }) => id === categoryId);
    if (!category) return [];
    const choices = new Map();
    for (const { prison, fine } of [...category.entries, ...this.laws.values()]) {
      if (prison === undefined || fine?.mxn === undefined) continue;
      const key = `${prison}:${fine.mxn}`;
      choices.set(key, { key, months: prison, fine: fine.mxn });
      if (choices.size === 4) break;
    }
    const result = [...choices.values()];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
}
