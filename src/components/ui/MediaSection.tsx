import type { ComponentProps, ReactNode } from "react";
import { RichText } from "@payloadcms/richtext-lexical/react";
import Heading from "./Heading";
import Tailpiece from "./Tailpiece";

type MediaSectionProps = {
  title: ReactNode;
  headingAs: "h1" | "h2";
  description?: ComponentProps<typeof RichText>["data"] | null;
  media: ReactNode;
  mediaSide: "left" | "right";
};

export default function MediaSection({
  title,
  headingAs,
  description,
  media,
  mediaSide,
}: MediaSectionProps) {
  return (
    <div
      className={`text-night flex w-full flex-col items-center gap-8 lg:gap-12 2xl:gap-16 ${
        mediaSide === "left" ? "xl:flex-row-reverse" : "xl:flex-row"
      }`}
    >
      <div className="flex w-full max-w-160 flex-col gap-4 xl:max-w-none xl:flex-1 xl:basis-0 xl:gap-6">
        <Heading as={headingAs} className="text-center xl:text-left">
          {title}
        </Heading>
        {description && (
          <RichText
            data={description}
            className="[&_a]:text-gold-200 [&_a]:hover:text-gold-100 text-night/85 font-text text-body flex flex-col gap-4 [&_a]:transition-colors"
          />
        )}
        <Tailpiece />
      </div>

      <div className="xl:side-media aspect-video w-full max-w-160 overflow-hidden rounded-2xl">
        {media}
      </div>
    </div>
  );
}
