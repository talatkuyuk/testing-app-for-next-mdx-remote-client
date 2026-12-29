import { render, screen } from "@testing-library/react";
import type { AppProps } from "next/app";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import App from "@/pages/_app";

vi.mock("next/font/google", () => ({
  Inter: () => ({ className: "inter", style: { fontFamily: "Inter" } }),
}));
vi.mock("next/router", () => ({
  useRouter: () => ({ events: { on: () => {}, off: () => {} } }),
}));

const renderApp = (Component: () => React.ReactNode) =>
  render(<App {...({ Component, pageProps: {} } as unknown as AppProps)} />);

beforeEach(() => {
  // React logs the caught errors, and "styled-jsx" is not compiled in the tests
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

test("the page is rendered with the navigation", () => {
  renderApp(() => <p>page content</p>);

  expect(screen.getByRole("link", { name: "Main" })).toBeInTheDocument();
  expect(screen.getByText("page content")).toBeInTheDocument();
  expect(document.querySelector("#mdx-error")).toBeNull();
});

test.each([
  ["an Error", new Error("page crashed")],
  ["a string", "page crashed"],
])("the error is displayed if the page throws %s", (_, error) => {
  renderApp(() => {
    throw error;
  });

  expect(document.querySelector("#mdx-error")?.textContent).toBe(
    "page crashed",
  );
  expect(screen.getByRole("link", { name: "Main" })).toBeInTheDocument();
});
