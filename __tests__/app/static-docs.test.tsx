import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import StaticDocs from "@/app/static-docs/page";
import TestBasic from "@/app/static-docs/test-basic/page";
import TestError from "@/app/static-docs/test-error/page";
import TestEsm from "@/app/static-docs/test-esm/page";
import TestMarkdown from "@/app/static-docs/test-markdown/page";
import TestToc from "@/app/static-docs/test-toc/page";
import TestToc2 from "@/app/static-docs/test-toc2/page";

import {
  expectBar,
  expectCompileError,
  expectExportsMessage,
  expectMarkdown,
  expectNoBar,
  expectNoError,
  expectToc,
} from "../helpers/expectPanels";
import { renderPanels } from "../helpers/renderPanels";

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
    "/static-docs/test-esm",
    "/static-docs/test-markdown",
  ]);
});

describe("/static-docs/*", () => {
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
});
