import type { Locale } from "@/utils/i18n/locale";

const DEFAULT_CONTACT_EMAIL = "nando_carvalhoo@hotmail.com";
const DEFAULT_GITHUB_URL = "https://github.com/FernandoLCarvalho";
const DEFAULT_LINKEDIN_URL = "https://www.linkedin.com/in/fernandolcarvalho/";

const RESUME_EN_PATH = "/resume/fernando-carvalho-resume-en.pdf";
const RESUME_PT_PATH = "/resume/fernando-carvalho-curriculo-pt.pdf";

export function resumePath(locale: Locale) {
  return locale === "pt" ? RESUME_PT_PATH : RESUME_EN_PATH;
}

function publicEnvValue(value: string | undefined) {
  const normalizedValue = value?.trim();

  return normalizedValue ? normalizedValue : null;
}

export const contact = {
  email:
    publicEnvValue(process.env.NEXT_PUBLIC_CONTACT_EMAIL) ??
    DEFAULT_CONTACT_EMAIL,
  githubUrl:
    publicEnvValue(process.env.NEXT_PUBLIC_GITHUB_URL) ?? DEFAULT_GITHUB_URL,
  linkedInUrl:
    publicEnvValue(process.env.NEXT_PUBLIC_LINKEDIN_URL) ??
    DEFAULT_LINKEDIN_URL,
  whatsAppPhoneNumber: publicEnvValue(process.env.NEXT_PUBLIC_PHONE_NUMBER),
};
