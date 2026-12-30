import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";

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
