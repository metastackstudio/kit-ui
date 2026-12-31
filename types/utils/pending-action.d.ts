/** The indicator is decorative; these timings never delay request state or results. */
export declare const PENDING_REVEAL_MS = 150;
export declare const PENDING_DWELL_MS = 300;
export type PendingKey = readonly [scope: string, action: string, target: string];
export type PendingMode = "single-flight" | "supersede" | "coalesce";
export interface PendingState {
    inFlight: boolean;
    visible: boolean;
    error: unknown;
}
export type PendingOutcome = "success" | "error" | "ignored";
export interface PendingActionOptions<T> {
    mode?: PendingMode;
    /** Called only while this request still owns the key. */
    onSuccess?: (value: T) => void;
    /** Return true to remove the decorative tail when it conflicts with the result. */
    hideOnError?: boolean;
}
export interface PendingActions {
    subscribe: (listener: (states: ReadonlyMap<string, PendingState>) => void) => () => void;
    get: (key: PendingKey) => PendingState;
    run: <T>(key: PendingKey, operation: (signal: AbortSignal) => Promise<T>, options?: PendingActionOptions<T>) => Promise<PendingOutcome>;
    clearIndicator: (key: PendingKey) => void;
    remove: (key: PendingKey) => void;
    destroy: () => void;
}
/** Encode the tuple without collisions from separators in its members. */
export declare function pendingKey(key: PendingKey): string;
/** Create one owner per view. Dispose it when that view unmounts. */
export declare function createPendingActions(): PendingActions;
