import type { GlobalConfig } from "payload";

export const JoinSection: GlobalConfig = {
  slug: "join",
  label: "Join Section",
  admin: {
    group: "Sections",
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
