import type { GlobalConfig } from "payload";

export const WelcomeSection: GlobalConfig = {
  slug: "welcome-section",
  label: "Home: Welcome",
  admin: {
    group: "Pages",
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
