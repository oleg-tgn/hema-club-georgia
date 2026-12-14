import type { GlobalConfig } from "payload";

export const JoinSection: GlobalConfig = {
  slug: "join",
  label: "Home: Join (old)",
  admin: {
    group: "Pages",
    // Replaced by the Home global; kept until its data is no longer needed.
    hidden: true,
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      localized: true,
      admin: {
        description: "Section title",
      },
    },
    {
      name: "description",
      type: "richText",
      required: true,
      localized: true,
    },
    {
      name: "googleMapEmbed",
      type: "text",
      required: true,
      admin: {
        description:
          "Google Maps → Share → Embed a map → Copy HTML, then paste only the src URL from it (https://www.google.com/maps/embed?pb=…), without the <iframe> tag.",
      },
    },
  ],
};
