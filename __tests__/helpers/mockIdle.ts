import { act } from "@testing-library/react";
import { vi } from "vitest";

/** Controls when the browser becomes idle, which the lazy hydration waits for. */
export function mockIdle() {
  const callbacks = new Map<number, () => void>();
  let id = 0;

  vi.stubGlobal("requestIdleCallback", (callback: () => void) => {
    callbacks.set(++id, callback);
    return id;
  });
  vi.stubGlobal("cancelIdleCallback", (id: number) => callbacks.delete(id));

  return {
    becomeIdle: () =>
      act(async () => {
        callbacks.forEach((callback) => callback());
        callbacks.clear();
      }),
  };
}
