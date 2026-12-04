# ClaudeHub

A Claude-inspired workspace for conversations, model selection, thinking effort, local chat history, and secure Anthropic API access.

## Important account boundary

ClaudeHub does **not** sign in to Claude.ai consumer accounts, reuse browser sessions, or rotate consumer subscription logins. Anthropic API access is separate from Claude.ai subscription allowances and is billed according to API usage.

The workspace includes a place to manage conversations and an API-key failover foundation. If multiple API keys are configured, ClaudeHub can try the next configured key after authentication, rate-limit, or temporary server errors. This is API-key failover, not subscription pooling.

## Requirements

- Node.js 20.9+
- An Anthropic API key for live responses

## Run locally

1. Clone this repository.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env.local`.
4. Put your Anthropic API key(s) in `ANTHROPIC_API_KEYS`. Separate multiple API keys with commas.
5. Start the app:

   ```bash
   npm run dev
   ```

6. Open http://localhost:3000.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `ANTHROPIC_API_KEYS` | One or more comma-separated Anthropic API keys. Server-side only. |
| `ANTHROPIC_DEFAULT_MODEL` | Optional default model ID. |

Never commit real API keys. Keep them in `.env.local` locally and in your hosting provider's encrypted environment settings in production.

## Current implementation

- Claude-inspired responsive chat workspace
- Model selector for Sonnet, Opus, and Haiku
- Thinking effort selector
- Local browser conversation persistence
- JSON conversation export
- Server-side Anthropic API route
- API-key failover across configured API keys
- No consumer-account credential collection or session automation

## Planned next

- Persistent database and user authentication
- Projects and reusable project context
- Manual A/B/C/D subscription tracker (status and reset notes only)
- Import/export and portable context packs
- Deployment configuration and automated checks

## Privacy note

Conversation history currently lives in the browser's local storage on the device where it was created. Do not use this early build for sensitive information on a shared device.
