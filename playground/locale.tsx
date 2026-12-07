import { I18nProvider } from "@heroui/react";
import { useLayoutEffect, useState } from "react";
import type { ReactNode } from "react";

export function LocaleDemo({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState("en");
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar-EG" ? "rtl" : "ltr";
  }, [locale]);
  return <I18nProvider locale={locale}>
    <label className="mx-auto flex max-w-5xl items-center gap-2 px-4 pt-4 text-sm" lang="en">
      Demo language
      <select className="rounded-md border border-separator bg-surface px-2 py-1" value={locale} onChange={(event) => setLocale(event.target.value)}>
        <option value="en">English</option>
        <option value="ar-EG" lang="ar">العربية</option>
        <option value="fr-FR" lang="fr">Français (English fallback)</option>
      </select>
    </label>
    {children}
  </I18nProvider>;
}
