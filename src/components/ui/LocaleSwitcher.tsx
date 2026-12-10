"use client";

import { useLocale, useTranslations } from "next-intl";
import { Menu } from "@base-ui/react/menu";
import { CaretDownIcon } from "@phosphor-icons/react";
import { routing } from "@/i18n/routing";
import { Link, usePathname, useRouter } from "@/i18n/navigation";

const labels: Record<string, string> = {
  ru: "RU",
  ka: "GE",
  en: "EN",
};

// All languages in one row for the burger menu, so a language is one tap away.
export function LocaleRow({ onSelect }: { onSelect?: () => void }) {
  const locale = useLocale();
  const t = useTranslations("Nav");
  const pathname = usePathname();

  return (
    <nav aria-label={t("changeLanguage")} className="flex items-center gap-2">
      {routing.locales.map((loc) => {
        const isActive = loc === locale;

        return (
          <Link
            key={loc}
            href={pathname}
            locale={loc}
            scroll={false}
            lang={loc}
            hrefLang={loc}
            aria-current={isActive ? "true" : undefined}
            onClick={onSelect}
            className={`locale-item rounded-sm border px-3 py-1.5 ${
              isActive
                ? "border-night/15 text-black"
                : "border-transparent text-black/60 hover:text-black"
            }`}
          >
            {labels[loc]}
          </Link>
        );
      })}
    </nav>
  );
}

export default function LocaleSwitcher() {
  const locale = useLocale();
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const router = useRouter();

  return (
    // Not modal: a small dropdown shouldn't lock page scroll (that hides the
    // scrollbar and shifts the page while the menu is open).
    <Menu.Root modal={false}>
      <Menu.Trigger
        className="locale-item flex items-center gap-0.5 text-black/60 outline-none hover:text-black"
        aria-label={t("changeLanguage")}
      >
        {labels[locale]}
        <CaretDownIcon size={12} aria-hidden />
      </Menu.Trigger>

      <Menu.Portal>
        <Menu.Positioner align="center" sideOffset={8} className="z-60">
          <Menu.Popup className="border-night/15 bg-paper-100 rounded-md border">
            {routing.locales.map((loc) => (
              <Menu.Item
                key={loc}
                onClick={() =>
                  router.replace(pathname, { locale: loc, scroll: false })
                }
                className={`locale-item cursor-pointer px-3 py-2 transition-colors outline-none ${
                  loc === locale
                    ? "bg-night/10 hover:bg-night/10 text-black"
                    : "hover:bg-night/5 text-black/60 hover:text-black"
                }`}
              >
                {labels[loc]}
              </Menu.Item>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
