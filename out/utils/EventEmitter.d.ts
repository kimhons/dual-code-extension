/**
 * Event listener function type
 */
type EventListener = (...args: any[]) => void;
/**
 * Event emitter for internal communication between components
 */
export declare class EventEmitter {
    private events;
    /**
     * Add an event listener
     */
    on(event: string, listener: EventListener): void;
    /**
     * Add a one-time event listener
     */
    once(event: string, listener: EventListener): void;
    /**
     * Remove an event listener
     */
    off(event: string, listener: EventListener): void;
    /**
     * Remove all listeners for an event
     */
    removeAllListeners(event?: string): void;
    /**
     * Emit an event
     */
    emit(event: string, ...args: any[]): void;
    /**
     * Get the number of listeners for an event
     */
    listenerCount(event: string): number;
    /**
     * Get all event names
     */
    eventNames(): string[];
    /**
     * Get listeners for an event
     */
    listeners(event: string): EventListener[];
}
export {};
//# sourceMappingURL=EventEmitter.d.ts.map