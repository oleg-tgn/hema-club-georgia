import config from "@payload-config";
import { getLocale, getTranslations } from "next-intl/server";
import { getPayload } from "payload";
import Image from "next/image";
import type { Locale } from "@/i18n/routing";
import type { Tournament } from "@/payload-types";
import { formatDate, formatDateRange } from "@/lib/dates";
import Heading from "../ui/Heading";
import ExternalIcon from "../icons/externalIcon";

type TFunc = Awaited<ReturnType<typeof getTranslations>>;

function bannerOf(tournament: Tournament) {
  const media = tournament.banner;
  if (!media || typeof media !== "object" || !media.url) return null;
  return { url: media.url, alt: media.alt || tournament.name };
}

function formatDates(tournament: Tournament, locale: string): string {
  return tournament.endDate
    ? formatDateRange(tournament.startDate, tournament.endDate, locale)
    : formatDate(tournament.startDate, locale);
}

function TournamentLinks({ tournament }: { tournament: Tournament }) {
  const { website, hemaRatings, hemagon, photos } = tournament.links ?? {};
  const links = [
    website && { href: website, label: "Website" },
    hemagon && { href: hemagon, label: "Hemagon" },
    hemaRatings && { href: hemaRatings, label: "HEMA Ratings" },
    photos && { href: photos, label: "Photos" },
  ].filter((link): link is { href: string; label: string } => Boolean(link));

  if (links.length === 0) return null;

  return (
    // py-1 on links: a taller tap target, without spreading wrapped rows.
    <div className="flex flex-wrap justify-center gap-x-6 text-base sm:text-sm">
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-night hover:text-gold-200 flex items-center gap-2 py-1 transition-colors"
        >
          {link.label}
          <ExternalIcon className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}

function mainLinkOf(tournament: Tournament) {
  const { website, hemaRatings, hemagon } = tournament.links ?? {};
  return website || hemagon || hemaRatings || "#";
}

function isUpcoming(tournament: Tournament) {
  const lastDay = new Date(tournament.endDate ?? tournament.startDate);
  return lastDay.getTime() + 24 * 60 * 60 * 1000 > Date.now();
}

// Banner on top, caption centered under it, like an illustration in a book.
function TournamentCard({
  tournament,
  locale,
  t,
}: {
  tournament: Tournament;
  locale: string;
  t: TFunc;
}) {
  const banner = bannerOf(tournament);
  const mainLink = mainLinkOf(tournament);
  const upcoming = isUpcoming(tournament);

  return (
    // On lg each card takes 2 of 4 columns; an odd last card starts at the
    // second column and so sits centered, on the page's one vertical axis.
    <article className="text-night flex flex-col items-center text-center lg:col-span-2 lg:odd:last:col-start-2">
      <a
        href={mainLink}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={-1}
        aria-hidden="true"
        className="relative aspect-video w-full overflow-hidden rounded-md transition-opacity hover:opacity-85"
      >
        {banner && (
          <Image
            src={banner.url}
            alt={banner.alt}
            fill
            sizes="(min-width: 1024px) 436px, min(576px, calc(100vw - 32px))"
            className="object-cover"
          />
        )}
      </a>
      {upcoming && (
        <p className="text-gold-200 mt-3 text-sm font-medium">
          {t("upcoming")}
        </p>
      )}
      <Heading as="h2" className={upcoming ? "mt-1" : "mt-3"}>
        <a
          href={mainLink}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-gold-200 transition-colors"
        >
          {tournament.name}
        </a>
      </Heading>
      <p className="text-night/70 font-text text-body mt-1 italic">
        {formatDates(tournament, locale)}
        {tournament.location && `, ${tournament.location}`}
      </p>
      <div className="mt-3">
        <TournamentLinks tournament={tournament} />
      </div>
    </article>
  );
}

export default async function Tournaments() {
  const locale = await getLocale();
  const t = await getTranslations("Tournaments");

  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: "tournaments",
    depth: 1,
    limit: 200,
    sort: "-startDate",
    locale: locale as Locale,
  });

  // Two columns from lg in the 912px band, the same width as Instructors.
  return (
    <div className="max-w-column mx-auto flex w-full flex-col items-center lg:max-w-228">
      <Heading as="h1" className="mb-8 text-center">
        {t("title")}
      </Heading>
      <div className="grid w-full grid-cols-1 gap-10 lg:grid-cols-4">
        {docs.map((tournament) => (
          <TournamentCard
            key={tournament.id}
            tournament={tournament}
            locale={locale}
            t={t}
          />
        ))}
      </div>
    </div>
  );
}
