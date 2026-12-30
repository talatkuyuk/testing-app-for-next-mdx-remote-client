/**
 * Why is this test not in "lazy-blog.test.tsx"?
 *
 * It renders the page with both the server and the client renderers of React in the same
 * process. In development, React marks each context with the last renderer that used it, and
 * the mark of the server renderer remains after the test. So, the tests running after it in
 * the same file would print this warning, although they use only the client renderer:
 *
 * "Detected multiple renderers concurrently rendering the same context provider."
 *
 * Vitest isolates the test files, so the mark doesn't leak into the others from here.
 * Don't add other tests to this file. It is not a problem in the real application, since
 * the server and the browser don't share the contexts.
 */
import { act, fireEvent, render, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import TestPage, { getStaticProps } from "@/pages/lazy-blog/[slug]";

import { expectNoBar } from "../helpers/expectPanels";
import { mockIdle } from "../helpers/mockIdle";
import { loadProps } from "../helpers/renderPage";
import { getPanels, renderToHtml } from "../helpers/renderPanels";

const clickCounters = async () => {
  const { left, right } = getPanels();

  for (const { element } of [left, right]) {
    await act(async () => {
      fireEvent.click(within(element).getByText(/^Count: \d$/));
    });
  }
};

const expectCounters = (text: string) => {
  const { left, right } = getPanels();

  for (const { name, element } of [left, right]) {
    expect(element.querySelector(".counter-button"), name).toHaveTextContent(
      text,
    );
  }
};

test("/lazy-blog/[slug]: the server-rendered content is preserved, and hydrated when the browser is idle", async () => {
  const props = await loadProps(
    getStaticProps({ params: { slug: "test-basic-mdx" } }),
  );

  // on the server
  vi.stubGlobal("window", undefined);
  const html = await renderToHtml(<TestPage {...props} />);
  vi.unstubAllGlobals();

  const container = document.createElement("div");
  container.innerHTML = html;
  document.body.append(container);

  expectNoBar(getPanels());

  // on the client, the content is visible but not interactive yet
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  const idle = mockIdle();

  await act(async () => {
    render(<TestPage {...props} />, { container, hydrate: true });
  });

  expectNoBar(getPanels());
  await clickCounters();
  expectCounters("Count: 0");

  // hydrated
  await idle.becomeIdle();

  expectNoBar(getPanels());
  await clickCounters();
  expectCounters("Count: 1");

  // no hydration error, except the warning caused by running
  // the server and the client renderers in the same process here
  const errors = consoleError.mock.calls.filter(
    ([message]) =>
      !String(message).startsWith("Detected multiple renderers concurrently"),
  );
  consoleError.mockRestore();
  expect(errors).toEqual([]);
});
