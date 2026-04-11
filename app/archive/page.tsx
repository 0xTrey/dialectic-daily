import Link from "next/link";

import { ArchiveClient } from "@/components/ArchiveClient";
import { publicBriefs } from "@/lib/public-briefs";
import { libraryItems } from "@/lib/site";

export const metadata = {
  title: "Library",
  description:
    "Public guides, worked examples, and on-device saved digests for Dialectic Digest.",
};

const groupedItems = {
  guides: libraryItems.filter((item) => item.kind === "guide"),
  policies: libraryItems.filter((item) => item.kind === "policy"),
  examples: libraryItems.filter((item) => item.kind === "example"),
};

export default function ArchivePage() {
  return (
    <div className="page-shell py-10 md:py-14">
      <section className="rounded-[36px] border border-black/10 bg-white/65 p-6 md:p-10">
        <div className="eyebrow">Library</div>
        <h1 className="mt-4 font-serif text-5xl leading-[0.95] text-foreground md:text-6xl">
          Public reading pages first, personal saved digests second.
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-foreground/72">
          The site needs a useful public footprint that readers and crawlers can
          inspect without depending on browser-local state. This page collects
          the public guides and examples together with the optional on-device
          archive.
        </p>
      </section>

      <section className="mt-8 space-y-8">
        <div>
          <div className="eyebrow">Guides</div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {groupedItems.guides.map((item) => (
              <Link key={item.href} href={item.href} className="card-panel rounded-[28px] p-6">
                <h2 className="font-serif text-3xl text-foreground">{item.title}</h2>
                <p className="mt-4 text-sm leading-7 text-foreground/72">
                  {item.description}
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <div className="eyebrow">Policies</div>
            <div className="mt-4 grid gap-4">
              {groupedItems.policies.map((item) => (
                <Link key={item.href} href={item.href} className="card-panel rounded-[28px] p-6">
                  <h2 className="font-serif text-3xl text-foreground">{item.title}</h2>
                  <p className="mt-4 text-sm leading-7 text-foreground/72">
                    {item.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <div className="eyebrow">Worked example</div>
            <div className="mt-4 grid gap-4">
              {groupedItems.examples.map((item) => (
                <Link key={item.href} href={item.href} className="card-panel rounded-[28px] p-6">
                  <h2 className="font-serif text-3xl text-foreground">{item.title}</h2>
                  <p className="mt-4 text-sm leading-7 text-foreground/72">
                    {item.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="eyebrow">Public brief archive</div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {publicBriefs.map((brief) => (
              <Link
                key={brief.slug}
                href={`/briefs/${brief.slug}`}
                className="card-panel rounded-[28px] p-6"
              >
                <h2 className="font-serif text-3xl text-foreground">
                  {brief.story.title}
                </h2>
                <p className="mt-4 text-sm leading-7 text-foreground/72">
                  {brief.description}
                </p>
                <p className="mt-4 text-sm font-semibold text-foreground/55">
                  {brief.story.sources.length} sources
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-8">
        <ArchiveClient />
      </section>
    </div>
  );
}
