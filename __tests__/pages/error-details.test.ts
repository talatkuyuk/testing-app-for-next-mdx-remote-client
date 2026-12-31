import { serialize } from "next-mdx-remote-client/serialize";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import * as DynamicBlog from "@/pages/dynamic-blog/[slug]";
import * as LazyBlog from "@/pages/lazy-blog/[slug]";
import * as TestAsync from "@/pages/static-blog/test-async";
import * as TestBasic from "@/pages/static-blog/test-basic";
import * as TestContext from "@/pages/static-blog/test-context";
import * as TestError from "@/pages/static-blog/test-error";
import * as TestErrorPath from "@/pages/static-blog/test-error-path";
import * as TestMarkdown from "@/pages/static-blog/test-markdown";
import * as TestProvider from "@/pages/static-blog/test-provider";
import * as TestProviderOuter from "@/pages/static-blog/test-provider-outer";
import * as TestToc from "@/pages/static-blog/test-toc";
import * as TestToc2 from "@/pages/static-blog/test-toc2";

import { loadProps } from "../helpers/renderPage";

// most of the sources have no error, so the failure is simulated
vi.mock("next-mdx-remote-client/serialize", () => ({ serialize: vi.fn() }));

const STACK = "Error: compile error\n    at /server/path/file.js:1:1";
const CAUSE_STACK = "Error: cause\n    at /server/path/plugin.js:1:1";

const consoleError = vi.spyOn(console, "error");

beforeEach(() => {
  consoleError.mockReset().mockImplementation(() => {});
  vi.mocked(serialize).mockResolvedValue({
    frontmatter: { title: "Title" },
    scope: {},
    error: {
      name: "Error",
      message: "compile error",
      stack: STACK,
      cause: { name: "Error", message: "cause", stack: CAUSE_STACK },
    },
  });
});

afterEach(() => {
  vi.mocked(serialize).mockReset();
});

const params = { slug: "test-basic-mdx" };

test.each<[string, () => Promise<{ props: object }>]>([
  ["dynamic-blog/[slug]", () => DynamicBlog.getStaticProps({ params })],
  ["lazy-blog/[slug]", () => LazyBlog.getStaticProps({ params })],
  ["static-blog/test-async", TestAsync.getStaticProps],
  ["static-blog/test-basic", TestBasic.getStaticProps],
  ["static-blog/test-context", TestContext.getStaticProps],
  ["static-blog/test-error", TestError.getStaticProps],
  ["static-blog/test-error-path", TestErrorPath.getStaticProps],
  ["static-blog/test-markdown", TestMarkdown.getStaticProps],
  ["static-blog/test-provider", TestProvider.getStaticProps],
  ["static-blog/test-provider-outer", TestProviderOuter.getStaticProps],
  ["static-blog/test-toc", TestToc.getStaticProps],
  ["static-blog/test-toc2", TestToc2.getStaticProps],
])(
  "/%s: only the name and the message of the error are sent to the browser",
  async (_, getStaticProps) => {
    const props = await loadProps(getStaticProps());

    expect(props).toHaveProperty("mdxSource", {
      frontmatter: { title: "Title" },
      scope: {},
      error: { name: "Error", message: "compile error" },
    });

    // the message and the place in the plugin are still available on the server
    expect(consoleError.mock.calls).toEqual([["compile error"], [CAUSE_STACK]]);
  },
);

test.each([
  ["a syntax error in the MDX", { name: "1:1", message: "cause", stack: "" }],
  [
    "an invalid frontmatter",
    { name: "YAMLParseError", message: "cause", stack: CAUSE_STACK },
  ],
])("only the message is logged for %s", async (_, cause) => {
  vi.mocked(serialize).mockResolvedValue({
    frontmatter: { title: "Title" },
    scope: {},
    error: {
      name: "Error",
      message: "compile error",
      stack: STACK,
      cause,
    },
  });

  await loadProps(TestError.getStaticProps());

  expect(consoleError.mock.calls).toEqual([["compile error"]]);
});
