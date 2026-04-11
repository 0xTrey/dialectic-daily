export const metadata = {
  title: "How To Read A Brief",
  description:
    "A reader’s guide to the factual recap, competing cases, stress tests, and synthesis used by Dialectic Digest.",
};

const sections = [
  {
    title: "Start with the factual recap",
    body: "The recap should tell you what multiple pieces of reporting appear to agree on. If the recap itself feels shaky, the rest of the page should be read as highly provisional.",
  },
  {
    title: "Treat the two cases as surviving arguments",
    body: "The case for and case against are not meant to represent every opinion on the internet. They are the strongest arguments that still look alive after the brief tries to stress test each side.",
  },
  {
    title: "Use the stress tests to find the weak seam",
    body: "A useful brief names the thing most likely to break its own favored story. That is usually the fastest way to understand where the current interpretation is brittle.",
  },
  {
    title: "Read the synthesis as a ranking of support",
    body: "The synthesis is where the page should stop pretending all disagreements are equal. If one side currently has the stronger evidence, this is where the page needs to say it.",
  },
];

export default function GuidePage() {
  return (
    <div className="page-shell py-10 md:py-14">
      <section className="rounded-[36px] border border-black/10 bg-white/65 p-6 md:p-10">
        <div className="eyebrow">Guide</div>
        <h1 className="mt-4 font-serif text-5xl leading-[0.95] text-foreground md:text-6xl">
          How to use a dialectic brief without mistaking it for neutral mush.
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-foreground/72">
          A good dialectic page does not tell you that every interpretation is
          equally plausible. It gives you a cleaner map of the disagreement.
        </p>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-2">
        {sections.map((section) => (
          <article key={section.title} className="card-panel rounded-[28px] p-6">
            <h2 className="font-serif text-3xl text-foreground">{section.title}</h2>
            <p className="mt-4 text-sm leading-7 text-foreground/72">{section.body}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
