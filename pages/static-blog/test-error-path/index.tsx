import Head from "next/head";
import {
  serialize,
  type SerializeOptions,
  type SerializeResult,
} from "next-mdx-remote-client/serialize";

import {
  remarkRehypeOptions,
  recmaPlugins,
  rehypePlugins,
  remarkPlugins,
} from "@/utils/mdx";
import { getSource } from "@/utils/file";
import {
  getMarkdownExtension,
  getRandomInteger,
  omitErrorDetails,
} from "@/utils";
import { type Frontmatter } from "@/types";
import ErrorComponent from "@/components/ErrorComponent";
import TableResult from "@/components/TableResult";
import HydrateWithComponents from "@/components/HydrateWithComponents";
import MDXClientWithComponents from "@/components/MDXClientWithComponents";

type Props = {
  mdxSource?: SerializeResult<Frontmatter>;
  data?: {
    format: "md" | "mdx";
    source: string;
  };
};

/**
 * the mdx file has a syntax error intentionally which causes compile error
 * the path of the file is given with the source, so the error message has the file name
 */
export default function TestPage({ mdxSource, data }: Props) {
  if (!data || !mdxSource) {
    return (
      <>
        <Head>
          <title>Static Blog</title>
        </Head>
        <ErrorComponent error="The source could not found !" />
      </>
    );
  }

  return (
    <>
      <Head>
        <title>{mdxSource.frontmatter.title}</title>
      </Head>

      <TableResult leftColumnHeader="hydrate" rightColumnHeader="MDXClient">
        {/* on the left */}
        <HydrateWithComponents mdxSource={mdxSource} data={data} />

        {/* on the right */}
        <MDXClientWithComponents mdxSource={mdxSource} data={data} />
      </TableResult>
    </>
  );
}

export async function getStaticProps() {
  const file = "test-error-compile.mdx"; // the mdx file has a syntax error intentionally
  const format = getMarkdownExtension(file);
  const source = await getSource(file);

  if (!source) {
    return {
      props: {},
    };
  }

  const readingTime = `${getRandomInteger(4, 10)} min.`;

  const options: SerializeOptions = {
    disableImports: true,
    parseFrontmatter: true,
    scope: { readingTime, props: { foo: "{props.foo} is working." } },
    mdxOptions: {
      format,
      remarkPlugins,
      rehypePlugins,
      recmaPlugins,
      remarkRehypeOptions: format === "md" ? remarkRehypeOptions : undefined,
      development: process.env.NODE_ENV === "development", // for experimental
    },
  };

  const mdxSource = await serialize<Frontmatter>({
    source: { value: source, path: `data/${file}` },
    options,
  });

  return {
    props: {
      mdxSource: omitErrorDetails(mdxSource),
      data: {
        source, // I pass it for showing in case syntax error
        format, // I pass it for composing a message for validating exports
      },
    },
  };
}
