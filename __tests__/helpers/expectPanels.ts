import { within } from "@testing-library/react";
import { expect } from "vitest";

import type { Panels } from "./renderPanels";

const BAR_MESSAGE =
  "Imports work, so I am able to say HELLO from imported <Bar /> component.";

const bothPanels = (panels: Panels) =>
  [
    ["evaluate", panels.evaluate],
    ["MDXRemote", panels.mdxRemote],
  ] as const;

/** the message about the exports is displayed only in the "evaluate" panel */
export function expectExportsMessage(panels: Panels, message: string) {
  expect(
    panels.evaluate.querySelector(".left-corner-absolute-note"),
  ).toHaveTextContent(new RegExp(`^${message}$`));
}

/** nothing but the loading message is displayed */
export function expectLoading(panels: Panels) {
  for (const [name, panel] of bothPanels(panels)) {
    expect(panel.querySelector("#mdx-loading"), name).toBeInTheDocument();
    expect(panel, name).toHaveTextContent(/^Loading the article\.\.\.$/);
  }
}

export function expectNoError(panels: Panels) {
  for (const [name, panel] of bothPanels(panels)) {
    expect(panel.querySelector("#mdx-error"), name).toBeNull();
  }
}

export function expectBar(panels: Panels) {
  for (const [name, panel] of bothPanels(panels)) {
    expect(panel.querySelector(".bar-content"), name).toHaveTextContent(
      BAR_MESSAGE,
    );
  }
}

/** the content is rendered, but the imported component is not */
export function expectNoBar(panels: Panels) {
  for (const [name, panel] of bothPanels(panels)) {
    expect(
      within(panel).getByRole("heading", { name: "Section 1" }),
      name,
    ).toBeInTheDocument();
    expect(panel.querySelector(".bar-content"), name).toBeNull();
  }
}

export function expectToc(panels: Panels) {
  for (const [name, panel] of bothPanels(panels)) {
    const toc = within(panel)
      .getByText("VERY SIMPLE TABLE OF CONTENTS")
      .closest("details")!;

    expect(
      within(toc).getByText("Section 1").closest("li a"),
      name,
    ).toHaveAttribute("href", "#section-1");
  }
}

/** javascript expressions are just text, and React components are stripped out */
export function expectMarkdown(panels: Panels) {
  for (const [name, panel] of bothPanels(panels)) {
    expect(
      within(panel).getByRole("heading", { level: 1 }),
      name,
    ).toHaveTextContent("{frontmatter.title}");
    expect(
      within(panel).getByRole("heading", { name: "Section 1" }),
      name,
    ).toBeInTheDocument();
    expect(panel.querySelector(".bar-content"), name).toBeNull();
  }
}

export function expectCompileError(panels: Panels) {
  for (const [name, panel] of bothPanels(panels)) {
    expect(panel.querySelector("#mdx-error"), name).toHaveTextContent(
      "[next-mdx-remote-client] error compiling MDX",
    );
    expect(panel.querySelector("#mdx-source"), name).toHaveTextContent(
      "Test MDX with Syntax Error",
    );
  }
}
