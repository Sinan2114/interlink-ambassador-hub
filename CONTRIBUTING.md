# Contributing to Ambassador Hub

Thank you for helping improve this independent, community-led learning project. Contributions that solve real usability, accessibility, documentation, reliability or security problems are welcome.

## Start here

1. Read [README](README.md), [CODE_OF_CONDUCT](CODE_OF_CONDUCT.md) and [NOTICE](NOTICE.md).
2. Check the [open issues](https://github.com/billionaire199/interlink-ambassador-hub/issues). For larger changes, discuss the approach on an issue first.
3. Fork the repository, clone your fork, and create a descriptive branch.
4. Make a focused change, preserve the independent status of the site, and add or update relevant tests.
5. Open a pull request explaining the problem, the solution, and the checks you actually ran. Link the issue when applicable.

## Local development and checks

The Hub is a static JavaScript application with a Supabase backend. Use a current Node.js LTS release, npm, and Python 3. No production credentials are necessary for the existing mocked tests.

```sh
npm test
npm run performance
npm install --no-save --package-lock=false @playwright/test@1.56.1
npx playwright install chromium
npm run test:browser
```

On Linux CI, use `npx playwright install --with-deps chromium` if browser system dependencies are missing. The browser test runner starts a local HTTP server automatically. For interactive local development, start the isolated preview instead of serving the production configuration:

```sh
npm run preview:mock -- --role guest
# Alternatively: --role member, --role admin, or --port 4175
```

Open http://127.0.0.1:4174/ (or the chosen port) and look for the yellow **LOCAL MOCK PREVIEW** banner. The server binds to loopback and replaces the backend client/configuration with local synthetic data. External connections and service workers are disabled. Changes are not persisted, and production signup, real permissions, CAPTCHA and offline behavior are outside this preview. Stop with Ctrl+C. Do not submit real user data or use the production backend for development. Prefer mocked services or a disposable Supabase project; follow [V1-LAUNCH.md](V1-LAUNCH.md) before any live deployment.

## Quality and review

- Keep changes narrow and understandable. Use meaningful commit messages.
- Check desktop and mobile layouts, keyboard interaction, and language fallback where relevant.
- Never expose tokens, service-role keys, personal data, private user records or production logs. Report vulnerabilities privately using [SECURITY.md](SECURITY.md).
- Describe all limitations honestly; passing mocked tests is not proof of live deployment security.
- Respect third-party licenses and trademarks. Only submit material you have the right to contribute. Original contributions are offered under the repository's MIT software license unless maintainers agree otherwise before merging.
- Reviewers may request revisions. No contribution guarantees acceptance, employment, ambassador selection or subscription benefits.
- Avoid duplicate, cosmetic-only, automated bulk or artificially inflated contributions. Genuine improvements and constructive review matter more than counts.

## Areas that need help

Accessible navigation, test coverage, language support (including Hindi and Kannada), offline behavior, and local-development documentation are useful starting points. Open a discussion via a relevant issue before undertaking larger changes.
