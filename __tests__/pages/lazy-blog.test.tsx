import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

import LazyBlog, { getStaticProps as getListProps } from "@/pages/lazy-blog";
import TestPage, { getStaticProps } from "@/pages/lazy-blog/[slug]";

import {
  expectContextValue,
  expectExportsMessage,
  expectMarkdown,
  expectNoBar,
  expectNoError,
  expectToc,
} from "../helpers/expectPanels";
import { mockIdle } from "../helpers/mockIdle";
import { loadProps, renderPage } from "../helpers/renderPage";
import { getPanels, renderToHtml } from "../helpers/renderPanels";

const getProps = (slug: string) =>
  loadProps(getStaticProps({ params: { slug } }));

/** Renders the page on the client, and waits for the lazy content. */
async function renderPost(slug: string) {
  const idle = mockIdle();
  const panels = await renderPage(TestPage, await getProps(slug));

  await idle.becomeIdle();

  return panels;
}

test("/lazy-blog lists the pages", async () => {
  const result = await getListProps({});

  if (!("props" in result)) throw new Error("No props");

  render(<LazyBlog posts={(await result.props).posts} />);

  expect(screen.getByText("Wellcome to lazy blog")).toBeInTheDocument();
  expect(
    screen
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"))
      .sort(),
  ).toEqual([
    "/lazy-blog/test-basic-mdx",
    "/lazy-blog/test-context-mdx",
    "/lazy-blog/test-markdown-md",
    "/lazy-blog/test-toc-mdx",
  ]);
});

describe("/lazy-blog/[slug] laziness", () => {
  const clickCounters = async () => {
    const { left, right } = getPanels();

    for (const { element } of [left, right]) {
      await act(async () => {
        fireEvent.click(within(element).getByText(/^Count: \d$/));
      });
    }
  };

  const expectCounters = (text: string) => {
    const { left, right } = getPanels();

    for (const { name, element } of [left, right]) {
      expect(element.querySelector(".counter-button"), name).toHaveTextContent(
        text,
      );
    }
  };

  test("the server-rendered content is preserved, and hydrated when the browser is idle", async () => {
    const props = await getProps("test-basic-mdx");

    // on the server
    vi.stubGlobal("window", undefined);
    const html = await renderToHtml(<TestPage {...props} />);
    vi.unstubAllGlobals();

    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);

    expectNoBar(getPanels());

    // on the client, the content is visible but not interactive yet
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const idle = mockIdle();

    await act(async () => {
      render(<TestPage {...props} />, { container, hydrate: true });
    });

    expectNoBar(getPanels());
    await clickCounters();
    expectCounters("Count: 0");

    // hydrated
    await idle.becomeIdle();

    expectNoBar(getPanels());
    await clickCounters();
    expectCounters("Count: 1");

    // no hydration error, except the warning caused by running
    // the server and the client renderers in the same process here
    const errors = consoleError.mock.calls.filter(
      ([message]) =>
        !String(message).startsWith("Detected multiple renderers concurrently"),
    );
    consoleError.mockRestore();
    expect(errors).toEqual([]);
  });

  test("without server rendering, the content is empty until the browser is idle", async () => {
    const props = await getProps("test-basic-mdx");
    const idle = mockIdle();
    const { left, right } = await renderPage(TestPage, props);

    for (const { name, element } of [left, right]) {
      expect(element.querySelector("#mdx-layout"), name).toBeNull();
    }

    await idle.becomeIdle();

    for (const { name, element } of [left, right]) {
      expect(element.querySelector("#mdx-layout"), name).toBeInTheDocument();
    }
  });
});

describe("/lazy-blog/[slug]", () => {
  test("test-basic-mdx: imports and exports are disabled", async () => {
    const panels = await renderPost("test-basic-mdx");

    expectNoError(panels);
    expectNoBar(panels);
    expectExportsMessage(panels, "all exports removed");
  });

  test("test-context-mdx: the context is consumed", async () => {
    const panels = await renderPost("test-context-mdx");

    expectNoError(panels);
    expectContextValue(panels, "demo started");
    expectExportsMessage(panels, "validated exports");
  });

  test("test-toc-mdx: the table of contents is rendered", async () => {
    const panels = await renderPost("test-toc-mdx");

    expectNoError(panels);
    expectToc(panels);
    expectExportsMessage(panels, "validated exports");
  });

  test("test-markdown-md: the content is treated as markdown", async () => {
    const panels = await renderPost("test-markdown-md");

    expectNoError(panels);
    expectMarkdown(panels);
    expectExportsMessage(panels, "Markdown doesn't support exports");
  });
});
