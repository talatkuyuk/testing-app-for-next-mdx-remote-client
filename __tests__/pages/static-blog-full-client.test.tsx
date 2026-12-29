import { waitFor } from "@testing-library/react";
import { NextRequest } from "next/server";
import { beforeEach, expect, test, vi } from "vitest";

import { GET } from "@/app/api/data/route";
import TestPage from "@/pages/static-blog/test-full-client";

import {
  expectContextValue,
  expectExportsMessage,
  expectLoading,
  expectNoBar,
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
async function renderFullClient(slug: string) {
  navigation.searchParams = new URLSearchParams({ slug });

  expectLoading(await renderPage(TestPage, {}));

  await waitFor(
    () => expect(document.querySelector("#mdx-loading")).toBeNull(),
    { timeout: 4000 },
  );

  return getPanels();
}

beforeEach(() => {
  // the requests are responded by the actual API route, without a server
  vi.stubGlobal("fetch", (url: URL) => GET(new NextRequest(url)));
});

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
