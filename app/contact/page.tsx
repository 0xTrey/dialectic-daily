import Link from "next/link";

export const metadata = {
  title: "Contact",
  description:
    "How to contact Dialectic Digest for corrections, questions, and editorial feedback.",
};

export default function ContactPage() {
  return (
    <div className="page-shell py-10 md:py-14">
      <section className="grid gap-8 rounded-[36px] border border-black/10 bg-white/65 p-6 md:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)] md:p-10">
        <div className="space-y-5">
          <div className="eyebrow">Contact</div>
          <h1 className="font-serif text-5xl leading-[0.95] text-foreground md:text-6xl">
            Corrections, questions, and reviewer context.
          </h1>
          <p className="max-w-3xl text-lg leading-8 text-foreground/72">
            The fastest way to reach the publisher is by email. If you are
            reporting a factual issue, include the page URL, the disputed claim,
            and the source that should be checked.
          </p>
        </div>

        <div className="card-panel rounded-[28px] p-6 text-sm leading-7 text-foreground/74">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-foreground/45">
            Primary contact
          </p>
          <p className="mt-4">
            <a
              href="mailto:trey@elevationengine.co"
              className="underline decoration-black/20 underline-offset-4"
            >
              trey@elevationengine.co
            </a>
          </p>
          <p className="mt-4">
            Publisher: Trey Harnden
            <br />
            Site: Dialectic Digest / dialectic-daily.com
          </p>
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <article className="card-panel rounded-[28px] p-6">
          <div className="eyebrow">Corrections</div>
          <p className="mt-4 text-sm leading-7 text-foreground/72">
            Send the URL, the issue, and the reporting that should be reviewed.
            Broken links and factual recap errors are especially helpful to flag.
          </p>
        </article>
        <article className="card-panel rounded-[28px] p-6">
          <div className="eyebrow">Policy</div>
          <p className="mt-4 text-sm leading-7 text-foreground/72">
            For standards and AI disclosure, read the{" "}
            <Link href="/standards" className="underline decoration-black/20 underline-offset-4">
              editorial standards
            </Link>{" "}
            page before assuming how the workflow operates.
          </p>
        </article>
        <article className="card-panel rounded-[28px] p-6">
          <div className="eyebrow">Privacy</div>
          <p className="mt-4 text-sm leading-7 text-foreground/72">
            For data, cookies, analytics, and browser-local storage behavior,
            read the{" "}
            <Link href="/privacy" className="underline decoration-black/20 underline-offset-4">
              privacy page
            </Link>
            .
          </p>
        </article>
      </section>
    </div>
  );
}
