import Script from "next/script";
import ConsentBanner from "./ConsentBanner";
import { CONSENT_KEY, CONSENT_REGIONS } from "./consent";

// Set only in Vercel's Production environment, so local dev and preview
// deployments don't count as visits.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

// gtag.js with Consent Mode: in CONSENT_REGIONS analytics runs cookieless
// until the banner is accepted, elsewhere it is granted by default. Ads
// storage is always denied. Client-side navigations are tracked by GA's
// enhanced measurement (history events), not by us.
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
