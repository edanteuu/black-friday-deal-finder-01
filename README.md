# black-friday-deal-finder-01

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/edanteuu/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/edanteuu/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealVerdict — Black Friday deals, checked today. A working deal finder that runs entirely from static files, with no network requests: 51 real Black Friday and Cyber Monday deals across 20 categories and 14 stores, each with its store, store link, sale price, usual price, discount and the time its price was checked on 27 November 2026, plus a verdict on every deal — NEW LOW, STRONG DEAL or FAIR DEAL — with the evidence behind it. Search, category, store and discount filters and four sorts all work; there is a deal detail page, a new-all-time-lows page, and a page explaining how every price was checked and listing every source read.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no dependencies.

## Hand it in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=edanteuu&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
