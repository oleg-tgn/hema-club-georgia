"use client";

import { useEffect, useRef } from "react";
import { UploadField, useField } from "@payloadcms/ui";
import type { UploadFieldClientComponent } from "payload";

type PhotoRef = string | number | { id: string | number };

const toId = (photo: PhotoRef) =>
  typeof photo === "object" ? photo.id : photo;

// The stock upload field appends new photos to the end of the list. This
// wrapper moves photos that just appeared (uploaded or picked from the
// library) to the front right away, so the editor sees the final order
// before saving and can still drag them anywhere. Reordering and removing
// add no new photos, so they are left alone.
export const GalleryPhotosField: UploadFieldClientComponent = (props) => {
  const { value, setValue } = useField<PhotoRef[]>({
    potentiallyStalePath: props.path,
  });
  const seen = useRef<Set<string | number> | null>(null);

  useEffect(() => {
    const list = Array.isArray(value) ? value : [];
    const ids = list.map(toId);
    const before = seen.current;
    seen.current = new Set(ids);

    // First render: remember what the document already has.
    if (!before) return;

    const added = list.filter((photo) => !before.has(toId(photo)));
    if (added.length === 0) return;

    const kept = list.filter((photo) => before.has(toId(photo)));
    const reordered = [...added, ...kept];
    if (reordered.every((photo, i) => toId(photo) === ids[i])) return;

    setValue(reordered);
  }, [value, setValue]);

  return <UploadField {...props} />;
};
