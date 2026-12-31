import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import StaticDocs from "@/app/static-docs/page";
import TestBasicLoading from "@/app/static-docs/test-basic/loading";
import TestBasic, {
  generateMetadata as getTestBasicMetadata,
} from "@/app/static-docs/test-basic/page";
import TestErrorLoading from "@/app/static-docs/test-error/loading";
import TestError, {
  generateMetadata as getTestErrorMetadata,
} from "@/app/static-docs/test-error/page";
import TestErrorPathLoading from "@/app/static-docs/test-error-path/loading";
import TestErrorPath, {
  generateMetadata as getTestErrorPathMetadata,
} from "@/app/static-docs/test-error-path/page";
import TestEsmLoading from "@/app/static-docs/test-esm/loading";
import TestEsm, {
  generateMetadata as getTestEsmMetadata,
} from "@/app/static-docs/test-esm/page";
import TestMarkdownLoading from "@/app/static-docs/test-markdown/loading";
import TestMarkdown, {
  generateMetadata as getTestMarkdownMetadata,
} from "@/app/static-docs/test-markdown/page";
import TestTocLoading from "@/app/static-docs/test-toc/loading";
import TestToc, {
  generateMetadata as getTestTocMetadata,
} from "@/app/static-docs/test-toc/page";
import TestToc2Loading from "@/app/static-docs/test-toc2/loading";
import TestToc2, {
  generateMetadata as getTestToc2Metadata,
} from "@/app/static-docs/test-toc2/page";

import {
  expectBar,
  expectCompileError,
  expectExportsMessage,
  expectLoading,
  expectMarkdown,
  expectNoBar,
  expectNoError,
  expectToc,
} from "../helpers/expectPanels";
import { renderLoadingPanels, renderPanels } from "../helpers/renderPanels";

test("/static-docs lists the pages", async () => {
  render(await StaticDocs());

  expect(screen.getByText("Wellcome to static docs")).toBeInTheDocument();
  expect(
    screen.getAllByRole("link").map((link) => link.getAttribute("href")),
  ).toEqual([
    "/static-docs/test-basic",
    "/static-docs/test-toc",
    "/static-docs/test-toc2",
    "/static-docs/test-error",
    "/static-docs/test-error-path",
    "/static-docs/test-esm",
    "/static-docs/test-markdown",
  ]);
});

describe("/static-docs/*", () => {
  test.each([
    ["test-basic", getTestBasicMetadata, "Test MDX with Disabling Imports/Exports"],
    ["test-toc", getTestTocMetadata, "Test MDX with Table Of Contents"],
    ["test-toc2", getTestToc2Metadata, "Test MDX with Table Of Contents"],
    ["test-error", getTestErrorMetadata, "Test MDX with Syntax Error"],
    ["test-error-path", getTestErrorPathMetadata, "Test MDX with Syntax Error"],
    ["test-esm", getTestEsmMetadata, "Test MDX with Enabling Imports/Exports"],
    ["test-markdown", getTestMarkdownMetadata, "Test MDX Syntax in Markdown 'md' File"],
  ])("%s: has its own title", async (_, getMetadata, title) => {
    expect((await getMetadata()).title).toBe(title);
  });

  test.each([
    ["test-basic", TestBasic, TestBasicLoading],
    ["test-toc", TestToc, TestTocLoading],
    ["test-toc2", TestToc2, TestToc2Loading],
    ["test-error", TestError, TestErrorLoading],
    ["test-error-path", TestErrorPath, TestErrorPathLoading],
    ["test-esm", TestEsm, TestEsmLoading],
    ["test-markdown", TestMarkdown, TestMarkdownLoading],
  ])("%s: the loading state is displayed first", async (_, Page, Loading) => {
    // during the navigation to the page
    expectLoading(await renderPanels(<Loading />));

    // while the content of the panels is being prepared
    expectLoading(await renderLoadingPanels(<Page />));
  });

  test("test-basic: imports and exports are disabled", async () => {
    const panels = await renderPanels(<TestBasic />);

    expectNoError(panels);
    expectNoBar(panels);
    expectExportsMessage(panels, "all exports removed");
  });

  test("test-esm: the imported <Bar /> is rendered", async () => {
    const panels = await renderPanels(<TestEsm />);

    expectNoError(panels);
    expectBar(panels);
    expectExportsMessage(panels, "validated exports");
  });

  test.each([
    ["test-toc", TestToc],
    ["test-toc2", TestToc2],
  ])("%s: the table of contents is rendered", async (_, Page) => {
    const panels = await renderPanels(<Page />);

    expectNoError(panels);
    expectToc(panels);
    expectExportsMessage(panels, "validated exports");
  });

  test("test-markdown: the content is treated as markdown", async () => {
    const panels = await renderPanels(<TestMarkdown />);

    expectNoError(panels);
    expectMarkdown(panels);
    expectExportsMessage(panels, "Markdown doesn't support exports");
  });

  test("test-error: the compile error is displayed", async () => {
    const panels = await renderPanels(<TestError />);

    expectCompileError(panels);
  });

  test("test-error-path: the compile error has the file name", async () => {
    const panels = await renderPanels(<TestErrorPath />);

    expectCompileError(panels, "data/test-error-compile.mdx");
  });
});
