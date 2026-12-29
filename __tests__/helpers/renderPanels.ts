import type { ReactNode } from "react";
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

  document.body.innerHTML = await new Response(prelude).text();

  const panels = document.querySelectorAll<HTMLElement>(
    "table.result > tbody > tr > td",
  );

  if (panels.length !== 2) {
    throw new Error(`Expected 2 panels, but found ${panels.length}`);
  }

  return { evaluate: panels[0], mdxRemote: panels[1] };
}

export type Panels = Awaited<ReturnType<typeof renderPanels>>;
