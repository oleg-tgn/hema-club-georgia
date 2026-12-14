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
import { Home } from "./globals/Home";
import { Contacts } from "./globals/Contacts";
import { seedUsers } from "./seed";
import { withGlobalRevalidation, withSiteRevalidation } from "./lib/revalidate";

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Node's own DNS resolver sometimes picks an unreachable nameserver on this
// machine (e.g. a disconnected VPN/Hyper-V adapter), causing the SRV lookup
// for mongodb+srv:// to fail with ECONNREFUSED even though the OS resolver
// works fine. Force a known-good resolver for Node's queries.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

export default buildConfig({
  admin: {
    user: Users.slug,
  },
  collections: [
    Users,
    ...[Media, Weapons, ScheduleGroups, Instructors, Tournaments, Posts].map(
      withSiteRevalidation,
    ),
  ],
  globals: [
    Contacts,
    Home,
    WelcomeSection,
    GallerySection,
    FaqSection,
    JoinSection,
  ].map(withGlobalRevalidation),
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
  // Origin for links in emails (invite, password reset). Set per Vercel
  // environment.
  serverURL: process.env.SERVER_URL || "http://localhost:3000",
  // Origins whose auth cookie Payload accepts on writes; others get
  // "You are not allowed to perform this action".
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
          // Since storage-s3 3.94 each client upload lands in its own
          // folder (`_objectKey`), passed here as `prefix`; older files
          // have none and stay at the bucket root.
          generateFileURL: ({ filename, prefix }) =>
            [process.env.R2_PUBLIC_URL, prefix, filename]
              .filter(Boolean)
              .join("/"),
        },
      },
      // Vercel caps request bodies at 4.5MB, so the browser uploads to R2
      // directly (needs a bucket CORS rule allowing PUT from our domains).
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
