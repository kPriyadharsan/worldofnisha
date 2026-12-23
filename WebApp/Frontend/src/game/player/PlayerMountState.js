export class PlayerMountState {
  constructor(initialMount = false) {
    this.mounted = initialMount;
  }

  isMounted() {
    return this.mounted;
  }

  toggle() {
    this.mounted = !this.mounted;
  }

  set(state) {
    this.mounted = state;
  }
}
