import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/constants/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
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
