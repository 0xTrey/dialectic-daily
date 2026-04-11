import type { SourceArticle } from "@/types";

type SourceListProps = {
  sources: SourceArticle[];
};

function formatTimestamp(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function SourceList({ sources }: SourceListProps) {
  return (
    <div className="space-y-3">
      <div className="eyebrow">Sources</div>
      <ul className="space-y-3">
        {sources.map((source) => (
          <li
            key={`${source.url}-${source.publisher}`}
            className="rounded-2xl border border-black/8 bg-white/55 p-4"
          >
            <a
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="block space-y-1"
            >
              <p className="font-medium text-foreground">{source.title}</p>
              <p className="text-sm text-foreground/60">
                {source.publisher} · {formatTimestamp(source.publishedAt)}
              </p>
              {source.summary ? (
                <p className="text-sm leading-6 text-foreground/75">
                  {source.summary}
                </p>
              ) : null}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
