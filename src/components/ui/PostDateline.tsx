import type { Post } from "@/payload-types";
import { formatDate } from "@/lib/dates";
import { authorOf } from "@/lib/posts";

// "7 October 2026 · Author" over a post's title, in the list and on the post.
export default function PostDateline({
  post,
  locale,
}: {
  post: Post;
  locale: string;
}) {
  const author = authorOf(post);

  return (
    <p className="text-night text-base font-semibold">
      {formatDate(post.publishedAt, locale)}
      {author && <span className="text-asphalt"> · {author}</span>}
    </p>
  );
}
