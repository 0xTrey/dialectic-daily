export const metadata = {
  title: "Worked Example",
  description:
    "A worked example of the dialectic format using a social-platform-liability dispute.",
};

export default function WorkedExamplePage() {
  return (
    <div className="page-shell py-10 md:py-14">
      <section className="rounded-[36px] border border-black/10 bg-white/65 p-6 md:p-10">
        <div className="eyebrow">Worked example</div>
        <h1 className="mt-4 font-serif text-5xl leading-[0.95] text-foreground md:text-6xl">
          Social platform liability as a test case for the format.
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-foreground/72">
          This page is a public example of the dialectic structure. It exists so
          readers and reviewers can inspect the shape of the output without
          needing to rely on a transient homepage feed.
        </p>
      </section>

      <article className="card-panel mt-8 rounded-[36px] p-6 md:p-8">
        <div className="eyebrow">Example brief</div>
        <h2 className="mt-4 font-serif text-4xl text-foreground">
          Jury finds major social platforms liable in a youth-harm case
        </h2>
        <p className="mt-6 text-base leading-8 text-foreground/78">
          The factual core is straightforward: a jury found two major platforms
          liable in a case centered on product design, compulsive use, and harm
          to a young user. The interpretive dispute begins immediately after
          that. One side sees a long-overdue accountability breakthrough for
          products designed to maximize adolescent engagement. The other sees a
          dangerous legal template that treats broad software engagement as if
          it were a defective physical product.
        </p>

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <section className="rounded-[24px] border border-black/8 bg-white/70 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent-strong)]">
              Case for liability
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-7 text-foreground/76">
              <li>The engagement mechanics were intentional product choices, not incidental side effects.</li>
              <li>Internal research on youth harms weakens the argument that the companies were blind to foreseeable risk.</li>
              <li>Design-defect logic matters because the complaint is about product architecture, not merely the speech hosted on the platform.</li>
            </ul>
          </section>
          <section className="rounded-[24px] border border-black/8 bg-white/70 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent-cool)]">
              Case against liability
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-7 text-foreground/76">
              <li>Highly engaging software is not automatically defective software, and a broad liability theory could chill normal product design.</li>
              <li>Complex harms rarely have a single causal source, which makes large legal conclusions from one plaintiff story hard to generalize.</li>
              <li>Separating feed design from content selection may sound cleaner in court than it looks in a modern recommendation system.</li>
            </ul>
          </section>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
          <div className="space-y-4 text-sm leading-7 text-foreground/76">
            <p>
              The strongest synthesis is not that both sides are equally
              supported. It is that the accountability case is easier to defend
              than the broad innovation-chill case at the level of this specific
              verdict, while the long-term precedent risk remains real and
              unresolved.
            </p>
            <p>
              The live question is what happens on appeal and whether future
              cases can show a reliable evidentiary chain between platform design
              choices and concrete harm. If those links harden, product-liability
              logic for algorithmic systems becomes much harder to dismiss. If
              they do not, this may end up looking like an emotionally resonant
              outlier rather than a durable legal template.
            </p>
          </div>
          <div className="rounded-[28px] border border-black/8 bg-[linear-gradient(180deg,rgba(179,90,53,0.08),rgba(35,77,81,0.08))] p-5">
            <div className="eyebrow">Why this page exists</div>
            <p className="mt-4 text-sm leading-7 text-foreground/78">
              A site like this needs public, inspectable examples that stand on
              their own. Reviewers should not have to infer the product from a
              blank archive or a single homepage request cycle.
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}
