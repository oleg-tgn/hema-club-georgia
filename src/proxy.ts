import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

// The site (hemageorgia.com, dev.hemageorgia.com) sits behind Cloudflare
// (bot protection, Access on /admin), but Vercel still answers directly on
// every deployment's *.vercel.app URL — a way around all of that.
// Cloudflare adds this secret header to every request it forwards (Rules →
// Transform Rules → Modify Request Header), so a request without it didn't
// come through Cloudflare and is refused. Applies to production and preview
// deployments; no-op until ORIGIN_SECRET is set, and never in local dev.
const ORIGIN_SECRET = process.env.ORIGIN_SECRET;
const enforceOrigin =
  Boolean(ORIGIN_SECRET) &&
  (process.env.VERCEL_ENV === "production" ||
    process.env.VERCEL_ENV === "preview");

// Paths next-intl's middleware doesn't handle: Payload's admin and REST
// API, and paths that already start with a language (/en, /ru/faq) —
// pages take the language from the URL and have hreflang links in their
// <head>, so for them the middleware would only set the language cookie
// and a Link header, and a response with Set-Cookie can't be cached by
// Cloudflare. The cookie is set by the language switchers instead
// (next-intl's Link and router write it in the browser) and read by the
// middleware for `/` and paths without a language.
const SKIP_INTL = new RegExp(`^/(api|admin|${routing.locales.join("|")})(/|$)`);

export default function proxy(request: NextRequest) {
  if (
    enforceOrigin &&
    request.headers.get("x-origin-secret") !== ORIGIN_SECRET
  ) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  if (SKIP_INTL.test(request.nextUrl.pathname)) {
    return NextResponse.next();
  }

  return intl(request);
}

export const config = {
  // Everything except Next's build assets, image optimizer and files with
  // an extension (public/, robots.txt, sitemap.xml, icons): the proxy is a
  // function call on Vercel, and those need neither the locale nor the
  // secret — they are public anyway.
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
