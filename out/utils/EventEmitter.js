"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventEmitter = void 0;
/**
 * Event emitter for internal communication between components
 */
class EventEmitter {
    constructor() {
        this.events = new Map();
    }
    /**
     * Add an event listener
     */
    on(event, listener) {
        if (!this.events.has(event)) {
            this.events.set(event, []);
        }
        this.events.get(event).push(listener);
    }
    /**
     * Add a one-time event listener
     */
    once(event, listener) {
        const onceListener = (...args) => {
            this.off(event, onceListener);
            listener(...args);
        };
        this.on(event, onceListener);
    }
    /**
     * Remove an event listener
     */
    off(event, listener) {
        const listeners = this.events.get(event);
        if (listeners) {
            const index = listeners.indexOf(listener);
            if (index !== -1) {
                listeners.splice(index, 1);
            }
            if (listeners.length === 0) {
                this.events.delete(event);
            }
        }
    }
    /**
     * Remove all listeners for an event
     */
    removeAllListeners(event) {
        if (event) {
            this.events.delete(event);
        }
        else {
            this.events.clear();
        }
    }
    /**
     * Emit an event
     */
    emit(event, ...args) {
        const listeners = this.events.get(event);
        if (listeners) {
            // Create a copy to avoid issues if listeners are modified during emission
            const listenersCopy = [...listeners];
            for (const listener of listenersCopy) {
                try {
                    listener(...args);
                }
                catch (error) {
                    console.error(`Error in event listener for '${event}':`, error);
                }
            }
        }
    }
    /**
     * Get the number of listeners for an event
     */
    listenerCount(event) {
        const listeners = this.events.get(event);
        return listeners ? listeners.length : 0;
    }
    /**
     * Get all event names
     */
    eventNames() {
        return Array.from(this.events.keys());
    }
    /**
     * Get listeners for an event
     */
    listeners(event) {
        const listeners = this.events.get(event);
        return listeners ? [...listeners] : [];
    }
}
exports.EventEmitter = EventEmitter;
//# sourceMappingURL=EventEmitter.js.map