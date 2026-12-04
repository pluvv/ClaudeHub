# ClaudeHub

ClaudeHub is a **free, local-first workspace** for people who use multiple Claude.ai accounts. It saves your prompts, copied Claude replies, project notes, and handoff context on your own device.

**No Anthropic API key. No API billing. No paid service.** ClaudeHub does not generate AI responses itself. You use the official Claude.ai website for that, while ClaudeHub keeps your work organised and ready to carry between accounts.

## What it does

- Save work sessions locally in your browser
- Save your own prompts/notes and paste Claude's replies into the same archive
- Copy a session handoff and paste it into another Claude account
- Export individual sessions as Markdown and all saved sessions as JSON
- Keep reusable project instructions and progress notes
- Manually track the status/reset notes for four Claude.ai accounts
- Launch four separate Google Chrome profiles using the included Windows launcher files
- No API key, server-side AI proxy, paid API, or account-password storage

## Four Claude accounts on Windows

ClaudeHub does not sign into Claude.ai, read cookies, scrape usage, or automatically rotate accounts. Each Claude account stays in its own normal Chrome profile.

1. In Chrome, create four profiles and sign into one Claude.ai account in each profile.
2. The included launchers expect these Chrome profile folders:
   - Account A: `Default`
   - Account B: `Profile 1`
   - Account C: `Profile 2`
   - Account D: `Profile 3`
3. If Chrome created profiles in a different order, adjust the `--profile-directory` value in the matching `.bat` file inside `launchers`.
4. Double-click `launchers/open-account-a.bat`, `open-account-b.bat`, `open-account-c.bat`, or `open-account-d.bat` to open Claude.ai in that profile.
5. Keep ClaudeHub open in your main browser profile. Copy a session handoff from ClaudeHub, open the desired account launcher, and paste the handoff into Claude.ai.

The launcher files only open Chrome with a selected profile and the Claude.ai URL. They do not inspect or modify account data. Claude's own usage limits and reset times are controlled by Anthropic and are not combined by ClaudeHub.

## Run locally on Windows

Requirements: Node.js 20.9 or newer and Git.

```powershell
git clone https://github.com/pluvv/ClaudeHub.git
cd ClaudeHub
npm.cmd install
npm.cmd run dev
```

Open http://localhost:3000. Keep the terminal open while using ClaudeHub. Press Ctrl+C in the terminal to stop it.

If PowerShell blocks `npm.ps1`, use `npm.cmd` as shown above. There is no need to change PowerShell's execution policy.

## Local storage and backups

Saved work sessions, project notes, and account tracker values are stored in browser local storage on the current device and browser profile. They are not uploaded to ClaudeHub or synced to other devices. Export important work regularly. Clearing browser data can remove the local archive.

The ClaudeHub workspace itself does not need to be opened in all four Chrome profiles. Keep it in one main profile and use the launcher files for the four Claude.ai profiles.

## Privacy and safety

- Never enter your Claude passwords or verification codes into ClaudeHub.
- Never copy browser cookies or session tokens into the project.
- Do not commit private account information or local backup files.
- The app is intended to run on your own computer at localhost.
