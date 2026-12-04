# ClaudeHub

ClaudeHub is a Claude-inspired personal AI workspace built with Next.js. It provides a chat interface using the official Anthropic API, local conversation history, project context notes, and a manual tracker for four separate Claude.ai subscriptions.

## Important account boundary

ClaudeHub does **not** sign in to Claude.ai consumer accounts, reuse browser sessions, scrape usage, or automatically rotate consumer subscription logins. Subscription allowances remain separate. The A/B/C/D screen is a manual status and reset-time tracker only.

The chat uses the Anthropic API. API billing is separate from Claude.ai subscriptions. Multiple API keys can be configured for server-side failover; this does not combine subscription allowances or guarantee extra quota.

## Included

- Responsive Claude-inspired chat workspace
- Current Claude API model selector (Sonnet 5.5, Opus 5.5, Fable 5.2, Haiku 5.5)
- Thinking-effort selector
- Browser-local conversation history and JSON export
- Project workspace with reusable instructions and progress notes
- Manual A/B/C/D account status and reset-time tracker
- Copyable project context handoff for continuing work in another account
- Markdown export for individual project context
- Server-side Anthropic API route; API keys are never exposed to the browser
- API-key failover for authentication, rate-limit, and temporary server errors
- GitHub Actions build check

## Requirements

- Node.js 20.9 or newer
- npm
- An Anthropic API key for live Claude responses

## Run on Windows

1. Install Node.js 20 LTS or newer from https://nodejs.org/ (choose the LTS installer).
2. Open Command Prompt or PowerShell.
3. Clone the repository:

   ```powershell
   git clone https://github.com/pluvv/ClaudeHub.git
   cd ClaudeHub
   ```

4. Install dependencies:

   ```powershell
   npm install
   ```

5. Copy the environment template:

   ```powershell
   Copy-Item .env.example .env.local
   ```

6. Open `.env.local` in Notepad and replace the placeholder with your Anthropic API key. Keep the key private; never paste it into GitHub or chat.

7. Start the development server:

   ```powershell
   npm run dev
   ```

8. Open http://localhost:3000 in your browser.

Stop the server with Ctrl+C in the terminal.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `ANTHROPIC_API_KEYS` | One or more comma-separated Anthropic API keys; server-side only |
| `ANTHROPIC_DEFAULT_MODEL` | Optional default model ID from the model list in `app/api/chat/route.ts` |

Keep real keys in `.env.local` locally and in your hosting provider's encrypted environment settings in production. Never commit `.env.local`.

## Data and privacy

Conversations, projects, and account tracker values are stored in the browser's local storage on the current device and browser. They do not currently sync across devices or users. Export important chats and project context regularly. Do not use this early version on a shared device for sensitive information.

## Current limitations / next deployment work

- No user login or cloud database yet; local browser storage is the current persistence layer.
- No automatic access to Claude.ai subscription usage or account switching.
- Live responses require an Anthropic API key and API billing.
- Production hosting still needs to be configured with a server runtime and the API key stored as a server-side secret.
- Do not deploy this early version as a public, unrestricted app: user authentication, request rate limiting, and cloud database protections must be added before exposing an API key-backed endpoint to the internet.
