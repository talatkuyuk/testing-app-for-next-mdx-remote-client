import type { ReactNode } from "react";
import { renderToReadableStream } from "react-dom/server";
import { prerender } from "react-dom/static";

/**
 * Renders a page consisting of two panels (see "TableResult") and returns the panels.
 *
 * The panels contain nested async server components, which "@testing-library/react"
 * can't render, so the page is rendered by the server renderer of React.
 */
export async function renderPanels(page: ReactNode) {
  const { prelude } = await prerender(page, {
    progressiveChunkSize: Infinity, // keeps the content of Suspense boundaries inline
    onError(error) {
      throw error;
    },
  });

  return getPanels(await new Response(prelude).text());
}

/** Returns the panels as they are streamed first, before the content is ready. */
export async function renderLoadingPanels(page: ReactNode) {
  const stream = await renderToReadableStream(page, {
    onError() {}, // the rest of the stream is cancelled on purpose
  });

  const reader = stream.getReader();
  const { value } = await reader.read();
  await reader.cancel();

  return getPanels(new TextDecoder().decode(value));
}

function getPanels(html: string) {
  document.body.innerHTML = html;

  const panels = document.querySelectorAll<HTMLElement>(
    "table.result > tbody > tr > td",
  );

  if (panels.length !== 2) {
    throw new Error(`Expected 2 panels, but found ${panels.length}`);
  }

  return { evaluate: panels[0], mdxRemote: panels[1] };
}

export type Panels = ReturnType<typeof getPanels>;
