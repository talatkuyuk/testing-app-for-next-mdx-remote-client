import { type SerializeResult } from "next-mdx-remote-client/serialize";
import { getFrontmatter } from "next-mdx-remote-client/utils";

import { Frontmatter } from "@/types";

/******************************************************/

export function getRandomInteger(min: number, max: number): number {
  min = Math.max(0, min);

  const randomFraction = Math.random();

  const randomInteger = Math.floor(randomFraction * (max - min + 1)) + min;

  return randomInteger;
}

/******************************************************/

export function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const obtainFrontmatter = (source: string): Frontmatter => {
  const frontmatter = getFrontmatter<Frontmatter>(source).frontmatter;

  return frontmatter;
};

/**
 * Returns the Title Case of a given string
 * https://stackoverflow.com/questions/196972/convert-string-to-title-case-with-javascript
 */
export function toTitleCase(str: string | undefined) {
  if (!str) return;

  return str.replace(/\b\w+('\w{1})?/g, function (txt) {
    return txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase();
  });
}

/******************************************************/

export function replaceLastDotWithDash(str: string): string {
  const lastDotIndex = str.lastIndexOf(".");
  if (lastDotIndex !== -1) {
    return str.slice(0, lastDotIndex) + "-" + str.slice(lastDotIndex + 1);
  }
  return str;
}

/******************************************************/

export function replaceLastDashWithDot(str: string): string {
  const lastDotIndex = str.lastIndexOf("-");
  if (lastDotIndex !== -1) {
    return str.slice(0, lastDotIndex) + "." + str.slice(lastDotIndex + 1);
  }
  return str;
}

/******************************************************/

export function getMarkdownExtension(
  fileName: `${string}.md` | `${string}.mdx`
): "md" | "mdx" {
  const match = fileName.match(/\.mdx?$/);

  return match![0].substring(1) as "md" | "mdx";
}

/******************************************************/

export function validateExports(
  format: "md" | "mdx" | undefined,
  mod: Record<string, unknown>,
  isExportsDisabled: boolean
) {
  const isEmptyExport = Object.keys(mod).length === 0;

  if (format === "md" && isEmptyExport)
    return "Markdown doesn't support exports";

  const { factorial, num } = mod as {
    factorial?: (n: unknown) => unknown;
    num?: unknown;
  };

  // "It has been proven that the exports from the mdx are validated."
  const proofForValidatedExports =
    factorial?.(num) === 720
      ? "validated exports"
      : "invalidated exports";

  // "It has been proven that all exports in the mdx document are removed."
  const proofForNoExports = isEmptyExport
    ? "all exports removed"
    : "invalidated removed exports";

  return isExportsDisabled ? proofForNoExports : proofForValidatedExports;
}

/******************************************************/

/**
 * The error of "serialize" has "stack" and "cause", which contain the file paths of the server.
 * Logs the error on the server, and keeps only "name" and "message" to send to the browser.
 */
export function omitErrorDetails(
  mdxSource: SerializeResult<Frontmatter>
): SerializeResult<Frontmatter> {
  if (!("error" in mdxSource)) return mdxSource;

  const { name, message, cause } = mdxSource.error;

  console.error(message);

  // it is empty for a syntax error in the MDX; it shows the place in the plugin if a plugin throws
  // for an invalid frontmatter, it shows only the files of the "yaml" package
  if (
    cause instanceof Object &&
    "stack" in cause &&
    cause.stack &&
    !("name" in cause && cause.name === "YAMLParseError")
  ) {
    console.error(cause.stack);
  }

  return { ...mdxSource, error: { name, message } };
}
