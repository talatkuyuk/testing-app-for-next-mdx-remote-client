import { act, render, screen, waitFor } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";

import StaticBlog from "@/pages/static-blog";
import * as TestAsync from "@/pages/static-blog/test-async";
import * as TestBasic from "@/pages/static-blog/test-basic";
import * as TestContext from "@/pages/static-blog/test-context";
import * as TestError from "@/pages/static-blog/test-error";
import * as TestErrorPath from "@/pages/static-blog/test-error-path";
import * as TestMarkdown from "@/pages/static-blog/test-markdown";
import * as TestProvider from "@/pages/static-blog/test-provider";
import * as TestProviderOuter from "@/pages/static-blog/test-provider-outer";
import * as TestToc from "@/pages/static-blog/test-toc";
import * as TestToc2 from "@/pages/static-blog/test-toc2";

import {
  expectCompileError,
  expectContextValue,
  expectExportsMessage,
  expectImportError,
  expectLoading,
  expectMarkdown,
  expectNoBar,
  expectNoError,
  expectOuterProviderComponent,
  expectProvidedComponents,
  expectToc,
} from "../helpers/expectPanels";
import { loadProps, renderPage } from "../helpers/renderPage";

afterEach(() => {
  vi.useRealTimers();
});

test("/static-blog lists the pages", () => {
  render(<StaticBlog />);

  expect(screen.getByText("Wellcome to static blog")).toBeInTheDocument();
  expect(
    screen.getAllByRole("link").map((link) => link.getAttribute("href")),
  ).toEqual([
    "/static-blog/test-basic",
    "/static-blog/test-context",
    "/static-blog/test-provider",
    "/static-blog/test-provider-outer",
    "/static-blog/test-error",
    "/static-blog/test-error-path",
    "/static-blog/test-toc",
    "/static-blog/test-toc2",
    "/static-blog/test-full-client?slug=test-basic-mdx",
    "/static-blog/test-full-client?slug=test-context-mdx",
    "/static-blog/test-markdown",
    "/static-blog/test-async",
  ]);
});

describe("/static-blog/*", () => {
  test("test-basic: imports and exports are disabled", async () => {
    const props = await loadProps(TestBasic.getStaticProps());
    const panels = await renderPage(TestBasic.default, props);

    expectNoError(panels);
    expectNoBar(panels);
    expectExportsMessage(panels, "all exports removed");
  });

  test("test-context: the context is consumed, and updated by the effect", async () => {
    const props = await loadProps(TestContext.getStaticProps());

    vi.useFakeTimers();

    const panels = await renderPage(TestContext.default, props);

    expectNoError(panels);
    expectContextValue(panels, "demo started");
    expectExportsMessage(panels, "validated exports");

    // the counter in the provider counts down from 10
    for (let i = 0; i < 10; i++) {
      await act(() => vi.advanceTimersByTimeAsync(1000));
    }

    expectContextValue(panels, "demo ended");
  });

  test("test-provider: the components come from MDXProvider", async () => {
    const props = await loadProps(TestProvider.getStaticProps());
    const panels = await renderPage(TestProvider.default, props);

    expectNoError(panels);
    expectProvidedComponents(panels);
    expectExportsMessage(panels, "all exports removed");
  });

  test("test-provider-outer: the component of the outer MDXProvider is rendered", async () => {
    const props = await loadProps(TestProviderOuter.getStaticProps());
    const panels = await renderPage(TestProviderOuter.default, props);

    expectNoError(panels);
    expectOuterProviderComponent(panels);
    expectExportsMessage(panels, "all exports removed");
  });

  test.each([
    ["test-toc", TestToc],
    ["test-toc2", TestToc2],
  ])("%s: the table of contents is rendered", async (_, page) => {
    const props = await loadProps(page.getStaticProps());
    const panels = await renderPage(page.default, props);

    expectNoError(panels);
    expectToc(panels);
    expectExportsMessage(panels, "validated exports");
  });

  test("test-markdown: the content is treated as markdown", async () => {
    const props = await loadProps(TestMarkdown.getStaticProps());
    const panels = await renderPage(TestMarkdown.default, props);

    expectNoError(panels);
    expectMarkdown(panels);
    expectExportsMessage(panels, "Markdown doesn't support exports");
  });

  test("test-error: the compile error is displayed", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const props = await loadProps(TestError.getStaticProps());

    // the details are logged on the server
    expect(consoleError).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("error compiling MDX"),
    );
    consoleError.mockRestore();

    // and the file paths are not sent to the browser
    expect(JSON.stringify(props)).not.toContain(process.cwd());

    const panels = await renderPage(TestError.default, props);

    expectCompileError(panels);
  });

  test("test-error-path: the compile error has the file name", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const props = await loadProps(TestErrorPath.getStaticProps());

    // also in the log of the server
    expect(consoleError).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining(
        "error compiling MDX in data/test-error-compile.mdx:",
      ),
    );
    consoleError.mockRestore();

    const panels = await renderPage(TestErrorPath.default, props);

    expectCompileError(panels, "data/test-error-compile.mdx");
  });

  // It is experimental, "import" in the mdx doesn't work on the client in the pages directory
  test("test-async: the import error is displayed after loading", async () => {
    const props = (await loadProps(
      TestAsync.getStaticProps(),
    )) as ComponentProps<typeof TestAsync.default>;

    const panels = await renderPage(TestAsync.default, props);

    expectLoading(panels);

    await waitFor(() => expectImportError(panels, "Bar.mjs"), {
      timeout: 4000,
    });
  });
});
