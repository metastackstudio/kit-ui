export type LiveOutcomeKind = "status" | "alert";
export interface LiveOutcomeMessages {
    status: string;
    alert: string;
}
/** Create one controller per app shell (and per SSR request). */
export declare function createLiveOutcome(): {
    subscribe: (this: void, run: import("svelte/store").Subscriber<LiveOutcomeMessages>, invalidate?: () => void) => import("svelte/store").Unsubscriber;
    announce: (kind: LiveOutcomeKind, message: string) => Promise<void>;
    clear: (kind: LiveOutcomeKind) => void;
};
export type LiveOutcome = ReturnType<typeof createLiveOutcome>;
