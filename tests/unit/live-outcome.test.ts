import { describe, expect, test } from "bun:test";
import { createLiveOutcome } from "../../src/lib/components/live-outcome.js";

describe("live outcomes", () => {
  test("instances are isolated and clear cancels a pending announcement", async () => {
    const a = createLiveOutcome();
    const b = createLiveOutcome();
    let current = { status: "", alert: "" };
    const unsubscribe = b.subscribe((value) => {
      current = value;
    });
    await a.announce("status", "Saved");
    expect(current.status).toBe("");
    const pending = b.announce("alert", "Failed");
    b.clear("alert");
    await pending;
    expect(current.alert).toBe("");
    unsubscribe();
  });

  test("newer updates win and channels stay independent", async () => {
    const outcome = createLiveOutcome();
    let current = { status: "", alert: "" };
    const unsubscribe = outcome.subscribe((value) => {
      current = value;
    });
    await Promise.all([
      outcome.announce("status", "Old"),
      outcome.announce("status", "New"),
      outcome.announce("alert", "Error"),
    ]);
    expect(current).toEqual({ status: "New", alert: "Error" });
    unsubscribe();
  });
});
