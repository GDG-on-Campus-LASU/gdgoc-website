import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Providers from "./providers";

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
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body>
        <Providers>
          <Navbar />
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
