import type { GlobalConfig } from "payload";

export const WelcomeSection: GlobalConfig = {
  slug: "welcome-section",
  label: "Home: Welcome (old)",
  admin: {
    group: "Pages",
    // Replaced by the Home global; kept until its data is no longer needed.
    hidden: true,
  },
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: "description",
      type: "richText",
      required: true,
      localized: true,
    },
  ],
};
