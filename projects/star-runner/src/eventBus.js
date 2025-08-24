class EventBus {
  constructor(){ this.listeners = new Map(); }
  on(event, cb) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event).add(cb);
    return () => this.off(event, cb);
  }
  off(event, cb) { this.listeners.get(event)?.delete(cb); }
  emit(event, data) {
    this.listeners.get(event)?.forEach(cb => {
      try { cb(data); } catch(e){ console.error('Event listener error', e); }
    });
  }
}
export const eventBus = new EventBus();
