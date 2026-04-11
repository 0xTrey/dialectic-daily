export const metadata = {
  title: "Privacy",
  description: "Privacy notes for Dialectic Digest and its browser-local archive.",
};

export default function PrivacyPage() {
  return (
    <div className="page-shell py-10 md:py-14">
      <section className="rounded-[36px] border border-black/10 bg-white/65 p-6 md:p-10">
        <div className="eyebrow">Privacy</div>
        <h1 className="mt-4 font-serif text-5xl leading-[0.95] text-foreground md:text-6xl">
          Minimal data by default.
        </h1>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="space-y-4 text-sm leading-7 text-foreground/74">
            <p>
              Dialectic Digest does not require an account and does not maintain
              per-user server-side history in this MVP.
            </p>
            <p>
              Generated digests are stored in your browser using local storage
              so you can reopen them on the same device. Clearing browser
              storage removes that archive.
            </p>
            <p>
              If AdSense is enabled, Google may collect data through its own ad
              delivery systems subject to Google’s policies and your site’s
              configuration.
            </p>
            <p>
              If Google Analytics is enabled, Google may also collect usage and
              device data through its analytics scripts and cookies.
            </p>
          </div>

          <div className="card-panel rounded-[28px] p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-foreground/45">
              What this MVP uses
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-7 text-foreground/72">
              <li>Headline provider requests from the server</li>
              <li>One LLM request per generated story</li>
              <li>Browser-local digest archive on the client</li>
              <li>Optional AdSense script and display units when enabled</li>
              <li>Optional Google Analytics page and usage measurement when enabled</li>
            </ul>
            <p className="mt-6 text-sm leading-7 text-foreground/72">
              Contact: trey@elevationengine.co
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
