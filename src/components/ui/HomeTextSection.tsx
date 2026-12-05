import type { ComponentProps, ReactNode } from "react";
import { RichText } from "@payloadcms/richtext-lexical/react";
import Heading from "./Heading";
import Tailpiece from "./Tailpiece";

type HomeTextSectionProps = {
  title: ReactNode;
  headingAs: "h1" | "h2";
  description?: ComponentProps<typeof RichText>["data"] | null;
};

// One column at every width: text in a narrow column, the illustration below
// it as a low plate across the whole page container.
export default function HomeTextSection({
  title,
  headingAs,
  description,
}: HomeTextSectionProps) {
  return (
    <div className="text-night flex w-full flex-col items-center">
      <div className="flex w-full max-w-160 flex-col gap-4">
        <Heading as={headingAs} className="text-center">
          {title}
        </Heading>
        {description && (
          <RichText
            data={description}
            className="[&_a]:text-gold-200 [&_a]:hover:text-gold-100 text-night/85 font-text text-body flex max-w-160 flex-col gap-4 [&_a]:transition-colors"
          />
        )}
        <Tailpiece />
      </div>
    </div>
  );
}
