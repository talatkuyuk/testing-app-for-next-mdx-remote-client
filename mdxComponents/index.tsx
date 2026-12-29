import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { type MDXComponents } from "next-mdx-remote-client/rsc";

import Button from "./Button";
import CountButton from "./CountButton";
import Hello from "./Hello";
import ContextConsumer from "./ContextConsumer";
import Toc from "./Toc";
import BlockQuote, { default as blockquote } from "./BlockQuote";
import Admonition, { admonition } from "./Admonition";
import pre from "./pre";

const DynamicComponent = dynamic(() => import("./dynamic"));

export const mdxComponents: MDXComponents = {
  Toc,
  Button,
  CountButton,
  Hello,
  Dynamic: () => <DynamicComponent />,
  strong: (props: React.ComponentPropsWithoutRef<"strong">) => (
    <strong className="custom-strong" {...props} />
  ),
  wrapper: (props: { children?: React.ReactNode }) => {
    return <div id="mdx-layout">{props.children}</div>;
  },
  Image, // Image: CustomImage,
  Link,
  blockquote,
  BlockQuote,
  admonition,
  Admonition,
  pre,
};

export const mdxComponentsWithContext = {
  ...mdxComponents,
  ContextConsumer,
};
