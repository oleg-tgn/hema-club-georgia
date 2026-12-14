"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Dialog } from "@base-ui/react/dialog";
import { CaretDownIcon } from "@phosphor-icons/react";
import type { OutlineItem } from "@/lib/posts";
import PostContents from "./PostContents";

// Header slot (Header.tsx) for a page-specific button.
export const HEADER_SLOT_ID = "header-page-toggle";

// The slot element on the client, null on the server.
const noSubscribe = () => () => {};
const getSlot = () => document.getElementById(HEADER_SLOT_ID);
const getNoSlot = () => null;

// Post contents below lg: the button is portalled into the header, but the
// panel renders inside the post, so its links can read the sections'
// timelines (timeline-scope is set in Post.tsx).
export default function PostContentsMenu({
  items,
  label,
}: {
  items: OutlineItem[];
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const slot = useSyncExternalStore(noSubscribe, getSlot, getNoSlot);
  const container = useRef<HTMLDivElement>(null);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      {slot &&
        createPortal(
          <Dialog.Trigger className="flex h-11 items-center gap-1 px-2 text-base font-semibold text-black/40 transition-colors hover:text-black data-popup-open:text-black">
            {label}
            <CaretDownIcon size={12} aria-hidden className="translate-y-px" />
          </Dialog.Trigger>,
          slot,
        )}

      <div ref={container} className="contents" />
      <Dialog.Portal container={container}>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40 backdrop-blur-md transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="bg-paper-100 fixed inset-x-0 top-(--header-height) z-40 max-h-[calc(100dvh-var(--header-height)-2rem)] scrollbar-thin overflow-y-auto px-7 py-8 transition-[transform,opacity] duration-200 ease-out data-ending-style:-translate-y-2 data-ending-style:opacity-0 data-starting-style:-translate-y-2 data-starting-style:opacity-0 sm:px-10">
          <div onClick={() => setOpen(false)} className="mx-auto max-w-column">
            <PostContents items={items} label={label} />
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
