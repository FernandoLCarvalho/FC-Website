import type { Metadata } from "next";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://fernando-carvalho-eosin.vercel.app";
const siteTitle = "Fernando Carvalho Portfolio";
const siteDescription =
  "Software engineer focused on React/Next.js product interfaces, API integration and spec-driven AI workflows.";
const socialPreviewImage = "/social-preview.png";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: siteUrl,
    siteName: siteTitle,
    type: "website",
    images: [
      {
        url: socialPreviewImage,
        width: 1200,
        height: 630,
        alt: "Fernando Carvalho portfolio preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [socialPreviewImage],
  },
  manifest: "/manifest.json",
  icons: {
    icon: { url: "/favicon.ico", type: "image/x-icon", sizes: "1563x1563" },
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
};
