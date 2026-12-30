import { formatDate } from "@/lib/format";
import type { NewsItem } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

export function NewsList({ items, emptyMessage = "Sin noticias." }: { items: NewsItem[]; emptyMessage?: string }) {
  if (items.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
        {emptyMessage}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border">
      {items.map((item) => (
        <li key={item.link} className="py-3 first:pt-0 last:pb-0">
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group block"
          >
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{item.source}</Badge>
              <span className="text-xs text-muted-foreground">
                {formatDate(item.pubDate)}
              </span>
            </div>
            <p className="mt-1.5 text-sm font-medium leading-snug group-hover:text-primary">
              {item.title}
            </p>
            {item.contentSnippet && (
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                {item.contentSnippet}
              </p>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}
