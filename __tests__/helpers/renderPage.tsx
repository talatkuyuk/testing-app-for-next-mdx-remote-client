import { act, render } from "@testing-library/react";
import type { ComponentType } from "react";

import { getPanels } from "./renderPanels";

/** Passes the props through JSON, as Next.js does for the pages in the "pages" directory. */
export async function loadProps<T extends { props: object }>(
  result: Promise<T>,
): Promise<T["props"]> {
  return JSON.parse(JSON.stringify((await result).props));
}

/** Renders a page of the "pages" directory on the client, and returns the panels. */
export async function renderPage<P extends object>(
  Page: ComponentType<P>,
  props: P,
) {
  // async act waits for the lazy loaded components (next/dynamic) as well
  await act(async () => {
    render(<Page {...props} />);
  });

  return getPanels();
}
