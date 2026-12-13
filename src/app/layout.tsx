import type { Metadata, Viewport } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AMK Food Export | Authentic Sri Lankan foods since 1989",
  description:
    "AMK Food Export (Pvt) Ltd makes preservative-free Sri Lankan foods from 100% natural ingredients: kithul treacle, sambols, curries, pickles, brined vegetables, spices and more. ISO 22000, GMP and HACCP certified, exporting worldwide since 1989.",
  icons: { icon: "/images/brand/amk-logo.png" },
};

export const viewport: Viewport = {
  themeColor: "#e9e8ed",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      {/* Browser extensions (e.g. ColorZilla's cz-shortcut-listen) add attributes to <body>
          before React loads; this ignores those on <body> only, not in the page content. */}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
