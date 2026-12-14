// Copies the Welcome and Join sections into the Home global, every locale.
// The old globals are only read, never changed, so the site that still reads
// them keeps working.
//
//   npx payload run src/scripts/copy-home-from-sections.ts               dry run
//   npx payload run src/scripts/copy-home-from-sections.ts -- --write    copy
//   ... -- --write --force    copy over a Home that already has content
//
// The flags go after `--`: without it `payload run` drops them.
//
// Runs against the database in DATABASE_URI.
import config from "@payload-config";
import { getPayload } from "payload";

const write = process.argv.includes("--write");
const force = process.argv.includes("--force");

const payload = await getPayload({ config });
const locales = ["en", "ka", "ru"] as const;
type Locale = (typeof locales)[number];

const dbName = new URL(process.env.DATABASE_URI || "").pathname.slice(1);
const dbHost = new URL(process.env.DATABASE_URI || "").host;
console.log(`Database: ${dbName} on ${dbHost}`);
console.log(write ? "Mode: WRITE" : "Mode: dry run (pass --write to copy)");

const existing = await payload.findGlobal({
  slug: "home",
  locale: "en",
  fallbackLocale: false,
  depth: 0,
});
if (existing.welcome?.description && write && !force) {
  console.log("Home already has content. Pass --force to overwrite it.");
  process.exit(1);
}

// Without fallbackLocale: false a missing translation would come back as the
// English text and be saved as that locale's own.
function read<S extends "welcome-section" | "join">(slug: S, locale: Locale) {
  return payload.findGlobal({ slug, locale, fallbackLocale: false, depth: 0 });
}

for (const locale of locales) {
  const [welcome, join] = await Promise.all([
    read("welcome-section", locale),
    read("join", locale),
  ]);

  const data = {
    welcome: { description: welcome.description },
    join: {
      title: join.title,
      description: join.description,
      googleMapEmbed: join.googleMapEmbed,
    },
  };

  console.log(
    `${locale}: welcome ${welcome.description ? "yes" : "EMPTY"}, ` +
      `join title ${join.title ? JSON.stringify(join.title) : "EMPTY"}, ` +
      `join text ${join.description ? "yes" : "EMPTY"}, ` +
      `map ${join.googleMapEmbed ? "yes" : "EMPTY"}`,
  );

  if (write) {
    await payload.updateGlobal({ slug: "home", locale, data, depth: 0 });
    console.log(`${locale}: copied`);
  }
}

// Read back and compare, so a silent mismatch can't slip through.
if (write) {
  for (const locale of locales) {
    const [welcome, join, home] = await Promise.all([
      read("welcome-section", locale),
      read("join", locale),
      payload.findGlobal({
        slug: "home",
        locale,
        fallbackLocale: false,
        depth: 0,
      }),
    ]);
    const same =
      JSON.stringify(home.welcome?.description) ===
        JSON.stringify(welcome.description) &&
      home.join?.title === join.title &&
      JSON.stringify(home.join?.description) ===
        JSON.stringify(join.description) &&
      home.join?.googleMapEmbed === join.googleMapEmbed;
    console.log(`${locale}: ${same ? "matches" : "DIFFERS"}`);
    if (!same) process.exitCode = 1;
  }
}

process.exit();
