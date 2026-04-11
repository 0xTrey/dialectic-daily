export const metadata = {
  title: "What Confidence Means",
  description:
    "How Dialectic Digest uses confidence labels and what they signal about the underlying evidence stack.",
};

const levels = [
  {
    title: "High confidence",
    body: "Multiple sources line up on the core facts and the counter-case is mostly about second-order implications rather than first-order uncertainty.",
  },
  {
    title: "Medium confidence",
    body: "The broad shape is visible, but important evidence is still moving. The likely interpretation is becoming clearer without being fully settled.",
  },
  {
    title: "Low confidence",
    body: "The reporting is early, narrow, or highly contested. The honest move is to say the picture is unstable instead of forcing a strong conclusion.",
  },
];

export default function ConfidenceGuidePage() {
  return (
    <div className="page-shell py-10 md:py-14">
      <section className="rounded-[36px] border border-black/10 bg-white/65 p-6 md:p-10">
        <div className="eyebrow">Guide</div>
        <h1 className="mt-4 font-serif text-5xl leading-[0.95] text-foreground md:text-6xl">
          Confidence is a claim about the evidence, not a mood.
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-foreground/72">
          Readers should be able to tell whether a story is settled, still
          moving, or too thin to lean on. The confidence label exists to make
          that judgment explicit.
        </p>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {levels.map((level) => (
          <article key={level.title} className="card-panel rounded-[28px] p-6">
            <h2 className="font-serif text-3xl text-foreground">{level.title}</h2>
            <p className="mt-4 text-sm leading-7 text-foreground/72">{level.body}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
