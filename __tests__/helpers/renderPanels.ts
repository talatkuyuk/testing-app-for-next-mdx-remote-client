import type { ReactNode } from "react";
import { renderToReadableStream } from "react-dom/server";
import { prerender } from "react-dom/static";

type Panel = {
  name: string;
  element: HTMLElement;
};

/** the two panels of a page (see the component "TableResult") */
export type Panels = {
  left: Panel;
  right: Panel;
};

/** Returns the panels in the current document. */
export function getPanels(): Panels {
  const headers = document.querySelectorAll("table.result > thead strong");
  const cells = document.querySelectorAll<HTMLElement>(
    "table.result > tbody > tr > td",
  );

  if (headers.length !== 2 || cells.length !== 2) {
    throw new Error(`Expected 2 panels, but found ${cells.length}`);
  }

  const [left, right] = Array.from(cells, (element, i) => ({
    name: headers[i].textContent ?? "",
    element,
  }));

  return { left, right };
}

/** Renders the page into HTML by the server renderer of React, waiting for all the content. */
export async function renderToHtml(page: ReactNode) {
  const { prelude } = await prerender(page, {
    progressiveChunkSize: Infinity, // keeps the content of Suspense boundaries inline
    onError(error) {
      throw error;
    },
  });

  return new Response(prelude).text();
}

/**
 * Renders a page having nested async server components, which
 * "@testing-library/react" can't render, and returns the panels.
 */
export async function renderPanels(page: ReactNode) {
  document.body.innerHTML = await renderToHtml(page);

  return getPanels();
}

/** Returns the panels as they are streamed first, before the content is ready. */
export async function renderLoadingPanels(page: ReactNode) {
  const stream = await renderToReadableStream(page, {
    onError() {}, // the rest of the stream is cancelled on purpose
  });

  const reader = stream.getReader();
  const { value } = await reader.read();
  await reader.cancel();

  document.body.innerHTML = new TextDecoder().decode(value);

  return getPanels();
}
