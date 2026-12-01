export class BootScene {
  mount(_stage, overlay) {
    this.status = document.createElement('p');
    this.status.className = 'loading';
    this.status.setAttribute('role', 'status');
    this.status.textContent = 'Preparando el tribunal…';
    overlay.append(this.status);
  }

  destroy() { this.status.remove(); }
}
