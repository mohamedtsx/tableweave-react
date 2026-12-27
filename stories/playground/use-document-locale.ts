import { useLayoutEffect } from "react";

// Menus, calendars and sheets can render outside the story's root element.
export function useDocumentLocale(locale: string) {
  useLayoutEffect(() => {
    const html = document.documentElement;
    const dir = html.getAttribute("dir");
    const lang = html.getAttribute("lang");
    html.dir = locale === "ar-EG" ? "rtl" : "ltr";
    html.lang = locale === "ar-EG" ? "ar-EG" : "en";
    return () => {
      if (dir === null) html.removeAttribute("dir"); else html.dir = dir;
      if (lang === null) html.removeAttribute("lang"); else html.lang = lang;
    };
  }, [locale]);
}
