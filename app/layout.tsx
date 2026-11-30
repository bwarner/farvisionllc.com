import type { Metadata } from "next";
import clsx from "clsx";
import { Antonio, Jost } from "next/font/google";
import PageLoadAnimation from "@/components/page-load";
import { PostHogProvider } from "@/components/posthog-provider";
import "./globals.css";
import { joinNames, productNames } from "./lib/legal";

const upcoming = joinNames(productNames("early-access", "in-development"));
const SITE_DESCRIPTION = `Software development, AI, and e-commerce setup from San Francisco. Maker of ${joinNames(productNames("live"))}${upcoming ? `, with ${upcoming} in development` : ""}.`;

const antonio = Antonio({ subsets: ["latin"], variable: "--font-antonio", weight: ["100", "400", "700"] });
const jost = Jost({ subsets: ["latin"], variable: "--font-jost", weight: ["400", "500", "700"] });

export const metadata: Metadata = {
  title: {
    default: "Farvision LLC | Software Development, AI & E-commerce",
    template: "%s | Farvision LLC",
  },
  description:
    SITE_DESCRIPTION,
  metadataBase: new URL("https://farvisionllc.com"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://farvisionllc.com",
    siteName: "Farvision LLC",
    title: "Farvision LLC | Software Development, AI & E-commerce",
    description:
      SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: "Farvision LLC | Software Development, AI & E-commerce",
    description:
      SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        suppressHydrationWarning={true}
        className={clsx(jost.variable, antonio.variable, "is-preload")}
      >
        <PostHogProvider>
          <PageLoadAnimation />
          {children}
        </PostHogProvider>
      </body>
    </html>
  );
}
