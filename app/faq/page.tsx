export const metadata = {
  title: "FAQ",
  description: "Common questions about Dialectic Digest, its process, and its limitations.",
};

const faqs = [
  {
    question: "Is this trying to replace reading the underlying reporting?",
    answer:
      "No. The ideal use case is that the brief helps a reader decide which source material is worth opening next. It should reduce confusion, not replace primary reporting.",
  },
  {
    question: "Is every page written by a person?",
    answer:
      "No. AI assistance is part of the workflow. The site should make that obvious and explain how automation is being used instead of pretending the output appeared fully formed from a human newsroom process.",
  },
  {
    question: "Why not cover more stories?",
    answer:
      "Because volume is easy and clarity is not. A smaller number of stories with a more inspectable argument structure is more useful than a feed stuffed with shallow rewrites.",
  },
  {
    question: "What does a low-confidence story mean?",
    answer:
      "It means the evidence stack is thin, the reporting is early, or the story is too contested to lean hard on one interpretation. Low confidence is not failure. It is an explicit statement about the limits of the available reporting.",
  },
  {
    question: "What if a source cluster is too weak?",
    answer:
      "The page should say so clearly or not publish the brief at all. Production pages should not silently degrade into fake placeholder reporting.",
  },
  {
    question: "Who is this for?",
    answer:
      "Readers who already track news but do not want to be trapped inside one narrative frame. The site is built for people who want a sharper reading map, not a generic daily summary.",
  },
];

export default function FAQPage() {
  return (
    <div className="page-shell py-10 md:py-14">
      <section className="rounded-[36px] border border-black/10 bg-white/65 p-6 md:p-10">
        <div className="eyebrow">FAQ</div>
        <h1 className="mt-4 font-serif text-5xl leading-[0.95] text-foreground md:text-6xl">
          Questions readers should be able to answer without guessing.
        </h1>
      </section>

      <section className="mt-8 space-y-4">
        {faqs.map((item) => (
          <details key={item.question} className="card-panel rounded-[28px] p-6">
            <summary className="cursor-pointer text-xl font-semibold text-foreground">
              {item.question}
            </summary>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-foreground/74">
              {item.answer}
            </p>
          </details>
        ))}
      </section>
    </div>
  );
}
