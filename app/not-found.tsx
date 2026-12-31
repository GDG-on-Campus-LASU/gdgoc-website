import type { Metadata } from "next";
import Link from "next/link";
import { Masthead } from "./Masthead";
import { SiteFooter } from "./SiteFooter";

export const metadata: Metadata = { title: "Page not found | GDGOC LASU" };

export default function NotFound() {
  return <>
    <Masthead />
    <main id="main" className="grid min-h-[60svh] content-center justify-items-start gap-5 bg-[var(--yellow)] px-[var(--gutter)] py-20">
      <h1 className="title-in text-5xl leading-none font-black tracking-tight sm:text-7xl">Page not found</h1>
      <p className="max-w-xl text-lg">This page doesn’t exist or has moved.</p>
      <Link className="btn-primary" href="/">Go to the home page</Link>
    </main>
    <SiteFooter />
  </>;
}
