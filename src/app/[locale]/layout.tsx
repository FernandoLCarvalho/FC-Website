import { NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import { isSupportedLocale } from "@/utils/i18n/locale";

import "../../styles/globals.css";
import styles from "./layout.module.css";

import SiteShell from "@components/shell/siteShell";

export { metadata } from "./metadata";
export { viewport } from "./viewport";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isSupportedLocale(locale)) {
    notFound();
  }

  return (
    <html lang={locale}>
      <body className={styles.body}>
        <NextIntlClientProvider>
          <SiteShell>{children}</SiteShell>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
