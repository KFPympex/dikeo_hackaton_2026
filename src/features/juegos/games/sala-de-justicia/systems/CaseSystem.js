export class CaseSystem {
  constructor(cases, characters, progress = {}, random = Math.random) {
    this.cases = cases;
    this.characters = new Map(characters.map((character) => [character.id, character]));
    const completed = Array.isArray(progress.completed) ? progress.completed : [];
    this.completed = new Set(completed.filter((id) => this.get(id)));
    this.random = random;
    this.activeId = this.get(progress.activeId) && !this.completed.has(progress.activeId) ? progress.activeId : null;
    this.score = Number.isInteger(progress.score) && progress.score >= 0 ? progress.score : 0;
    this.lastResult = this.completed.has(progress.lastResult?.caseId)
      && typeof progress.lastResult?.correct === 'boolean' ? progress.lastResult : null;
  }

  get(id) { return this.cases.find((entry) => entry.id === id); }
  get total() { return this.cases.length; }
  hasPending() { return this.completed.size < this.total; }

  /** Elige entre pendientes, sin reordenar el catálogo ni cambiar un caso guardado. */
  next() {
    if (this.activeId) return this.get(this.activeId);
    const pending = this.cases.filter(({ id }) => !this.completed.has(id));
    if (!pending.length) return null;
    const choice = pending[Math.floor(this.random() * pending.length)] ?? null;
    this.activeId = choice?.id ?? null;
    return choice;
  }

  participants(caseData) {
    return caseData.participants.map((entry) => ({ ...this.characters.get(entry.characterId), ...entry }));
  }

  /** Registra una decisión exactamente una vez por caso y ronda. */
  complete(caseId, result) {
    if (!this.get(caseId) || this.completed.has(caseId)) return false;
    this.completed.add(caseId);
    this.score += result.points;
    if (this.activeId === caseId) this.activeId = null;
    this.lastResult = { caseId, correct: result.correct, checks: result.checks };
    return true;
  }

  snapshot() { return { completed: [...this.completed], score: this.score, lastResult: this.lastResult, activeId: this.activeId }; }

  reset() {
    this.completed.clear();
    this.score = 0;
    this.lastResult = null;
    this.activeId = null;
  }
}
