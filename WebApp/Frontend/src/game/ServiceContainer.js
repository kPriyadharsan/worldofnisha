class ServiceContainer {
  constructor() {
    this.services = new Map();
  }

  register(name, instance) {
    if (this.services.has(name)) {
      console.warn(`ServiceContainer: Service ${name} is being overwritten.`);
    }
    this.services.set(name, instance);
  }

  resolve(name) {
    if (!this.services.has(name)) {
      throw new Error(`ServiceContainer: Service ${name} not found.`);
    }
    return this.services.get(name);
  }

  has(name) {
    return this.services.has(name);
  }

  clear() {
    this.services.clear();
  }
}

export default ServiceContainer;
