import { vi } from "vitest";

/** Replaces the global fetch, so the tests don't depend on the network. */
export function mockFetch(data: unknown) {
  const fetchMock = vi.fn<typeof fetch>(async () => Response.json(data));

  vi.stubGlobal("fetch", fetchMock);

  return fetchMock;
}
