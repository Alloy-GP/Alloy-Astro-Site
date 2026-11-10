# scripts/dev — developer tooling

Recovered on 2026-11-10 from the Conductor workspaces' gitignored `.context/` scratch directories (the newest version of each script) so Claude Code cloud sessions, which only see GitHub, have them. Run everything from the repo root. Headless-Chrome scripts expect `google-chrome` on `PATH` (and the dev server on :4321 when you point them at `http://127.0.0.1:4321`). Nothing here reads a hardcoded secret: credentials come from the environment or the gitignored `.secrets/` folder, as noted per script.

| Script | What it does | Usage |
|---|---|---|
| `shot.mjs` | Screenshot a URL via CDP (viewport or full page) | `node scripts/dev/shot.mjs <url> <out.png> [w=1440] [h=1200] [full 0\|1]` |
| `cdp-shot.mjs` | Full-page screenshot + horizontal-overflow offenders + mobile TOC bar check | `node scripts/dev/cdp-shot.mjs <url> <out.png> [w=1440]` |
| `eval.mjs` | Evaluate a JS expression in a page and print the JSON result | `node scripts/dev/eval.mjs <url> <w> <h> "<js>"` |
| `mobile-qa.mjs` | Phone-viewport audit: overflow, <16px inputs, small tap targets; optional screenshot. `PRE_JS` env runs JS before the audit | `node scripts/dev/mobile-qa.mjs <url> [390] [844] [out.png]` |
| `console-check.mjs` | Load pages and report JS exceptions, console errors, failed requests | `node scripts/dev/console-check.mjs <base> <w> <h> <path…>` |
| `crawl.mjs` | BFS crawl of every same-host link: status, redirect hops/chains, external links | `node scripts/dev/crawl.mjs [https://alloygp.co]` |
| `launch-audit.mjs` | Pre-launch SEO sweep of staging vs live (sitemap URLs, redirects, links, images, schema, FAQ ↔ schema, duplicates) | `node scripts/dev/launch-audit.mjs [stg] [live]` |
| `seo-pass.mjs` | Tabulate on-page SEO signals for every sitemap URL as JSON | `node scripts/dev/seo-pass.mjs [base]` |
| `emdash.py` | Em-dash sweep over visible site copy (dry run; `--write` applies; review file in /tmp) | `python3 scripts/dev/emdash.py [--write]` |
| `audit-copy.py` | Word counts vs targets, banned phrases, repeated sentences per page (target table dates from the 2026-09 rewrite; edit before reuse) | `python3 scripts/dev/audit-copy.py [base]` |
| `gen-map.mjs` | Regenerate the committed hero map with the `/api/map` recipe (`src/lib/map-tiles.ts`) | `node --experimental-strip-types scripts/dev/gen-map.mjs [slug] [lat] [lng]` |
| `gen-favicons.mjs` | Favicons, apple-touch-icon, ICO and webmanifest from `public/assets/alloy-icon-1500.png` | `node scripts/dev/gen-favicons.mjs` |
| `ahrefs.mjs` | Call the Ahrefs remote MCP server directly. Needs `AHREFS_MCP_KEY` (env or `.secrets/mcp.env`) | `node scripts/dev/ahrefs.mjs list` · `… call <tool> '<json>'` |
| `bq.mjs` | BigQuery REST via the service account: list datasets/tables or run SQL. Needs `GOOGLE_APPLICATION_CREDENTIALS_B64` or a key at `GOOGLE_APPLICATION_CREDENTIALS` (default `.secrets/gcp-service-account.json`) | `node scripts/dev/bq.mjs datasets` · `… sql "<query>"` |
| `gsc.mjs` | Search Console API via the same service account: sites, searchAnalytics query, URL inspection | `node scripts/dev/gsc.mjs sites` · `… query <site> <from> <to> [page\|query\|date] [limit]` · `… inspect <site> <url…>` |
| `variant-check.mjs` | Drives `/cai-growth` and `/growth-playbook`, captures the per-variant strings and screenshots (`npm i --no-save puppeteer-core` first) | `node scripts/dev/variant-check.mjs [base]` |

Related, already in `scripts/`: `content-lint.mjs`, `form-guard-test.mjs`, `forms-e2e.mjs`, `gen-policy-outline-pdf.mjs`, `gsc-bq.mjs` (collections report from the Search Console BigQuery export), `mcp/bigquery-toolbox.sh`.
