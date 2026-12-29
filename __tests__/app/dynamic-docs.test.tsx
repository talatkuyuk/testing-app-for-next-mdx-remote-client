import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import DynamicDocs from "@/app/dynamic-docs/page";
import Loading from "@/app/dynamic-docs/[slug]/loading";
import Post from "@/app/dynamic-docs/[slug]/page";

import {
  expectBar,
  expectExportsMessage,
  expectLoading,
  expectMarkdown,
  expectNoBar,
  expectNoError,
  expectToc,
} from "../helpers/expectPanels";
import { renderLoadingPanels, renderPanels } from "../helpers/renderPanels";

const getPost = (slug: string) => <Post params={Promise.resolve({ slug })} />;

const renderPost = (slug: string) => renderPanels(getPost(slug));

test("/dynamic-docs lists the pages", async () => {
  render(await DynamicDocs());

  expect(screen.getByText("Wellcome to dynamic docs")).toBeInTheDocument();
  expect(
    screen
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"))
      .sort(),
  ).toEqual([
    "/dynamic-docs/test-basic-mdx",
    "/dynamic-docs/test-esm-mdx",
    "/dynamic-docs/test-markdown-md",
    "/dynamic-docs/test-toc-mdx",
  ]);
});

describe("/dynamic-docs/[slug]", () => {
  test.each(["unknown", "unknown-mdx"])(
    "%s: the source is not found",
    async (slug) => {
      render(await Post({ params: Promise.resolve({ slug }) }));

      expect(
        screen.getByText("The source could not found !"),
      ).toBeInTheDocument();
      expect(screen.queryByRole("table")).toBeNull();
    },
  );

  test("the loading state is displayed during the navigation", async () => {
    expectLoading(await renderPanels(<Loading />));
  });

  test.each([
    "test-basic-mdx",
    "test-esm-mdx",
    "test-toc-mdx",
    "test-markdown-md",
  ])("%s: the loading state is displayed first", async (slug) => {
    expectLoading(await renderLoadingPanels(getPost(slug)));
  });

  test("test-basic-mdx: imports and exports are disabled", async () => {
    const panels = await renderPost("test-basic-mdx");

    expectNoError(panels);
    expectNoBar(panels);
    expectExportsMessage(panels, "all exports removed");
  });

  test("test-esm-mdx: the imported <Bar /> is rendered", async () => {
    const panels = await renderPost("test-esm-mdx");

    expectNoError(panels);
    expectBar(panels);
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
