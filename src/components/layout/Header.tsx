"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Dialog } from "@base-ui/react/dialog";
import { Link, usePathname } from "@/i18n/navigation";
import LocaleSwitcher, { LocaleRow } from "../ui/LocaleSwitcher";
import Logo from "../icons/Logo";
import { ListIcon, XIcon } from "@phosphor-icons/react";
import Container from "../ui/Container";
import { HEADER_SLOT_ID } from "../ui/PostContentsMenu";

const menuLinks = [
  { href: "/#schedule", labelKey: "schedule", section: "schedule" },
  { href: "/#join", labelKey: "join", section: "join" },
  { href: "/faq", labelKey: "faq", section: null },
  { href: "/instructors", labelKey: "instructors", section: null },
  { href: "/gallery", labelKey: "gallery", section: null },
  { href: "/tournaments", labelKey: "tournaments", section: null },
  { href: "/blog", labelKey: "blog", section: null },
] as const;

function MenuLink({
  href,
  section,
  isHome,
  className,
  children,
}: {
  href: string;
  section: string | null;
  isHome: boolean;
  className: string;
  children: React.ReactNode;
}) {
  // On the home page, section anchors are plain in-page links: the browser
  // handles the scroll natively, so repeat clicks always work even if
  // next/link's client router thinks the URL hasn't changed.
  if (section !== null && isHome) {
    return (
      <a href={`#${section}`} className={className} data-section={section}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={className} data-section={section ?? undefined}>
      {children}
    </Link>
  );
}

function Nav({
  pathname,
  isHome,
  className = "",
}: {
  pathname: string;
  isHome: boolean;
  className?: string;
}) {
  const t = useTranslations("Nav");

  return (
    <nav className={`items-center gap-6 xl:gap-8 ${className}`}>
      {menuLinks.map(({ href, labelKey, section }) => {
        // Section links get their active state from the CSS scroll-timeline
        // animation below (see globals.css); only plain-route links need a
        // JS-driven active check against pathname. A route's sub-pages (a
        // blog post under /blog) keep its link active.
        const isActive =
          section === null &&
          (pathname === href || pathname.startsWith(`${href}/`));

        return (
          <MenuLink
            key={href}
            href={href}
            section={section}
            isHome={isHome}
            className={`group relative w-full text-center text-xl leading-7 font-medium text-black/40 hover:text-black xl:w-auto xl:text-base xl:leading-6 xl:font-semibold ${
              isActive ? "text-night" : ""
            }`}
          >
            {t(labelKey)}
            <span
              className={`absolute -bottom-1.5 left-1/2 h-px w-5 -translate-x-1/2 xl:-bottom-1 ${
                isActive
                  ? "bg-gold-100"
                  : "group-hover:bg-gold-100 bg-transparent"
              }`}
            />
          </MenuLink>
        );
      })}
    </nav>
  );
}

function MobileNav({
  pathname,
  isHome,
}: {
  pathname: string;
  isHome: boolean;
}) {
  const t = useTranslations("Nav");
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      {/* 44x44 tap target (Apple HIG / WCAG 2.5.5). -mr-3 lines the icon's
          drawn lines up with the container edge: 8px button inset + ~3.7px
          of Phosphor's own side bearing at 28px. */}
      <Dialog.Trigger
        className="group text-night relative -mr-3 flex size-11 items-center justify-center transition-colors hover:text-black/60 xl:hidden"
        aria-label={open ? t("closeMenu") : t("openMenu")}
      >
        <ListIcon
          size={28}
          weight="light"
          className="group-data-popup-open:hidden"
        />
        <XIcon
          size={28}
          weight="light"
          className="hidden group-data-popup-open:block"
        />
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-x-0 top-0 bottom-0 z-40 bg-black/40 backdrop-blur-md transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="bg-paper-100 fixed inset-x-0 top-(--header-height) z-40 flex flex-col gap-12 px-2 py-10 transition-[transform,opacity] duration-200 ease-out data-ending-style:-translate-y-2 data-ending-style:opacity-0 data-starting-style:-translate-y-2 data-starting-style:opacity-0">
          <div onClick={() => setOpen(false)}>
            <Nav
              pathname={pathname}
              isHome={isHome}
              className="flex flex-col items-center gap-4"
            />
          </div>

          <div className="flex justify-center">
            <LocaleRow onSelect={() => setOpen(false)} />
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <header className="bg-paper-100 border-night/15 fixed top-0 z-50 w-full border-b">
      <Container className="flex h-(--header-height) items-center justify-between">
        {/* Equal flex-1 sides keep the nav centred on the page even though
            the logo is wider than the locale switcher. */}
        <div className="flex flex-1">
          {isHome ? (
            <a href="#">
              <Logo className="block h-4 w-auto sm:h-5" />
            </a>
          ) : (
            <Link href="/">
              <Logo className="block h-4 w-auto sm:h-5" />
            </Link>
          )}
        </div>
        <Nav pathname={pathname} isHome={isHome} className="hidden xl:flex" />
        <div className="flex flex-1 items-center justify-end gap-2 lg:gap-4">
          <div className="hidden xl:flex">
            <LocaleSwitcher />
          </div>

          {/* a page's own toggle, e.g. a long post's contents */}
          <div id={HEADER_SLOT_ID} className="flex xl:hidden" />
          <MobileNav pathname={pathname} isHome={isHome} />
        </div>
      </Container>
    </header>
  );
}
