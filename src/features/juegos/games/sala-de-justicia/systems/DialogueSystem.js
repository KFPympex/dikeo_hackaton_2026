export class DialogueSystem {
  constructor(lines, random = Math.random) {
    this.lines = lines;
    this.random = random;
    this.remaining = [];
    this.last = -1;
  }

  /** Sortea sin repetir hasta agotar el repertorio, incluso al cruzar ciclos. */
  next() {
    if (!this.lines.length) return 'No hay testimonio disponible.';
    if (!this.remaining.length) this.remaining = this.lines.map((_, index) => index);
    const choices = this.remaining.length > 1 ? this.remaining.filter((index) => index !== this.last) : this.remaining;
    this.last = choices[Math.floor(this.random() * choices.length)];
    this.remaining = this.remaining.filter((index) => index !== this.last);
    return this.lines[this.last];
  }
}
