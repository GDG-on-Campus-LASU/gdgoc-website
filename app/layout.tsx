import type { Metadata } from "next";
import "./globals.css";
import "./chapter-pages.css";
import "./motion.css";

export const metadata: Metadata = {
  title: "GDGOC LASU",
  description: "Learn, build and ship together with Google Developer Groups on Campus at Lagos State University.",
  icons: { icon: "/lasu/icon.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en"><body>{children}</body></html>;
}
