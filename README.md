# InterLink Ambassador Hub — V1.0 release candidate

Independent ambassador-led education and community platform. Not operated by InterLink, not an official recruitment service or certification provider. The operator reports that branding permission has been received; the scope and evidence must be retained privately and confirmed before public release. No official status or financial rewards are implied.

Live site: https://billionaire199.github.io/interlink-ambassador-hub/

Public support: shaiksameer807388@gmail.com

## Release status

Phases 1–20 implemented. V1.0 is a release candidate; actual enrollment is controlled by Supabase launch controls and the ten-item launch checklist. Keep public registration closed until all gates are satisfied. The site retains noindex. The GitHub deployment and mocked browser tests do not prove live Auth, permissions or recovery.

The proposed retention target is 90 days for routine technical logs under operator control, pending confirmation of actual retention/deletion settings. No automatic log purge, provider retention change, or backup schedule is installed by this update.

## Existing project

Do not reinitialize or rerun historical migrations against the existing project indiscriminately. Use phase20-check.sql for the configuration snapshot and PHASE20-TEST.md for live test requirements. See V1-LAUNCH.md and BACKUP-RESTORE.md before enabling enrollment. Never commit database dumps or privileged keys.

## New deployments

Review migration files in their documented order and test in a disposable project before deploying. Configure only the public publishable key in config.js. Configure Auth redirects, email confirmation, CAPTCHA, rate limits and the Before User Created hook. Provision an administrator securely using the existing schema instructions. Check every launch gate independently.

## Local tests

Run `npm test` and `npm run performance` with Node.js LTS. To run the mocked browser tests, install the same pinned dependency as CI (`npm install --no-save --package-lock=false @playwright/test@1.56.1`), install Chromium with `npx playwright install chromium`, then run `npm run test:browser`. Python 3 is required for the local test server. Browser tests use mocked services, not the production database. Serve via HTTP rather than opening the HTML file directly.

## Contributor preview — no backend account required

Run `npm run preview:mock -- --role guest` (or `member` / `admin`) and open http://127.0.0.1:4174/. This loopback-only preview serves a synthetic version of the actual interface, replaces the Supabase client and configuration with local mocks, and blocks external resource connections. No Supabase credentials or real data are needed. Changes are not persisted; CAPTCHA, offline caching, production authentication and live authorization are not tested here. The admin preview is a mock, not a way to access live admin controls.

Run `npm test` for preview and application unit checks; use the browser tests for UI regression coverage. See [CONTRIBUTING.md](CONTRIBUTING.md) for more detail.

## Open-source contributions

Community contributions are welcome. See [contribution guidelines](CONTRIBUTING.md) and [open issues](https://github.com/billionaire199/interlink-ambassador-hub/issues) for practical tasks. All contributors are expected to follow the [code of conduct](CODE_OF_CONDUCT.md). Report vulnerabilities privately via [SECURITY.md](SECURITY.md).

## License

Original software and associated technical documentation owned by the project operator are available under the [MIT License](LICENSE). Third-party materials, InterLink branding, and image assets are excluded unless separately authorized; see [NOTICE.md](NOTICE.md). The software license does not grant any official ambassador status or access to the hosted service.
