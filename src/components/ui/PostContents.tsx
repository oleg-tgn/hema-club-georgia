import type { OutlineItem } from "@/lib/posts";

// The current section's link is highlighted by a scroll-driven animation
// (.post-contents in globals.css), no JS.
export default function PostContents({
  items,
  label,
  className = "",
}: {
  items: OutlineItem[];
  label: string;
  className?: string;
}) {
  return (
    <nav aria-label={label} className={`post-contents font-sans ${className}`}>
      <p className="text-asphalt mb-3 text-xs font-semibold tracking-widest uppercase">
        {label}
      </p>
      <ol className="flex flex-col gap-2">
        {items.map((item, i) => (
          <li key={item.id} className={item.level === 3 ? "pl-4" : ""}>
            <a
              href={`#${item.id}`}
              className="block text-sm leading-5 font-medium text-black/40 hover:text-black"
              style={{ animationTimeline: sectionTimeline(i) }}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

// Timeline name of the i-th post part (0 = opening). See Post.tsx.
export function sectionTimeline(i: number): string {
  return `--post-section-${i}`;
}
