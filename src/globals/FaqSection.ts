import type { GlobalConfig } from "payload";

export const FaqSection: GlobalConfig = {
  slug: "faq-section",
  label: "FAQ",
  admin: {
    group: "Pages",
  },
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: "items",
      label: "Questions",
      type: "array",
      admin: {
        description: "Shown on the FAQ page, in this order.",
      },
      fields: [
        {
          name: "question",
          type: "text",
          required: true,
          localized: true,
        },
        {
          name: "answer",
          type: "richText",
          required: true,
          localized: true,
        },
      ],
    },
  ],
};
