import type { Metadata } from "next";
import { Figtree, Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Providers from "./providers";

// Figtree carries the landing page: the poster layout leans on weights 800-900
// for display type and 550 for body copy, so the full variable range is loaded.
const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "GDGOC LASU | Google Developer Groups On Campus",
  description:
    "Empowering Next-Gen Innovators at Lagos State University. Join a thriving community of developers, designers, and tech enthusiasts. Learn, connect, and build together.",
  keywords: [
    "GDG",
    "Google Developer Groups",
    "LASU",
    "Lagos State University",
    "tech community",
    "software engineering",
    "cloud",
    "AI",
  ],
  icons: {
    icon: "/gdg-favicon.gif",
  },
  openGraph: {
    title: "GDGOC LASU | Google Developer Groups On Campus",
    description:
      "Empowering Next-Gen Innovators at Lagos State University through technology, community, and mentorship.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${figtree.variable} ${inter.variable} ${spaceGrotesk.variable}`}>
      <body>
          <Navbar />
        <Providers>
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
