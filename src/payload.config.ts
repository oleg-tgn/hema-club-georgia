import dns from "dns";
import path from "path";
import { fileURLToPath } from "url";
import { mongooseAdapter } from "@payloadcms/db-mongodb";
import { resendAdapter } from "@payloadcms/email-resend";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import { buildConfig } from "payload";
import sharp from "sharp";

import { Users } from "./collections/Users";
import { Media } from "./collections/Media";
import { Weapons } from "./collections/Weapons";
import { ScheduleGroups } from "./collections/ScheduleGroups";
import { Instructors } from "./collections/Instructors";
import { Tournaments } from "./collections/Tournaments";
import { Posts } from "./collections/Posts";
import { WelcomeSection } from "./globals/WelcomeSection";
import { FaqSection } from "./globals/FaqSection";
import { GallerySection } from "./globals/GallerySection";
import { JoinSection } from "./globals/JoinSection";
import { Contacts } from "./globals/Contacts";
import { seedUsers } from "./seed";

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Node's own DNS resolver sometimes picks an unreachable nameserver on this
// machine (e.g. a disconnected VPN/Hyper-V adapter), causing the SRV lookup
// for mongodb+srv:// to fail with ECONNREFUSED even though the OS resolver
// works fine. Force a known-good resolver for Node's queries.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

export default buildConfig({
  admin: {
    user: Users.slug,
    // Component paths like "/components/admin/..." resolve from src/,
    // not the repo root.
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [
    Users,
    Media,
    Weapons,
    ScheduleGroups,
    Instructors,
    Tournaments,
    Posts,
  ],
  globals: [Contacts, WelcomeSection, GallerySection, FaqSection, JoinSection],
  editor: lexicalEditor(),
  upload: {
    // Also enforced by R2 itself: with clientUploads the signed PUT URL
    // carries this limit, so the bucket rejects anything larger.
    limits: { fileSize: 10 * 1024 * 1024 },
  },
  graphQL: {
    disable: true,
  },
  onInit: seedUsers,
  secret: process.env.PAYLOAD_SECRET || "",
  // Required so emailed links (invite/reset-password) point at the right host.
  // Without it, Payload can't safely trust the request's Host header and
  // falls back to an empty origin. Set SERVER_URL per Vercel environment
  // (dev.hemageorgia.com for Preview, hemageorgia.com for Production).
  serverURL: process.env.SERVER_URL || "http://localhost:3000",
  // Payload only accepts the auth cookie on write requests (POST/PATCH/DELETE)
  // whose Origin header is in this list — anything else is treated as
  // logged-out and fails with "You are not allowed to perform this action".
  // The site is reachable from several domains, so allow all of them.
  // VERCEL_URL / VERCEL_BRANCH_URL are set by Vercel per deployment (no scheme).
  csrf: [
    process.env.SERVER_URL || "http://localhost:3000",
    "https://hemageorgia.com",
    "https://www.hemageorgia.com",
    "https://dev.hemageorgia.com",
    "https://hema-club-georgia.vercel.app",
    ...[process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL]
      .filter(Boolean)
      .map((host) => `https://${host}`),
  ],
  email: resendAdapter({
    apiKey: process.env.RESEND_API_KEY || "",
    defaultFromAddress:
      process.env.EMAIL_FROM_ADDRESS || "no-reply@hemageorgia.com",
    defaultFromName: "HEMA Club Georgia",
  }),
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URI || "",
  }),
  sharp,
  localization: {
    locales: ["en", "ka", "ru"],
    defaultLocale: "en",
  },
  plugins: [
    s3Storage({
      collections: {
        media: {
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename }) =>
            `${process.env.R2_PUBLIC_URL}/${filename}`,
        },
      },
      // Vercel caps function request bodies at 4.5MB, so the browser uploads
      // straight to R2 via a presigned URL. Needs a CORS rule on the bucket
      // allowing PUT from the site's domains.
      clientUploads: {
        access: ({ req }) =>
          req.user?.role === "admin" || req.user?.role === "moderator",
      },
      bucket: process.env.R2_BUCKET || "",
      config: {
        region: "auto",
        endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
        credentials: {
          accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
          secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
        },
        forcePathStyle: true,
      },
    }),
  ],
});
