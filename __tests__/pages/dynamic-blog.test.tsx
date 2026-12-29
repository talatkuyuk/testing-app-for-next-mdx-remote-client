import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import DynamicBlog, {
  getStaticProps as getListProps,
} from "@/pages/dynamic-blog";
import TestPage, { getStaticProps } from "@/pages/dynamic-blog/[slug]";

import {
  expectContextValue,
  expectExportsMessage,
  expectMarkdown,
  expectNoBar,
  expectNoError,
  expectToc,
} from "../helpers/expectPanels";
import { loadProps, renderPage } from "../helpers/renderPage";

const renderPost = async (slug: string) =>
  renderPage(TestPage, await loadProps(getStaticProps({ params: { slug } })));

test("/dynamic-blog lists the pages", async () => {
  const result = await getListProps({});

  if (!("props" in result)) throw new Error("No props");

  render(<DynamicBlog posts={(await result.props).posts} />);

  expect(screen.getByText("Wellcome to dynamic blog")).toBeInTheDocument();
  expect(
    screen
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"))
      .sort(),
  ).toEqual([
    "/dynamic-blog/test-basic-mdx",
    "/dynamic-blog/test-context-mdx",
    "/dynamic-blog/test-markdown-md",
    "/dynamic-blog/test-toc-mdx",
  ]);
});

describe("/dynamic-blog/[slug]", () => {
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
