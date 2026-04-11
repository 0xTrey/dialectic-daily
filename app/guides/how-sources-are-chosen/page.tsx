export const metadata = {
  title: "How Sources Are Chosen",
  description:
    "How Dialectic Digest selects seed coverage, expands the source set, and decides when a story is too thin to trust.",
};

export default function SourcesGuidePage() {
  return (
    <div className="page-shell py-10 md:py-14">
      <section className="rounded-[36px] border border-black/10 bg-white/65 p-6 md:p-10">
        <div className="eyebrow">Guide</div>
        <h1 className="mt-4 font-serif text-5xl leading-[0.95] text-foreground md:text-6xl">
          Source selection should narrow uncertainty, not launder it.
        </h1>
        <div className="mt-6 max-w-3xl space-y-4 text-base leading-8 text-foreground/72">
          <p>
            The first story seen in a news feed should not automatically become
            the story frame. Dialectic Digest starts from a seed cluster of
            coverage, then looks for follow-on reporting that either confirms or
            complicates the initial read.
          </p>
          <p>
            Useful source diversity does not mean forced partisan symmetry. It
            means enough reporting range to distinguish what multiple outlets are
            actually observing from how each outlet is choosing to interpret it.
          </p>
          <p>
            If a story is too thin, too circular, or too dependent on one weak
            source chain, the safer choice is to mark that clearly or skip the
            brief entirely.
          </p>
        </div>
      </section>
    </div>
  );
}
