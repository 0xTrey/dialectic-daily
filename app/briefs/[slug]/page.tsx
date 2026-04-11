import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { StoryCard } from "@/components/StoryCard";
import { getPublicBrief, publicBriefs } from "@/lib/public-briefs";

type PublicBriefPageProps = {
  params: Promise<{ slug: string }>;
};

function formatPublishedAt(value: string) {
  const date = new Date(value);

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export async function generateStaticParams() {
  return publicBriefs.map((brief) => ({
    slug: brief.slug,
  }));
}

export async function generateMetadata({
  params,
}: PublicBriefPageProps): Promise<Metadata> {
  const { slug } = await params;
  const brief = getPublicBrief(slug);

  if (!brief) {
    return {
      title: "Brief not found",
    };
  }

  return {
    title: brief.story.title,
    description: brief.description,
  };
}

export default async function PublicBriefPage({ params }: PublicBriefPageProps) {
  const { slug } = await params;
  const brief = getPublicBrief(slug);

  if (!brief) {
    notFound();
  }

  return (
    <div className="page-shell py-10 md:py-14">
      <section className="rounded-[36px] border border-black/10 bg-white/65 p-6 md:p-10">
        <div className="eyebrow">Reference brief</div>
        <h1 className="mt-4 font-serif text-5xl leading-[0.95] text-foreground md:text-6xl">
          {brief.headline}
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-foreground/72">
          {brief.description}
        </p>
        <p className="mt-4 text-sm font-medium text-foreground/55">
          Published {formatPublishedAt(brief.publishedAt)} as a durable public
          example of the site&apos;s brief format.
        </p>
      </section>

      <div className="mt-8">
        <StoryCard story={brief.story} entryKey={`public:${brief.slug}`} detail />
      </div>
    </div>
  );
}
