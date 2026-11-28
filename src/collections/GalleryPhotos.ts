import type { CollectionConfig } from "payload";

import { isAdminOrModerator } from "@/access/isAdminOrModerator";

export const GalleryPhotos: CollectionConfig = {
  slug: "gallery-photos",
  labels: {
    singular: "Gallery Photo",
    plural: "Gallery Photos",
  },
  defaultSort: "order",
  admin: {
    useAsTitle: "caption",
    defaultColumns: ["photo", "caption", "order"],
  },
  access: {
    read: () => true,
    create: isAdminOrModerator,
    update: isAdminOrModerator,
    delete: isAdminOrModerator,
  },
  fields: [
    {
      name: "photo",
      type: "upload",
      relationTo: "media",
      required: true,
    },
    {
      name: "caption",
      type: "text",
      localized: true,
      admin: {
        description: "Optional caption shown with the photo.",
      },
    },
    {
      name: "order",
      type: "number",
      defaultValue: 0,
      admin: {
        description: "Controls display order in the gallery.",
      },
    },
  ],
};
