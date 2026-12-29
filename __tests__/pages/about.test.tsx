import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import About, { getStaticProps } from "@/pages/about";

import { mockFetch } from "../helpers/mockFetch";

test("/about page renders with the props from getStaticProps", async () => {
  const fetchMock = mockFetch({ name: "mocked-repo" });

  const { props } = await getStaticProps();

  render(<About {...props} />);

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
