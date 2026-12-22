# Contributing to StuffingGuard

Bug fixes, features, docs and accessibility improvements are all welcome.

## Set up

You need Node.js 22.12 or newer.

1. Fork the repository on GitHub.
2. Clone your fork and start the app:

   ```bash
   git clone https://github.com/<your-username>/stuffingguard.git
   cd stuffingguard
   git remote add upstream https://github.com/gitmhd/stuffingguard.git
   cd frontend
   npm ci
   npm run dev
   ```

3. Open http://localhost:3000.

No API keys are needed.

## Make a change

1. Create a branch from the latest `dev`:

   ```bash
   git fetch upstream dev
   git checkout --no-track -b fix/short-description upstream/dev
   ```

2. Make the change. Add a test if it touches `app/utils/leakCheck.ts`.
3. Run the same checks as CI:

   ```bash
   npm run lint
   npm test
   npm run build
   ```

4. Open a pull request against `dev`, and link the issue it addresses.

## Rules for the checking code

- A failed or unexpected response must never be shown as "All Clear".
- Passwords, and their full hashes, must never leave the browser.
- Never log what the user enters or the results.
- If a change sends new data anywhere, update the privacy page too.

Please don't use real people's emails or passwords in tests, issues or screenshots.
