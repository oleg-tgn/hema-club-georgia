"use client";

import { useLocale, useTranslations } from "next-intl";
import { Menu } from "@base-ui/react/menu";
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
            className={`rounded-sm border px-3 py-1.5 text-base font-semibold ${
              isActive
                ? "border-night/15 text-black"
                : "border-transparent text-black/40 hover:text-black"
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
    <Menu.Root>
      <Menu.Trigger
        className="flex items-center gap-1 text-base font-semibold text-black/40 outline-none hover:text-black"
        aria-label={t("changeLanguage")}
      >
        {labels[locale]}
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="M11.3535 7.35352L8 10.707L4.64648 7.35352L5.35352 6.64648L8 9.29297L10.6465 6.64648L11.3535 7.35352Z"
            fill="#A19D97"
          />
        </svg>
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
                className={`cursor-pointer px-3 py-2 text-base font-semibold transition-colors outline-none ${
                  loc === locale
                    ? "bg-night/10 hover:bg-night/10 text-black"
                    : "hover:bg-night/5 text-black/40 hover:text-black/60"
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
