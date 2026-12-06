import type { ComponentProps, ReactNode } from "react";
import { RichText } from "@payloadcms/richtext-lexical/react";
import Heading from "./Heading";
import Tailpiece from "./Tailpiece";

type HomeTextSectionProps = {
  title: ReactNode;
  headingAs: "h1" | "h2";
  description?: ComponentProps<typeof RichText>["data"] | null;
  tailpiece?: boolean;
};

export default function HomeTextSection({
  title,
  headingAs,
  description,
  tailpiece,
}: HomeTextSectionProps) {
  return (
    <div className="text-night flex w-full flex-col items-center">
      <div className="max-w-column flex w-full flex-col gap-4">
        <Heading as={headingAs} className="text-center">
          {title}
        </Heading>
        {description && <RichText data={description} className="rich-text" />}
        {tailpiece && <Tailpiece />}
      </div>
    </div>
  );
}
