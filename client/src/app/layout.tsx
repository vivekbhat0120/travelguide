import type { Metadata } from "next";
import { AppFooter } from "@/components/AppFooter";
import { AppHeader } from "@/components/AppHeader";
import { PreferencesProvider } from "@/components/PreferencesProvider";
import { getDictionary, LOCALE_META } from "@/lib/i18n";
import { THEME_INIT_SCRIPT } from "@/lib/preferences";
import { readPreferences } from "@/lib/preferences.server";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await readPreferences();
  const t = getDictionary(locale);

  return {
    title: `${t.home.titleLead} ${t.home.titleAccent} — Travel Guide`,
    description: t.home.description,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { locale, theme, hasStoredTheme } = await readPreferences();

  return (
    <html
      lang={LOCALE_META[locale].htmlLang}
      data-theme={theme}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <PreferencesProvider
          locale={locale}
          theme={theme}
          hasStoredTheme={hasStoredTheme}
        >
          <AppHeader />
          <main className="flex-1">{children}</main>
          <AppFooter />
        </PreferencesProvider>
      </body>
    </html>
  );
}
