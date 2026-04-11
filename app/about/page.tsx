import Link from "next/link";

export const metadata = {
  title: "Methodology",
  description:
    "How Dialectic Digest selects stories, structures competing arguments, and discloses the role of AI in the process.",
};

const principles = [
  {
    title: "Facts before framing",
    body: "Each brief starts from multiple pieces of reporting and separates the factual recap from the interpretive layer. The point is not to flatten disagreement. The point is to make the disagreement inspectable.",
  },
  {
    title: "Steelman both sides",
    body: "If a mainstream read dominates, the brief still tries to surface the strongest surviving counter-case instead of a disposable straw man. That gives the reader a more honest sense of where the real fault lines are.",
  },
  {
    title: "No false balance",
    body: "If the evidence stack is lopsided, the synthesis should say so. Some stories are genuinely unsettled. Others only look unsettled because the public narrative is louder than the underlying reporting.",
  },
];

const workflow = [
  "Pick a small number of consequential stories rather than spraying out commodity summaries.",
  "Start from a seed cluster of coverage, then pull in follow-on reporting so the story is not trapped inside one outlet's frame.",
  "Generate a factual recap, the dominant read, the counter-read, and the stress tests for each side.",
  "Publish only when the resulting brief has enough sourcing and clarity to be useful on its own.",
];

export default function AboutPage() {
  return (
    <div className="page-shell py-10 md:py-14">
      <section className="grid gap-8 rounded-[36px] border border-black/10 bg-white/65 p-6 md:grid-cols-[minmax(0,1fr)_minmax(280px,0.72fr)] md:p-10">
        <div className="space-y-5">
          <div className="eyebrow">Methodology</div>
          <h1 className="font-serif text-5xl leading-[0.95] text-foreground md:text-6xl">
            Built for readers who want the argument, the counterargument, and the uncertainty.
          </h1>
          <p className="max-w-3xl text-lg leading-8 text-foreground/72">
            Dialectic Digest is a current-events reading product. It is not a
            wire service, not a breaking-news alert feed, and not a general
            AI summarizer. The core job is narrower: take a contested public
            story, make the strongest case for the dominant interpretation,
            make the strongest counter-case, then tell the reader what seems
            well supported and what still looks unresolved.
          </p>
          <p className="max-w-3xl text-base leading-8 text-foreground/72">
            The format is opinionated on purpose. A reader should leave a brief
            with a clearer map of the dispute, not a blurrier one.
          </p>
        </div>

        <div className="card-panel rounded-[28px] p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-foreground/45">
            What this site is optimizing for
          </p>
          <ul className="mt-4 space-y-3 text-sm leading-7 text-foreground/72">
            <li>Original synthesis rather than headline rewrites.</li>
            <li>Readable structure over endless feed volume.</li>
            <li>Transparent sourcing and clear uncertainty.</li>
            <li>Useful public pages that stand on their own.</li>
          </ul>
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {principles.map((principle) => (
          <article key={principle.title} className="card-panel rounded-[28px] p-6">
            <div className="eyebrow">Principle</div>
            <h2 className="mt-3 font-serif text-3xl">{principle.title}</h2>
            <p className="mt-4 text-sm leading-7 text-foreground/72">
              {principle.body}
            </p>
          </article>
        ))}
      </section>

      <section className="mt-8 grid gap-8 rounded-[36px] border border-black/10 bg-white/60 p-6 md:grid-cols-[minmax(0,1.1fr)_minmax(260px,0.9fr)] md:p-8">
        <div>
          <div className="eyebrow">Workflow</div>
          <h2 className="mt-3 font-serif text-4xl text-foreground">
            How one brief gets made
          </h2>
          <ol className="mt-6 space-y-4 text-sm leading-7 text-foreground/74">
            {workflow.map((item, index) => (
              <li key={item} className="flex gap-4">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white text-sm font-semibold text-foreground">
                  {index + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-5">
          <div className="card-panel rounded-[28px] p-6">
            <div className="eyebrow">AI disclosure</div>
            <p className="mt-4 text-sm leading-7 text-foreground/72">
              Language models are used to help structure a brief. That does not
              remove the need for source discipline, transparent methodology, or
              visible limits. Readers should be able to understand both how the
              page was produced and where the system is still weak.
            </p>
          </div>
          <div className="card-panel rounded-[28px] p-6">
            <div className="eyebrow">Read next</div>
            <div className="mt-4 space-y-3 text-sm leading-7 text-foreground/72">
              <p>
                <Link href="/standards" className="underline decoration-black/20 underline-offset-4">
                  Editorial standards
                </Link>{" "}
                explains what counts as publishable and how ads are kept separate
                from the core content.
              </p>
              <p>
                <Link href="/archive" className="underline decoration-black/20 underline-offset-4">
                  Library
                </Link>{" "}
                collects the site’s guides, worked examples, and saved-reading
                surfaces in one place.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
