import "./globals.css";
import "./ads-extra.css";
import type { Metadata } from "next";
import Header from "@/components/Header";
import ToTop from "@/components/ToTop";
import SiteFooter from "@/components/SiteFooter";
import { getCategoryTree } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Fastest Tesla",
  description: "News, reviews and racing for the fastest Teslas on the road.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const tree = await getCategoryTree(); // menu + footer follow Dashboard -> Categories
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo+Narrow:wght@400;500;600;700&family=Barlow+Condensed:wght@500;600;700&family=Roboto:wght@400;500;700&display=swap" />
      </head>
      <body>
        <Header tree={tree} />
        <main>{children}</main>
        <SiteFooter tree={tree} />
        <ToTop />
      </body>
    </html>
  );
}
