# Khang Nguyen: portfolio

A bilingual (English / Vietnamese) one-page developer portfolio.

**[fluteintherain.github.io](https://fluteintherain.github.io)** · [CV (PDF)](public/assets/Khang-Nguyen-CV.pdf) · [LinkedIn](https://linkedin.com/in/khang-nguyen-455678208)

[![Deploy to GitHub Pages](https://github.com/FluteInTheRain/FluteInTheRain.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/FluteInTheRain/FluteInTheRain.github.io/actions/workflows/deploy.yml)

> **Tóm tắt (VI):** Mã nguồn trang portfolio song ngữ của Khang Nguyen, xây bằng Astro, chạy trên GitHub Pages.

## Getting started

You need Node.js 24 (the version CI uses) and npm.

```bash
git clone https://github.com/FluteInTheRain/FluteInTheRain.github.io.git
cd FluteInTheRain.github.io
npm ci
npm run dev          # http://localhost:4321
npm run build        # production build into dist/
```

## Where things are

| Part | Where |
|---|---|
| Page and sections | `src/pages/index.astro`, `src/components/` |
| Text, English and Vietnamese | `src/data/content.json`, `src/data/content-vi.json`, interface strings in `src/data/content.ts` |
| Styles and colour tokens | `src/styles/style.css` |
| CV | `cv/` (LaTeX), `public/assets/Khang-Nguyen-CV.pdf` |

Every push to `main` builds and publishes the site with [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Working rules are in [`AGENTS.md`](AGENTS.md), decisions in [`CHANGELOG.md`](CHANGELOG.md).

## License and content

No open-source license is granted: all rights reserved. The code is public so you can read how the site is built.
