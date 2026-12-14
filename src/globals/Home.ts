import type { GlobalConfig } from "payload";

// The home page: the welcome text under the masthead and the join block with
// the map. Replaces the Welcome and Join sections, whose data is copied here
// by src/scripts/copy-home-from-sections.ts.
export const Home: GlobalConfig = {
  slug: "home",
  label: "Home",
  admin: {
    group: "Pages",
  },
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          name: "welcome",
          label: "Welcome",
          fields: [
            {
              name: "description",
              type: "richText",
              required: true,
              localized: true,
              admin: {
                description:
                  "The text under the school's name. Opens with a drop cap.",
              },
            },
          ],
        },
        {
          name: "join",
          label: "Join",
          fields: [
            {
              name: "title",
              type: "text",
              required: true,
              localized: true,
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
        },
      ],
    },
  ],
};
