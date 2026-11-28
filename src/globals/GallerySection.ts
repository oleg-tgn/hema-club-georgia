import type { GlobalConfig } from "payload";

import { isAdminOrModerator } from "@/access/isAdminOrModerator";

export const GallerySection: GlobalConfig = {
  slug: "gallery-section",
  label: "Gallery Section",
  admin: {
    group: "Sections",
  },
  access: {
    read: () => true,
    update: isAdminOrModerator,
  },
  fields: [
    {
      name: "photos",
      type: "upload",
      relationTo: "media",
      hasMany: true,
      admin: {
        description:
          "Drop several files at once to upload them together; drag to reorder. The photo's Alt text is shown as its caption.",
      },
    },
  ],
};
