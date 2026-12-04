import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

type ChatMessage = { role: "user" | "assistant"; content: string };

const FALLBACK_MODELS = [
  "claude-sonnet-5-5",
  "claude-opus-5-5",
  "claude-fable-5-2",
  "claude-haiku-5-5",
];

export async function POST(request: NextRequest) {
  let body: { messages?: ChatMessage[]; model?: string; effort?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The request body must be valid JSON." }, { status: 400 });
  }

  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: "Add a message before sending." }, { status: 400 });
  }
  if (messages.some((m) => !m || !["user", "assistant"].includes(m.role) || typeof m.content !== "string")) {
    return NextResponse.json({ error: "Messages must contain user/assistant roles and text content." }, { status: 400 });
  }

  const keys = (process.env.ANTHROPIC_API_KEYS || "")
    .split(",")
    .map((key) => key.trim())
    .filter(Boolean);

  if (keys.length === 0) {
    return NextResponse.json(
      { error: "ClaudeHub is ready, but no Anthropic API key is configured. Add ANTHROPIC_API_KEYS to your local .env.local file or hosting environment. API usage is billed separately from Claude.ai subscriptions." },
      { status: 503 }
    );
  }

  const model = body.model && FALLBACK_MODELS.includes(body.model)
    ? body.model
    : (process.env.ANTHROPIC_DEFAULT_MODEL && FALLBACK_MODELS.includes(process.env.ANTHROPIC_DEFAULT_MODEL) ? process.env.ANTHROPIC_DEFAULT_MODEL : FALLBACK_MODELS[0]);
  const effort = ["low", "medium", "high", "xhigh", "max"].includes(body.effort || "") ? body.effort : "high";

  let lastStatus = 502;
  let lastError = "The Anthropic API could not complete the request.";

  for (let index = 0; index < keys.length; index++) {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": keys[index],
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 16000,
        output_config: { effort },
        messages,
      }),
      cache: "no-store",
    });

    const data = await response.json().catch(() => ({}));

    if (response.ok) {
      const text = Array.isArray(data.content)
        ? data.content.filter((part: { type?: string }) => part.type === "text").map((part: { text?: string }) => part.text || "").join("\n")
        : "";
      return NextResponse.json({
        text,
        model: data.model || model,
        usage: data.usage || null,
        keySlot: index + 1,
        keySlots: keys.length,
      });
    }

    lastStatus = response.status;
    lastError = data?.error?.message || "Anthropic API request failed.";

    // Try the next configured API key for authentication, rate-limit, or temporary server errors.
    if (![401, 403, 429, 500, 502, 503, 529].includes(response.status)) break;
  }

  return NextResponse.json(
    { error: lastError, triedKeySlots: keys.length },
    { status: lastStatus >= 400 && lastStatus <= 599 ? lastStatus : 502 }
  );
}