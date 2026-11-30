import Script from "next/script";
import ConsentBanner from "./ConsentBanner";
import { CONSENT_KEY, CONSENT_REGIONS } from "./consent";

// Set only in Vercel's Production environment, so local dev and preview
// deployments don't count as visits.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

// Google tag (gtag.js) with Consent Mode, same setup as the Wolf's Head
// landing: visitors from EU/EEA/UK/CH are counted without cookies until they
// accept the banner; everyone else is counted normally. Ads storage is
// always denied — the site shows no ads.
// Page views on client-side navigation are sent by GA itself (enhanced
// measurement, "page changes based on browser history events").
export default function GoogleAnalytics() {
  if (!GA_ID) return null;

  const init = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag("consent", "default", {
  analytics_storage: "granted",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
});
gtag("consent", "default", {
  analytics_storage: "denied",
  region: ${JSON.stringify(CONSENT_REGIONS)},
});
try {
  var c = localStorage.getItem(${JSON.stringify(CONSENT_KEY)});
  if (c) gtag("consent", "update", { analytics_storage: c });
} catch (e) {}
gtag("js", new Date());
gtag("config", ${JSON.stringify(GA_ID)});
`;

  return (
    <>
      <Script id="ga-init" strategy="afterInteractive">
        {init}
      </Script>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <ConsentBanner />
    </>
  );
}
