export const dynamic = "force-static";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7f1e7] text-[#17120d]">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 py-20 text-center">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-[#8a5a2f]">
          Dialectic Daily
        </p>
        <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">
          Offline
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-[#5c5146]">
          Dialectic Daily is no longer publishing automated daily briefs. The scheduled digest and research process have been turned off.
        </p>
      </div>
    </main>
  );
}
