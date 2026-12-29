import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import NavigationLoader from "@/components/NavigationLoader";

const router = vi.hoisted(() => {
  const target = new Map<string, () => void>();

  return {
    emit: (event: string) => target.get(event)?.(),
    events: {
      on: (event: string, handler: () => void) => target.set(event, handler),
      off: (event: string) => target.delete(event),
    },
  };
});

vi.mock("next/router", () => ({ useRouter: () => router }));

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

test("the spinner is displayed only during slow navigations between blog pages", () => {
  render(<NavigationLoader />);

  // fast navigation
  act(() => router.emit("routeChangeStart"));
  act(() => vi.advanceTimersByTime(249));
  expect(screen.queryByTestId("loader")).toBeNull();
  act(() => router.emit("routeChangeComplete"));
  act(() => vi.advanceTimersByTime(1000));
  expect(screen.queryByTestId("loader")).toBeNull();

  // slow navigation
  act(() => router.emit("routeChangeStart"));
  act(() => vi.advanceTimersByTime(250));
  expect(screen.getByTestId("loader")).toBeInTheDocument();
  act(() => router.emit("routeChangeComplete"));
  expect(screen.queryByTestId("loader")).toBeNull();
});
