import { tick } from "svelte";
import { writable } from "svelte/store";

export type LiveOutcomeKind = "status" | "alert";
export interface LiveOutcomeMessages {
  status: string;
  alert: string;
}

/** Create one controller per app shell (and per SSR request). */
export function createLiveOutcome() {
  const store = writable<LiveOutcomeMessages>({ status: "", alert: "" });
  const versions: Record<LiveOutcomeKind, number> = { status: 0, alert: 0 };
  let messages: LiveOutcomeMessages = { status: "", alert: "" };

  function set(kind: LiveOutcomeKind, message: string) {
    messages = { ...messages, [kind]: message };
    store.set(messages);
  }

  function clear(kind: LiveOutcomeKind) {
    versions[kind] += 1;
    set(kind, "");
  }

  async function announce(kind: LiveOutcomeKind, message: string) {
    const version = ++versions[kind];
    set(kind, "");
    await tick();
    if (versions[kind] === version) set(kind, message);
  }

  return { subscribe: store.subscribe, announce, clear };
}

export type LiveOutcome = ReturnType<typeof createLiveOutcome>;
