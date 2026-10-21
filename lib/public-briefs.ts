import type { StoryDialectic } from "@/types";

export type PublicBrief = {
  slug: string;
  headline: string;
  description: string;
  publishedAt: string;
  story: StoryDialectic;
};

export const publicBriefs: PublicBrief[] = [
  {
    slug: "social-media-addiction-verdict",
    headline: "Reference Brief: social platform liability and youth-harm claims",
    description:
      "A reference brief on the California verdict against Meta and YouTube and the broader dispute over product design, causation, and platform accountability.",
    publishedAt: "2026-04-11T08:30:00.000Z",
    story: {
      id: "public-social-media-addiction-verdict",
      title: "Meta and YouTube liability verdict reshapes the youth-safety debate",
      topic: "Platform Liability / Youth Safety",
      factualRecap:
        "A California jury found Meta and YouTube liable in a closely watched youth-harm case that argued the platforms' design choices, not just user-posted content, contributed to compulsive use and mental-health damage. The verdict awarded compensatory and punitive damages and immediately raised the stakes for thousands of similar cases already queued behind it. The legal significance is less about the dollar amount than about whether courts will keep treating recommendation design, infinite scroll, autoplay, and engagement optimization as product architecture that can be evaluated under ordinary negligence and defect theories.",
      dominantNarrative:
        "The dominant narrative is that the verdict marks a long-overdue accountability moment for platforms that knowingly built products to maximize adolescent engagement while internal research flagged harm.",
      argumentFor: [
        "The core argument for the verdict is that the features at issue were intentional product choices designed to keep minors coming back, not neutral background conditions of the internet.",
        "Internal platform research and prior public disclosures weaken the claim that the companies were unaware of foreseeable youth harms tied to body image, compulsive use, and engagement loops.",
        "Framing the case around product design rather than merely hosted speech gives plaintiffs a serious theory for why platform immunity should not automatically swallow all accountability claims.",
      ],
      argumentAgainst: [
        "The strongest argument against the verdict is that it stretches product liability into an area where causation is unusually hard to prove because digital harms are diffuse, multifactor, and often tangled with family, school, and preexisting mental-health conditions.",
        "The line between content and design is much blurrier in recommendation systems than it sounds in courtroom shorthand, which means this theory could become an indirect attack on the logic behind platform immunity.",
        "If courts treat engagement itself as evidence of defect, the precedent could spill well beyond youth safety and expose a broad class of software products to hindsight liability.",
      ],
      stressTestFor: [
        "The pro-verdict case weakens if appellate courts conclude that plaintiffs are really suing over editorial or recommendation choices dressed up as design claims.",
        "It also weakens if future plaintiffs cannot show a clearer evidentiary chain between platform mechanics and specific harms than this bellwether case did.",
      ],
      stressTestAgainst: [
        "The anti-verdict case weakens if more internal documents and follow-on cases keep showing that the companies measured youth harms, understood them, and still chose retention over mitigation.",
        "It also loses force if courts manage to cabin liability to narrow product-design facts rather than opening the door to every grievance about engaging software.",
      ],
      synthesis:
        "The accountability case is stronger at the level of this specific verdict than the broad slippery-slope objections suggest, because the plaintiff theory is narrower than 'social media is bad.' But the defense is right that the appeals process matters enormously: the next question is whether courts can articulate a limiting principle that punishes negligent youth-targeted design without converting all recommendation systems into perpetual product-defect litigation. For now the evidence supports treating this as a meaningful accountability turning point, but not yet as a settled new legal regime.",
      confidence: "medium",
      whatToWatch: [
        "How appellate courts handle the design-versus-content distinction and whether Section 230 arguments regain traction.",
        "Whether follow-on cases produce stronger causal evidence and larger judgments.",
        "Whether legislatures use the verdict as a prompt for youth-safety rules rather than leaving the issue entirely to tort law.",
      ],
      generatedAt: "2026-04-11T08:30:00.000Z",
      sources: [
        {
          title: "Jury finds Instagram and YouTube liable in a landmark social media addiction trial",
          url: "https://apnews.com/article/5e54075023d837ccdc76c4ca512e925d",
          publisher: "Associated Press",
          publishedAt: "2026-03-26T00:00:00.000Z",
          summary:
            "AP frames the verdict as a first-of-its-kind jury decision with potential consequences for a large queue of similar youth-harm lawsuits.",
        },
        {
          title: "Meta and YouTube found liable of negligence in landmark social media addiction trial",
          url: "https://www.nbcnewyork.com/news/national-international/verdict-la-social-media-addiction-trial/6481380/",
          publisher: "NBC News",
          publishedAt: "2026-03-26T00:00:00.000Z",
          summary:
            "NBC emphasizes the design-feature theory and the companies' stated intention to challenge the ruling on appeal.",
        },
        {
          title: "Jury finds Meta, YouTube liable for social media addiction: What we know",
          url: "https://www.aljazeera.com/news/2026/3/26/jury-finds-meta-youtube-liable-for-social-media-addiction-what-we-know",
          publisher: "Al Jazeera",
          publishedAt: "2026-03-26T00:00:00.000Z",
          summary:
            "Al Jazeera highlights the split between the plaintiff's design-harm case and the companies' argument that broader life circumstances explain the injuries.",
        },
      ],
    },
  },
  {
    slug: "ai-chip-export-controls",
    headline: "Reference Brief: AI chip export controls and the China policy split",
    description:
      "A reference brief on the recurring dispute over whether tighter AI chip controls protect U.S. security or mainly tax domestic builders while accelerating Chinese substitution.",
    publishedAt: "2026-04-11T08:40:00.000Z",
    story: {
      id: "public-ai-chip-export-controls",
      title: "AI chip export controls sharpen the split between security logic and market logic",
      topic: "AI Chips / China Policy",
      factualRecap:
        "The United States has repeatedly tightened chip-export controls aimed at limiting China's access to advanced AI hardware and related manufacturing tools, while companies such as Nvidia keep warning that stricter rules carry real commercial costs. In practice the debate is no longer about whether controls exist but about how broad they should be, how enforceable they are, and whether partial restrictions delay Chinese capability or simply subsidize domestic substitution. Reporting across Reuters, AP, and NPR has shown the same tension from different angles: national-security officials argue the controls are necessary to slow military-relevant AI capacity, while industry voices argue the rules are strategically clumsy when they block U.S. firms without fully stopping Chinese adaptation.",
      dominantNarrative:
        "The dominant narrative is that tighter export controls are an unavoidable national-security measure because advanced AI chips are too strategically important to leave in a normal trade bucket.",
      argumentFor: [
        "Advanced AI chips are not ordinary consumer goods; they sit directly upstream from military, surveillance, and frontier-model capabilities, which makes some degree of export restriction strategically rational.",
        "Waiting for perfect enforceability is not a serious policy option when the alternative is allowing adversaries to buy more compute capacity while the regulatory argument drags on.",
        "Even imperfect controls can raise costs, slow timelines, and force substitute workarounds, which is still valuable if the policy goal is delay rather than permanent technological freeze.",
      ],
      argumentAgainst: [
        "The strongest case against the current approach is that the rules are often narrow enough to hurt U.S. firms immediately but broad enough to encourage Chinese customers and governments to accelerate domestic alternatives.",
        "Compliance churn, licensing uncertainty, and repeated rule revisions can become a tax on American chipmakers and cloud builders without producing a stable strategic advantage.",
        "When policy tries to micromanage technical thresholds in a fast-moving industry, it risks becoming reactive, leaky, and easy to route around through downgraded or repackaged products.",
      ],
      stressTestFor: [
        "The security-first case weakens if Chinese firms keep closing the capability gap faster than the rules can be updated, turning the controls into a costly signaling exercise.",
        "It also weakens if allied and non-U.S. suppliers absorb the displaced demand while U.S. firms simply lose influence and revenue.",
      ],
      stressTestAgainst: [
        "The market-first critique weakens if evidence keeps showing that access restrictions meaningfully delay China's frontier training capacity and related military applications.",
        "It also loses force if policymakers can simplify the rule set enough that compliance becomes predictable rather than chaotic.",
      ],
      synthesis:
        "The best reading is that export controls are strategically defensible but operationally fragile. The question is no longer whether to draw a line around advanced AI hardware; it is whether Washington can draw that line in a way that is durable, legible, and hard to arbitrage. Right now the security rationale is stronger than the laissez-faire case, but the implementation critique is stronger than officials usually admit. That means the policy should be judged less by speeches and more by whether it actually constrains capability growth without permanently pushing global customers away from the U.S. stack.",
      confidence: "medium",
      whatToWatch: [
        "Whether future rule updates simplify or further complicate the threshold and licensing regime.",
        "How quickly Chinese firms replace constrained imports with domestic chips or alternative supply paths.",
        "Whether U.S. chipmakers keep reporting material revenue hits without evidence of equally material strategic gains.",
      ],
      generatedAt: "2026-04-11T08:40:00.000Z",
      sources: [
        {
          title: "U.S. tackles loopholes in curbs on AI chip exports to China",
          url: "https://www.cnbc.com/2023/10/16/us-tackles-loopholes-in-curbs-on-ai-chip-exports-to-china.html",
          publisher: "CNBC / Reuters",
          publishedAt: "2023-10-16T00:00:00.000Z",
          summary:
            "Reuters' reporting on rule tightening shows how Washington has repeatedly tried to close product-specific loopholes in earlier chip restrictions.",
        },
        {
          title: "Chip stocks drop as Nvidia, AMD warn of China export control costs",
          url: "https://www.cnbc.com/2025/04/16/chip-stocks-fall-as-nvidia-amd-warn-of-higher-costs-from-china-export-controls.html",
          publisher: "CNBC",
          publishedAt: "2025-04-16T00:00:00.000Z",
          summary:
            "CNBC focuses on the direct commercial hit to major U.S. chip firms and the investor reaction to another round of tighter controls.",
        },
        {
          title: "Nvidia says U.S. will limit sales of advanced chips to China",
          url: "https://www.npr.org/2025/04/16/nx-s1-5366665/nvidia-china-h20-chips-exports",
          publisher: "NPR",
          publishedAt: "2025-04-16T00:00:00.000Z",
          summary:
            "NPR captures the national-security framing while also making clear how quickly the restrictions feed back into company planning and product strategy.",
        },
        {
          title: "Trump administration rescinds curbs on AI chip exports to foreign markets",
          url: "https://apnews.com/article/bb05a9760abb8a320a447f58599e2ab6",
          publisher: "Associated Press",
          publishedAt: "2025-05-14T00:00:00.000Z",
          summary:
            "AP highlights the pushback from industry and allied markets when U.S. restrictions extend beyond the China-specific core of the security case.",
        },
      ],
    },
  },
  {
    slug: "fed-rates-and-uncertainty",
    headline: "Reference Brief: the Fed holds rates steady under inflation and tariff pressure",
    description:
      "A reference brief on the recurring argument over whether holding rates steady is disciplined inflation management or an avoidable drag on the economy.",
    publishedAt: "2026-04-11T08:50:00.000Z",
    story: {
      id: "public-fed-rates-and-uncertainty",
      title: "Fed rate holds invite two competing stories about discipline and delay",
      topic: "Federal Reserve / Inflation",
      factualRecap:
        "In early 2025 the Federal Reserve held its benchmark rate steady while signaling that inflation risks, growth risks, and policy uncertainty were all still in play. Coverage from CNBC, AP, and CNN converged on the same broad facts: officials were reluctant to move too quickly because tariffs and broader policy volatility could keep price pressures elevated even as growth cooled. The interpretive split was about whether caution was prudent or overdone. One reading treated the pause as a necessary defense of inflation credibility. The other treated it as a sign the Fed was letting uncertainty paralyze policy while the economy absorbed unnecessary drag.",
      dominantNarrative:
        "The dominant narrative is that holding rates steady is the responsible move when inflation risks remain alive and policymakers do not yet know how new tariffs and fiscal changes will flow through the economy.",
      argumentFor: [
        "A central bank that cuts too early after an inflation fight risks having to reverse course, which can do more damage to credibility than waiting for clearer evidence.",
        "Tariffs and policy volatility create exactly the kind of noisy environment in which a patient Fed can justify gathering more data before changing the rate path.",
        "If labor markets remain resilient and inflation is still above target, the burden of proof should be on those demanding faster cuts, not on those preferring caution.",
      ],
      argumentAgainst: [
        "The strongest counterargument is that policy works with long lags, so excessive caution can amount to tightening by inertia even when the economy is already slowing.",
        "If the Fed keeps treating every new uncertainty as a reason to wait, it can end up overfitting to noise and missing the moment when growth support is actually warranted.",
        "The practical cost of delay falls on borrowers, smaller businesses, and interest-sensitive sectors long before the inflation fight is visibly won in headline data.",
      ],
      stressTestFor: [
        "The caution-first story weakens if inflation keeps easing while labor-market softness becomes clearer, because then patience begins to look like avoidable delay.",
        "It also weakens if later revisions show that policy uncertainty never translated into the inflation persistence the Fed feared.",
      ],
      stressTestAgainst: [
        "The cut-sooner story weakens if tariffs and supply shocks do, in fact, keep inflation sticky enough that an early easing move would have looked reckless.",
        "It also loses force if real activity remains healthy despite the prolonged hold, because then the supposed drag is less severe than critics claim.",
      ],
      synthesis:
        "The stronger side of the argument depends on whether you think the main policy error to avoid is reigniting inflation or needlessly deepening a slowdown. At the moment the Fed's caution is defensible, but only as a temporary posture. A hold is easiest to defend when uncertainty is high and incoming data is mixed; it becomes much harder to defend if the same uncertainty simply becomes an excuse for drift. For now the evidence supports patience more than immediate easing, but not an open-ended patience with no clearly stated trigger for change.",
      confidence: "medium",
      whatToWatch: [
        "Whether core inflation and services inflation keep cooling or flatten out above target.",
        "Whether labor-market data begins to soften enough that holding rates steady starts to look pro-cyclical.",
        "Whether policymakers articulate a clearer threshold for when uncertainty becomes resolved enough to cut.",
      ],
      generatedAt: "2026-04-11T08:50:00.000Z",
      sources: [
        {
          title: "Fed holds interest rates steady, still sees two cuts coming this year",
          url: "https://www.cnbc.com/2025/03/19/fed-rate-decision-march-2025.html",
          publisher: "CNBC",
          publishedAt: "2025-03-19T00:00:00.000Z",
          summary:
            "CNBC focuses on the unchanged rate decision, the dot-plot signal for future cuts, and the way tariff concerns complicated the outlook.",
        },
        {
          title: "Federal Reserve sees tariffs raising inflation this year, keeps key rate unchanged",
          url: "https://apnews.com/article/a9008f1bb081093cd149967e3e637c7b",
          publisher: "Associated Press",
          publishedAt: "2025-03-19T00:00:00.000Z",
          summary:
            "AP emphasizes the Fed's concern that tariff policy could sustain inflation even as growth projections weaken.",
        },
        {
          title: "The Fed holds interest rates steady but cuts economic growth forecasts because of tariffs",
          url: "https://amp.cnn.com/business/live-news/federal-reserve-interest-rate-03-19-25",
          publisher: "CNN",
          publishedAt: "2025-03-19T00:00:00.000Z",
          summary:
            "CNN frames the decision around the difficulty of balancing sticky inflation risks against a slower-growth outlook.",
        },
      ],
    },
  },
];

export function getPublicBrief(slug: string) {
  return publicBriefs.find((brief) => brief.slug === slug) ?? null;
}
