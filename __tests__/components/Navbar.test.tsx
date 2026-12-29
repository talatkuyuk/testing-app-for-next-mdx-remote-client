import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import Navbar from "@/components/Navbar";

const navigation = vi.hoisted(() => ({ pathname: null as string | null }));

vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname }));

const getActiveLinks = () =>
  screen
    .getAllByRole("link")
    .filter((link) => link.style.textDecoration === "underline")
    .map((link) => link.textContent);

test.each([
  ["/", ["Main"]],
  ["/static-docs", ["Static Docs"]],
  ["/static-docs/test-toc", ["Static Docs"]],
  ["/dynamic-docs", ["Dynamic Docs"]],
  ["/static-blog", ["Static Blog"]],
  ["/dynamic-blog/test-basic-mdx", ["Dynamic Blog"]],
  ["/lazy-blog", ["Lazy Blog"]],
  ["/about", ["About"]],
  ["/unknown", []],
  [null, []],
])("the active link for the path %s is %j", (pathname, activeLinks) => {
  navigation.pathname = pathname;

  render(<Navbar />);

  expect(screen.getAllByRole("link")).toHaveLength(7);
  expect(getActiveLinks()).toEqual(activeLinks);
});

test("the active link follows the navigation", () => {
  navigation.pathname = "/about";
  const { rerender } = render(<Navbar />);
  expect(getActiveLinks()).toEqual(["About"]);

  navigation.pathname = "/static-blog";
  rerender(<Navbar />);
  expect(getActiveLinks()).toEqual(["Static Blog"]);
});
