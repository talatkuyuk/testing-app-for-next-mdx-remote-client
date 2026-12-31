import { within } from "@testing-library/react";
import { expect } from "vitest";

import type { Panels } from "./renderPanels";

const BAR_MESSAGE =
  "Imports work, so I am able to say HELLO from imported <Bar /> component.";

/** the message about the exports is displayed only in the left panel */
export function expectExportsMessage(panels: Panels, message: string) {
  expect(
    panels.left.element.querySelector(".left-corner-absolute-note"),
  ).toHaveTextContent(new RegExp(`^${message}$`));
}

/** the loading message is displayed, but not the content */
export function expectLoading(panels: Panels) {
  for (const { name, element: panel } of [panels.left, panels.right]) {
    expect(panel.querySelector("#mdx-loading"), name).toBeInTheDocument();
    expect(panel.querySelector("#mdx-loading"), name).toHaveTextContent(
      /^Loading the article\.\.\.$/,
    );
    expect(panel.querySelector("#mdx-layout"), name).toBeNull();
  }
}

export function expectNoError(panels: Panels) {
  for (const { name, element: panel } of [panels.left, panels.right]) {
    expect(panel.querySelector("#mdx-error"), name).toBeNull();
  }
}

export function expectBar(panels: Panels) {
  for (const { name, element: panel } of [panels.left, panels.right]) {
    expect(panel.querySelector(".bar-content"), name).toHaveTextContent(
      BAR_MESSAGE,
    );
  }
}

/** the content is rendered, but the imported component is not */
export function expectNoBar(panels: Panels) {
  for (const { name, element: panel } of [panels.left, panels.right]) {
    expect(
      within(panel).getByRole("heading", { name: "Section 1" }),
      name,
    ).toBeInTheDocument();
    expect(panel.querySelector(".bar-content"), name).toBeNull();
  }
}

export function expectToc(panels: Panels) {
  for (const { name, element: panel } of [panels.left, panels.right]) {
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
  for (const { name, element: panel } of [panels.left, panels.right]) {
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

/** the message has the file name only if the path is given with the source */
export function expectCompileError(panels: Panels, path?: string) {
  const file = path ? ` in ${path}` : "";
  const message = `[next-mdx-remote-client] error compiling MDX${file}:`;

  for (const { name, element: panel } of [panels.left, panels.right]) {
    expect(panel.querySelector("#mdx-error"), name).toHaveTextContent(
      message,
    );
    expect(panel.querySelector("#mdx-source"), name).toHaveTextContent(
      "Test MDX with Syntax Error",
    );
  }
}

/** the components are provided by the "MDXProvider", not passed to the panels */
export function expectProvidedComponents(panels: Panels) {
  for (const { name, element: panel } of [panels.left, panels.right]) {
    expect(panel.querySelector(".hello-content"), name).toHaveTextContent(
      "Hello {props.foo} is working.",
    );
    expect(
      within(panel).getByRole("button", { name: "Count: 0" }),
      name,
    ).toBeInTheDocument();
  }
}

export function expectOuterProviderComponent(panels: Panels) {
  for (const { name, element: panel } of [panels.left, panels.right]) {
    expect(panel.querySelector(".outer-content"), name).toHaveTextContent(
      "I am a component coming from outer MDXProvider",
    );
  }
}

export function expectContextValue(panels: Panels, value: string) {
  for (const { name, element: panel } of [panels.left, panels.right]) {
    expect(panel.querySelector(".demo-context"), name).toHaveTextContent(
      new RegExp(`^Context Consumer: "${value}"`),
    );
  }
}

export function expectImportError(panels: Panels, moduleName: string) {
  for (const { name, element: panel } of [panels.left, panels.right]) {
    expect(panel.querySelector("#mdx-error"), name).toHaveTextContent(
      moduleName,
    );
    expect(
      panel.querySelector("#mdx-compiled-source"),
      name,
    ).toBeInTheDocument();
  }
}

export function expectErrorMessage(panels: Panels, message: string) {
  for (const { name, element: panel } of [panels.left, panels.right]) {
    expect(panel.querySelector("#mdx-error")?.textContent, name).toBe(message);
  }
}
