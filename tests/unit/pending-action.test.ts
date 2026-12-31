import { afterEach, beforeEach, describe, expect, jest, test } from "bun:test";
import { createPendingActions, type PendingKey } from "../../src/lib/utils/pending-action";

const key: PendingKey = ["projects", "save", "42"];
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe("pending actions", () => {
  test("guards immediately and skips a fast reveal", async () => {
    const actions = createPendingActions();
    const request = deferred<number>();
    let result = 0;
    const first = actions.run(key, () => request.promise, {
      onSuccess: (value) => {
        result = value;
      },
    });
    expect(actions.get(key).inFlight).toBe(true);
    expect(await actions.run(key, async () => 2)).toBe("ignored");
    jest.advanceTimersByTime(149);
    request.resolve(1);
    expect(await first).toBe("success");
    jest.advanceTimersByTime(500);
    expect(actions.get(key)).toEqual({ inFlight: false, visible: false, error: null });
    expect(result).toBe(1);
  });
  test("unlocks on completion while the decorative tail dwells and retry reuses it", async () => {
    const actions = createPendingActions();
    const first = deferred<void>();
    const one = actions.run(key, () => first.promise);
    jest.advanceTimersByTime(150);
    expect(actions.get(key).visible).toBe(true);
    jest.advanceTimersByTime(150);
    first.resolve();
    await one;
    expect(actions.get(key)).toEqual({ inFlight: false, visible: true, error: null });
    const second = deferred<void>();
    const two = actions.run(key, () => second.promise);
    jest.advanceTimersByTime(150);
    expect(actions.get(key)).toEqual({ inFlight: true, visible: true, error: null });
    second.resolve();
    await two;
    expect(actions.get(key).visible).toBe(false);
  });
  test("supersede aborts and ignores stale results; keys stay independent", async () => {
    const actions = createPendingActions();
    const old = deferred<number>();
    const current = deferred<number>();
    let signal!: AbortSignal;
    const applied: number[] = [];
    const one = actions.run(
      key,
      (s) => {
        signal = s;
        return old.promise;
      },
      { onSuccess: (v) => applied.push(v) },
    );
    const two = actions.run(key, () => current.promise, {
      mode: "supersede",
      onSuccess: (v) => applied.push(v),
    });
    expect(signal.aborted).toBe(true);
    const other: PendingKey = ["projects", "save", "43"];
    const three = actions.run(other, async () => 3);
    old.resolve(1);
    expect(await one).toBe("ignored");
    expect(actions.get(key).inFlight).toBe(true);
    current.resolve(2);
    await Promise.all([two, three]);
    expect(applied).toEqual([2]);
  });
  test("coalesces a burst to the latest queued refresh", async () => {
    const actions = createPendingActions();
    const first = deferred<number>();
    const applied: number[] = [];
    const one = actions.run(key, () => first.promise, { onSuccess: (v) => applied.push(v) });
    const two = actions.run(key, async () => 2, {
      mode: "coalesce",
      onSuccess: (v) => applied.push(v),
    });
    const three = actions.run(key, async () => 3, {
      mode: "coalesce",
      onSuccess: (v) => applied.push(v),
    });
    expect(await two).toBe("ignored");
    first.resolve(1);
    await Promise.all([one, three]);
    expect(applied).toEqual([1, 3]);
  });
  test("errors clear on retry and removal cancels timers and late replies", async () => {
    const actions = createPendingActions();
    const request = deferred<void>();
    const one = actions.run(key, () => request.promise, { hideOnError: true });
    jest.advanceTimersByTime(150);
    request.reject(new Error("failed"));
    expect(await one).toBe("error");
    expect(actions.get(key).visible).toBe(false);
    expect(actions.get(key).error).toBeInstanceOf(Error);
    const later = deferred<void>();
    let applied = false;
    const two = actions.run(key, () => later.promise, {
      onSuccess: () => {
        applied = true;
      },
    });
    expect(actions.get(key).error).toBeNull();
    actions.destroy();
    later.resolve();
    expect(await two).toBe("ignored");
    jest.advanceTimersByTime(1000);
    expect(applied).toBe(false);
  });
});
