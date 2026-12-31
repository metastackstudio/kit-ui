/** The indicator is decorative; these timings never delay request state or results. */
export const PENDING_REVEAL_MS = 150;
export const PENDING_DWELL_MS = 300;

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
  run: <T>(
    key: PendingKey,
    operation: (signal: AbortSignal) => Promise<T>,
    options?: PendingActionOptions<T>,
  ) => Promise<PendingOutcome>;
  clearIndicator: (key: PendingKey) => void;
  remove: (key: PendingKey) => void;
  destroy: () => void;
}

/** Encode the tuple without collisions from separators in its members. */
export function pendingKey(key: PendingKey): string {
  return JSON.stringify(key);
}

interface Entry {
  state: PendingState;
  generation: number;
  controller?: AbortController;
  reveal?: ReturnType<typeof setTimeout>;
  hide?: ReturnType<typeof setTimeout>;
  shownAt: number;
  queued?: { start: () => void; cancel: () => void };
}

/** Create one owner per view. Dispose it when that view unmounts. */
export function createPendingActions(): PendingActions {
  const entries = new Map<string, Entry>();
  const listeners = new Set<(states: ReadonlyMap<string, PendingState>) => void>();
  let destroyed = false;
  const empty = (): PendingState => ({ inFlight: false, visible: false, error: null });
  const publish = (): void => {
    if (destroyed) return;
    const states = new Map([...entries].map(([key, entry]) => [key, { ...entry.state }]));
    for (const listener of listeners) listener(states);
  };
  const clearTimers = (entry: Entry): void => {
    clearTimeout(entry.reveal);
    clearTimeout(entry.hide);
    entry.reveal = undefined;
    entry.hide = undefined;
  };
  const getEntry = (id: string): Entry => {
    let entry = entries.get(id);
    if (!entry) {
      entry = { state: empty(), generation: 0, shownAt: 0 };
      entries.set(id, entry);
    }
    return entry;
  };
  const remove = (key: PendingKey): void => {
    const id = pendingKey(key);
    const entry = entries.get(id);
    if (!entry) return;
    entries.delete(id);
    entry.generation++;
    clearTimers(entry);
    entry.controller?.abort();
    entry.queued?.cancel();
    publish();
  };
  const run: PendingActions["run"] = async (key, operation, options = {}) => {
    if (destroyed) return "ignored";
    const id = pendingKey(key);
    const entry = getEntry(id);
    if (entry.state.inFlight && options.mode !== "supersede") {
      if (options.mode !== "coalesce") return "ignored";
      return new Promise<PendingOutcome>((resolve) => {
        entry.queued?.cancel();
        entry.queued = {
          cancel: () => resolve("ignored"),
          start: () => {
            entry.queued = undefined;
            void run(key, operation, options).then(resolve);
          },
        };
      });
    }
    entry.queued?.cancel();
    entry.queued = undefined;
    entry.controller?.abort();
    clearTimers(entry);
    const generation = ++entry.generation;
    const controller = new AbortController();
    entry.controller = controller;
    entry.state = { ...entry.state, inFlight: true, error: null };
    const owns = (): boolean =>
      !destroyed && entries.get(id) === entry && entry.generation === generation;
    if (!entry.state.visible) {
      entry.reveal = setTimeout(() => {
        if (!owns() || !entry.state.inFlight) return;
        entry.shownAt = performance.now();
        entry.state = { ...entry.state, visible: true };
        publish();
      }, PENDING_REVEAL_MS);
    }
    publish();
    if (!owns()) return "ignored";
    let outcome: PendingOutcome = "success";
    let value: Awaited<ReturnType<typeof operation>> | undefined;
    let error: unknown = null;
    try {
      value = await operation(controller.signal);
    } catch (cause) {
      outcome = "error";
      error = cause;
    }
    if (!owns()) return "ignored";
    clearTimeout(entry.reveal);
    entry.controller = undefined;
    entry.state = { ...entry.state, inFlight: false, error };
    if (entry.state.visible) {
      const remaining =
        options.hideOnError && outcome === "error"
          ? 0
          : Math.max(0, entry.shownAt + PENDING_DWELL_MS - performance.now());
      if (remaining === 0) entry.state = { ...entry.state, visible: false };
      else
        entry.hide = setTimeout(() => {
          if (!owns() || entry.state.inFlight) return;
          entry.state = { ...entry.state, visible: false };
          publish();
        }, remaining);
    }
    publish();
    try {
      if (outcome === "success" && owns()) options.onSuccess?.(value as never);
    } finally {
      const queued = (entry as Entry).queued;
      if (owns()) queued?.start();
    }
    return outcome;
  };
  return {
    subscribe(listener) {
      listeners.add(listener);
      listener(new Map([...entries].map(([key, entry]) => [key, { ...entry.state }])));
      return () => listeners.delete(listener);
    },
    get: (key) => ({ ...(entries.get(pendingKey(key))?.state ?? empty()) }),
    run,
    clearIndicator(key) {
      const entry = entries.get(pendingKey(key));
      if (!entry) return;
      clearTimeout(entry.hide);
      entry.state = { ...entry.state, visible: false };
      publish();
    },
    remove,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      for (const entry of entries.values()) {
        clearTimers(entry);
        entry.controller?.abort();
        entry.queued?.cancel();
      }
      entries.clear();
      listeners.clear();
    },
  };
}
