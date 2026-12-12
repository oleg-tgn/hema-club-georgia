import { getLocale } from "next-intl/server";
import {
  RichText as PayloadRichText,
  type JSXConverters,
  type JSXConvertersFunction,
} from "@payloadcms/richtext-lexical/react";
import type { ComponentProps } from "react";
import { typesetTexts } from "@/lib/typography";

type Props = ComponentProps<typeof PayloadRichText>;

// Payload's RichText with the typograph applied to its text (lib/typography).
export default async function TypesetRichText({
  data,
  converters,
  ...props
}: Props) {
  if (!data) return null;
  const locale = await getLocale();
  const texts = typesetTexts(data.root, locale);

  const typeset: JSXConvertersFunction = (args) => {
    const base: JSXConverters =
      typeof converters === "function"
        ? converters(args)
        : (converters ?? args.defaultConverters);
    const text = base.text;
    if (!text || typeof text !== "function") return base;
    return {
      ...base,
      text: (textArgs) =>
        text({
          ...textArgs,
          node: {
            ...textArgs.node,
            text: texts.get(textArgs.node) ?? textArgs.node.text,
          },
        }),
    };
  };

  return <PayloadRichText data={data} converters={typeset} {...props} />;
}
