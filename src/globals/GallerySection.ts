import type { FieldHook, GlobalConfig } from "payload";

import { isAdminOrModerator } from "@/access/isAdminOrModerator";

type PhotoRef = string | { id: string };

const toId = (photo: PhotoRef) =>
  typeof photo === "object" ? photo.id : photo;

// Newly added photos (not present before this save) move to the front, so
// the freshest uploads lead the gallery without dragging them up by hand.
// The order of photos that were already there is left as the editor set it.
const newPhotosFirst: FieldHook = ({ value, previousValue }) => {
  if (!Array.isArray(value)) return value;
  const before = new Set(
    Array.isArray(previousValue) ? previousValue.map(toId) : [],
  );
  const added = value.filter((photo: PhotoRef) => !before.has(toId(photo)));
  const kept = value.filter((photo: PhotoRef) => before.has(toId(photo)));
  return [...added, ...kept];
};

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
      hooks: {
        beforeChange: [newPhotosFirst],
      },
      admin: {
        // Hook for custom.css, which lifts the upload dropzone above the list.
        className: "gallery-photos-field",
        description:
          "Drop several files at once to upload them together; new photos go first on save. Drag to reorder. The photo's Alt text is shown as its caption.",
      },
    },
  ],
};
