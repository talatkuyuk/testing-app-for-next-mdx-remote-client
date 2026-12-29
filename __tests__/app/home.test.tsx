import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import Home from "@/app/page";

import { mockFetch } from "../helpers/mockFetch";

test("/ page renders", async () => {
  const fetchMock = mockFetch({ name: "mocked-repo" });

  // async server components can't be rendered directly, so it is awaited first
  render(await Home());

  expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
    "https://api.github.com/repos/vercel/next.js",
  );
  expect(screen.getByRole("main")).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 4 })).toHaveTextContent(
    "Demo for next-mdx-remote-client",
  );
  expect(screen.getByText("mocked-repo")).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: "source code in github" }),
  ).toHaveAttribute(
    "href",
    "https://github.com/talatkuyuk/demo-next-mdx-remote-client",
  );
});
