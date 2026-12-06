import type { ReactNode } from "react";

type HeadingTag = "h1" | "h2" | "h3";

// Size tokens are in globals.css (@theme).
const tagStyles: Record<HeadingTag, string> = {
  h1: "text-h1 sm:text-h1-sm lg:text-h1-lg xl:text-h1-xl",
  h2: "text-h2 sm:text-h2-sm lg:text-h2-lg xl:text-h2-xl",
  h3: "text-h3 sm:text-h3-sm xl:text-h3-xl",
};

type HeadingProps = {
  as: HeadingTag;
  className?: string;
  children?: ReactNode;
};

export default function Heading({
  as: Tag,
  className = "",
  children,
}: HeadingProps) {
  return (
    <Tag
      className={`text-night font-serif leading-[1.15] font-[350] tracking-tight ${tagStyles[Tag]} ${className}`}
    >
      {children}
    </Tag>
  );
}
