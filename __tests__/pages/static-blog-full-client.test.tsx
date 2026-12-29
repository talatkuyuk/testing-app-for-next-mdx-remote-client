import { waitFor } from "@testing-library/react";
import { NextRequest } from "next/server";
import { expect, test, vi } from "vitest";

import { GET } from "@/app/api/data/route";
import TestPage from "@/pages/static-blog/test-full-client";

import {
  expectContextValue,
  expectExportsMessage,
  expectLoading,
  expectNoBar,
  expectErrorMessage,
  expectNoError,
} from "../helpers/expectPanels";
import { renderPage } from "../helpers/renderPage";
import { getPanels } from "../helpers/renderPanels";

const navigation = vi.hoisted(() => ({ searchParams: new URLSearchParams() }));

vi.mock("next/router", () => ({ useRouter: () => ({ isReady: true }) }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => navigation.searchParams,
}));

/** Renders the page, which fetches and compiles the source in useEffect. */
async function renderFullClient(slug?: string) {
  navigation.searchParams = new URLSearchParams(slug && { slug });

  // the response is held until the loading state is checked
  const { promise: loadingChecked, resolve: release } =
    Promise.withResolvers<void>();

  // the requests are responded by the actual API route, without a server
  vi.stubGlobal("fetch", async (url: URL) => {
    await loadingChecked;
    return GET(new NextRequest(url));
  });

  expectLoading(await renderPage(TestPage, {}));
  release();

  await waitFor(
    () => expect(document.querySelector("#mdx-loading")).toBeNull(),
    { timeout: 4000 },
  );

  return getPanels();
}

test("test-full-client: test-basic-mdx is compiled on the client after loading", async () => {
  const panels = await renderFullClient("test-basic-mdx");

  expectNoError(panels);
  expectNoBar(panels);
  expectExportsMessage(panels, "all exports removed");
});

test("test-full-client: test-context-mdx consumes the context after loading", async () => {
  const panels = await renderFullClient("test-context-mdx");

  expectNoError(panels);
  expectContextValue(panels, "demo started");
  expectExportsMessage(panels, "validated exports");
});

test.each([
  [undefined, "Please add a query param 'slug' ending with '-mdx' or '-md'"],
  ["unknown-mdx", "The source file could not found"],
])(
  "test-full-client: the API error is displayed for the slug %s",
  async (slug, message) => {
    const panels = await renderFullClient(slug);

    expectErrorMessage(panels, message);
  },
);
