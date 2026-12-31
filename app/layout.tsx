import type { Metadata } from "next";
import { Playful } from "./Playful";
import "./globals.css";
import "./chapter-pages.css";
import "./motion.css";
import "./tech.css";

export const metadata: Metadata = {
  title: "GDGOC LASU",
  description: "Learn, build and ship together with Google Developer Groups on Campus at Lagos State University.",
  icons: { icon: "/lasu/icon.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en" data-scroll-behavior="smooth"><body>{children}<Playful /></body></html>;
}
