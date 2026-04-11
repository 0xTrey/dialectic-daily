import Link from "next/link";

export const metadata = {
  title: "Editorial Standards",
  description:
    "Sourcing, AI disclosure, corrections, and publication standards for Dialectic Digest.",
};

const standards = [
  {
    title: "Substantial value over headline rewrites",
    body: "A page should add something beyond compressing other outlets into fewer words. The brief has to help a reader understand where the evidence is solid, where the interpretation is contestable, and what would change the current read.",
  },
  {
    title: "Source diversity matters",
    body: "A story should not be treated as stable because one outlet published quickly. The target is a cluster of reporting with enough range to distinguish common facts from publisher framing.",
  },
  {
    title: "Clear disclosure on automation",
    body: "AI assistance is part of the workflow. That should be obvious. Readers should not have to guess whether a brief was machine-assisted or how the machine was used.",
  },
  {
    title: "If the sourcing is weak, the brief should not ship",
    body: "Thin reporting, circular coverage, and low-confidence stories are allowed only when the page makes that uncertainty explicit. Synthetic placeholder reporting does not belong on the production site.",
  },
];

export default function StandardsPage() {
  return (
    <div className="page-shell py-10 md:py-14">
      <section className="rounded-[36px] border border-black/10 bg-white/65 p-6 md:p-10">
        <div className="eyebrow">Standards</div>
        <h1 className="mt-4 font-serif text-5xl leading-[0.95] text-foreground md:text-6xl">
          How Dialectic Digest decides what is worth publishing.
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-foreground/72">
          Google’s own guidance on helpful content emphasizes originality,
          substantial value, clear authorship, and useful disclosure around how
          a page is made. Those are good standards on their own merits, and they
          are the standards this site is trying to align with.
        </p>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-2">
        {standards.map((standard) => (
          <article key={standard.title} className="card-panel rounded-[28px] p-6">
            <h2 className="font-serif text-3xl text-foreground">{standard.title}</h2>
            <p className="mt-4 text-sm leading-7 text-foreground/72">
              {standard.body}
            </p>
          </article>
        ))}
      </section>

      <section className="mt-8 grid gap-8 rounded-[36px] border border-black/10 bg-white/60 p-6 md:grid-cols-2 md:p-8">
        <div className="space-y-4">
          <div className="eyebrow">Corrections</div>
          <p className="text-sm leading-7 text-foreground/74">
            If a source link is broken, a factual recap misstates the reporting,
            or a page needs a meaningful correction, the preferred contact is{" "}
            <a
              href="mailto:trey@elevationengine.co"
              className="underline decoration-black/20 underline-offset-4"
            >
              trey@elevationengine.co
            </a>
            . Material corrections should improve the page itself instead of
            being hidden in an internal note.
          </p>
        </div>

        <div className="space-y-4">
          <div className="eyebrow">Advertising</div>
          <p className="text-sm leading-7 text-foreground/74">
            Display ads are optional and should never be the reason a page
            exists. Publisher-provided content comes first. If the site cannot
            support a page with enough original value, the right move is to
            improve the page or remove the monetization attempt.
          </p>
        </div>
      </section>

      <section className="mt-8 rounded-[36px] border border-black/10 bg-white/60 p-6 md:p-8">
        <div className="eyebrow">Related pages</div>
        <div className="mt-4 flex flex-wrap gap-3 text-sm font-medium text-foreground/74">
          <Link href="/about" className="rounded-full border border-black/10 bg-white px-4 py-2">
            Methodology
          </Link>
          <Link href="/faq" className="rounded-full border border-black/10 bg-white px-4 py-2">
            FAQ
          </Link>
          <Link href="/contact" className="rounded-full border border-black/10 bg-white px-4 py-2">
            Contact
          </Link>
        </div>
      </section>
    </div>
  );
}
