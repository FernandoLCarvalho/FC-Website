const DEFAULT_SITE_URL = "https://fernando-carvalho-eosin.vercel.app";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
  DEFAULT_SITE_URL;

export const SITE_NAME = "Fernando Carvalho Portfolio";

export const SOCIAL_PREVIEW = {
  url: "/social-preview.png",
  width: 1200,
  height: 630,
  alt: "Fernando Carvalho portfolio preview",
};

export const PAGE_PATHS = {
  HOME: "",
  ABOUT: "/about",
  PROJECTS: "/projects",
} as const;
