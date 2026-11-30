"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { CONSENT_KEY, CONSENT_REGIONS } from "./consent";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

async function needsConsent(): Promise<boolean> {
  if (location.search.includes("show-consent")) return true;
  try {
    if (localStorage.getItem(CONSENT_KEY)) return false;
  } catch {}
  try {
    const res = await fetch("/cdn-cgi/trace");
    if (!res.ok) return false;
    const country = (await res.text()).match(/^loc=([A-Z]{2})$/m)?.[1];
    return Boolean(country && CONSENT_REGIONS.includes(country));
  } catch {
    return false;
  }
}

// Shown only to visitors from CONSENT_REGIONS who haven't answered yet.
// The country comes from Cloudflare's /cdn-cgi/trace (the site sits behind
// Cloudflare; locally the request fails and the banner stays hidden).
// Add ?show-consent to the URL to preview it.
export default function ConsentBanner() {
  const t = useTranslations("Consent");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    needsConsent().then((show) => {
      if (show && !cancelled) setOpen(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function answer(value: "granted" | "denied") {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch {}
    window.gtag?.("consent", "update", { analytics_storage: value });
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label={t("label")}
      className="bg-paper-100 text-night border-night/15 fixed inset-x-3 bottom-3 z-50 rounded-md border font-sans text-[15px] leading-6 sm:right-6 sm:bottom-6 sm:left-auto sm:w-90"
    >
      <div className="flex flex-col gap-4 p-5">
        <p>{t("text")}</p>
        <div className="flex justify-end gap-5 whitespace-nowrap">
          <button
            type="button"
            onClick={() => answer("denied")}
            className="text-night/60 hover:text-night/85 cursor-pointer transition-colors"
          >
            {t("decline")}
          </button>
          <button
            type="button"
            onClick={() => answer("granted")}
            className="text-gold-200 hover:text-gold-100 cursor-pointer font-medium transition-colors"
          >
            {t("accept")}
          </button>
        </div>
      </div>
    </div>
  );
}
