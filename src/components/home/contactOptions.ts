import { trackContactClicked, trackResumeDownloaded } from "@/analytics/events";
import { contact, resumePath } from "@/constants/contact";
import type { IconName } from "@components/ui/icon";
import type { Locale } from "@/utils/i18n/locale";

function buildWhatsAppContactUrl(message: string) {
  const phoneNumber = contact.whatsAppPhoneNumber;
  if (!phoneNumber) return null;

  return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
}

function mailToContactUrl(email: string, subject: string) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}

export type ContactOption = {
  href: string;
  icon: IconName;
  label: string;
  hrefLang?: Locale;
  onClick: () => void;
};

export function buildContactOptions(
  t: (
    key:
      | "RESUME_CTA"
      | "LINKEDIN_CTA"
      | "GITHUB_CTA"
      | "EMAIL_SUBJECT"
      | "EMAIL_CTA"
      | "WHATSAPP_CONTACT"
      | "WHATSAPP_CTA",
  ) => string,
  locale: Locale,
): readonly ContactOption[] {
  const options: readonly ContactOption[] = [
    {
      icon: "file",
      href: resumePath(locale),
      hrefLang: locale,
      label: t("RESUME_CTA"),
      onClick: () => trackResumeDownloaded(locale),
    },
    {
      icon: "linkedin",
      href: contact.linkedInUrl,
      label: t("LINKEDIN_CTA"),
      onClick: () => trackContactClicked("linkedin"),
    },
    {
      icon: "github",
      href: contact.githubUrl,
      label: t("GITHUB_CTA"),
      onClick: () => trackContactClicked("github"),
    },
    {
      icon: "envelope",
      href: mailToContactUrl(contact.email, t("EMAIL_SUBJECT")),
      label: t("EMAIL_CTA"),
      onClick: () => trackContactClicked("email"),
    },
  ];
  const whatsAppUrl = buildWhatsAppContactUrl(t("WHATSAPP_CONTACT"));

  return whatsAppUrl
    ? [
        ...options,
        {
          icon: "whatsapp",
          href: whatsAppUrl,
          label: t("WHATSAPP_CTA"),
          onClick: () => trackContactClicked("whatsapp"),
        },
      ]
    : options;
}
