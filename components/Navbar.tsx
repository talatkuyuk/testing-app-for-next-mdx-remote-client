"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const Navbar = () => {
  const path = usePathname();
  const current = path === null ? null : path.split("/")[1] || "main";

  const getStyle = (name: string) => ({
    textDecoration: current === name ? "underline" : "unset",
    color: current === name ? "blue" : "black",
  });

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-start",
        columnGap: "2rem",
        marginBottom: "1rem",
      }}
    >
      <Link href="/" style={getStyle("main")}>
        Main
      </Link>
      <Link href="/static-docs" style={getStyle("static-docs")}>
        Static Docs
      </Link>
      <Link href="/dynamic-docs" style={getStyle("dynamic-docs")}>
        Dynamic Docs
      </Link>
      <Link href="/static-blog" style={getStyle("static-blog")}>
        Static Blog
      </Link>
      <Link href="/dynamic-blog" style={getStyle("dynamic-blog")}>
        Dynamic Blog
      </Link>
      <Link href="/lazy-blog" style={getStyle("lazy-blog")}>
        Lazy Blog
      </Link>
      <Link href="/about" style={getStyle("about")}>
        About
      </Link>
    </div>
  );
};

export default Navbar;
