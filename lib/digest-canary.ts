import { getDailyDigest, getHeadlinePreviews } from "@/lib/digest";
import {
  buildDigestCacheKey,
  getDigestCanaryTarget,
  type DigestEditionKey,
} from "@/lib/digest-edition";

type DigestCanaryStatus = "passed" | "recovered" | "degraded" | "failed";

type DigestCanaryIssue =
  | "digest_unavailable"
  | "digest_generation_error"
  | "headline_provider_fallback"
  | "follow_on_research_unavailable"
  | "non_live_digest_mode";

export type DigestCanaryResult =
  | {
      ok: true;
      skipped: true;
      status: "passed";
      reason: string;
      date: string;
      hour: number;
      minute: number;
      notified: false;
    }
  | {
      ok: boolean;
      skipped: false;
      status: DigestCanaryStatus;
      date: string;
      editionKey: DigestEditionKey;
      cacheKey: string;
      storyCount: number;
      generatedAt: string | null;
      issues: DigestCanaryIssue[];
      note?: string;
      provider?: string;
      durationMs: number;
      notified: boolean;
      notificationError?: string;
      diagnosis: string;
    };

function shouldMarkRecovered(generatedAt: string, now: Date) {
  const generated = new Date(generatedAt);

  if (Number.isNaN(generated.getTime())) {
    return false;
  }

  return Math.abs(now.getTime() - generated.getTime()) <= 2 * 60 * 1000;
}

async function sendSlackWebhook(message: string) {
  const webhookUrl = process.env.DIGEST_CANARY_SLACK_WEBHOOK_URL;

  if (!webhookUrl) {
    return { sent: false as const, error: null };
  }

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      text: message,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    return {
      sent: false as const,
      error: `Slack webhook returned ${response.status}: ${body}`,
    };
  }

  return { sent: true as const, error: null };
}

async function sendDiscordMessage(message: string) {
  const token = process.env.DIGEST_CANARY_DISCORD_BOT_TOKEN;
  const channelId = process.env.DIGEST_CANARY_DISCORD_CHANNEL_ID;

  if (!token || !channelId) {
    return { sent: false as const, error: null };
  }

  const response = await fetch(
    `https://discord.com/api/v10/channels/${channelId}/messages`,
    {
      method: "POST",
      headers: {
        authorization: `Bot ${token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        content: message,
        allowed_mentions: {
          parse: [],
        },
      }),
    },
  );

  if (!response.ok) {
    const body = await response.text();
    return {
      sent: false as const,
      error: `Discord API returned ${response.status}: ${body}`,
    };
  }

  return { sent: true as const, error: null };
}

async function sendCanaryNotification(message: string) {
  const discord = await sendDiscordMessage(message);
  if (discord.sent || discord.error) {
    return discord;
  }

  return sendSlackWebhook(message);
}

function buildNotificationMessage(result: Extract<DigestCanaryResult, { skipped: false }>) {
  const title =
    result.status === "failed"
      ? "Dialectic Daily digest canary failed"
      : result.status === "recovered"
        ? "Dialectic Daily digest canary recovered the edition"
        : "Dialectic Daily digest canary detected degraded coverage";

  const lines = [
    `**${title}**`,
    `Edition: \`${result.cacheKey}\``,
    `Status: \`${result.status}\``,
    `Diagnosis: ${result.diagnosis}`,
    `Stories: ${result.storyCount}`,
    `Generated at: ${result.generatedAt ?? "none"}`,
    result.provider ? `Headline provider: ${result.provider}` : null,
    result.issues.length > 0 ? `Issues: ${result.issues.join(", ")}` : null,
    result.note ? `Note: ${result.note}` : null,
    `Digest: https://dialectic-daily.com/`,
    `API: https://dialectic-daily.com/api/digest`,
  ].filter(Boolean);

  return lines.join("\n").slice(0, 1900);
}

export async function runDigestCanary(
  input?: {
    now?: Date;
    notify?: boolean;
  },
): Promise<DigestCanaryResult> {
  const now = input?.now ?? new Date();
  const notify = input?.notify ?? true;
  const target = getDigestCanaryTarget(now);

  if (!target.shouldRunNow) {
    return {
      ok: true,
      skipped: true,
      status: "passed",
      reason: target.reason,
      date: target.date,
      hour: target.hour,
      minute: target.minute,
      notified: false,
    };
  }

  const startedAt = Date.now();
  const cacheKey = buildDigestCacheKey(target.date, target.editionKey);
  const issues: DigestCanaryIssue[] = [];
  let note: string | undefined;
  let provider: string | undefined;

  try {
    const [headlines, envelope] = await Promise.all([
      getHeadlinePreviews(5),
      getDailyDigest({
        date: target.date,
        editionKey: target.editionKey,
        limit: 3,
      }),
    ]);

    note = envelope?.note ?? headlines.note;
    provider = headlines.provider;

    if (process.env.PERPLEXITY_API_KEY && !headlines.provider.startsWith("Perplexity")) {
      issues.push("headline_provider_fallback");
    }

    if (envelope?.note?.includes("Follow-on research was unavailable")) {
      issues.push("follow_on_research_unavailable");
    }

    if (!envelope) {
      issues.push("digest_unavailable");
    } else if (envelope.mode !== "live") {
      issues.push("non_live_digest_mode");
    }

    let status: DigestCanaryStatus;
    let diagnosis: string;

    if (!envelope) {
      status = "failed";
      diagnosis = "The expected digest edition was still unavailable after the canary check.";
    } else if (shouldMarkRecovered(envelope.generatedAt, now)) {
      status = issues.length > 0 ? "degraded" : "recovered";
      diagnosis =
        status === "recovered"
          ? "The canary generated the missing edition during its recovery check."
          : "The canary generated the edition, but the coverage stack remained degraded.";
    } else if (issues.length > 0) {
      status = "degraded";
      diagnosis =
        "The edition exists, but one or more sourcing or follow-on-research checks degraded.";
    } else {
      status = "passed";
      diagnosis = "The expected digest edition was available and the live sourcing checks passed.";
    }

    const result: Extract<DigestCanaryResult, { skipped: false }> = {
      ok: status !== "failed",
      skipped: false,
      status,
      date: target.date,
      editionKey: target.editionKey,
      cacheKey,
      storyCount: envelope?.digest.stories.length ?? 0,
      generatedAt: envelope?.generatedAt ?? null,
      issues,
      note,
      provider,
      durationMs: Date.now() - startedAt,
      notified: false,
      diagnosis,
    };

    if (notify && status !== "passed") {
      const notification = await sendCanaryNotification(buildNotificationMessage(result));
      result.notified = notification.sent;
      if (notification.error) {
        result.notificationError = notification.error;
      }
    }

    return result;
  } catch (error) {
    const result: Extract<DigestCanaryResult, { skipped: false }> = {
      ok: false,
      skipped: false,
      status: "failed",
      date: target.date,
      editionKey: target.editionKey,
      cacheKey,
      storyCount: 0,
      generatedAt: null,
      issues: ["digest_generation_error"],
      note:
        error instanceof Error
          ? error.message
          : "The digest canary encountered an unknown generation error.",
      provider,
      durationMs: Date.now() - startedAt,
      notified: false,
      diagnosis: "The canary could not complete the digest health check because generation threw an error.",
    };

    if (notify) {
      const notification = await sendCanaryNotification(buildNotificationMessage(result));
      result.notified = notification.sent;
      if (notification.error) {
        result.notificationError = notification.error;
      }
    }

    return result;
  }
}
