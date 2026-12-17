# LuckySpin

LuckySpin is a static, private lucky-draw app for live events. It accepts participant identifiers, draws one or more winners with browser Web Crypto, presents the reveal on a responsive stage, and keeps results in this browser.

## Features

- Manual entry with comma or whitespace separators; exact identifiers and leading zeros are preserved. Duplicate entries count once.
- Range generation with optional zero padding (maximum 10,000 entries).
- Uniform random selection using `crypto.getRandomValues` and rejection sampling. Batches contain distinct winners. Winners are removed from later draws by default.
- Timed reveal, Stop and Skip controls, reduced motion support, optional sound, and fullscreen stage.
- Winner history, copy, TXT and CSV downloads, English and Myanmar interface, and local settings persistence.

## Requirements and commands

Node.js 20.19+ or 22.12+ and npm. Install with `npm install` (or `npm ci` for locked dependencies).

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local development |
| `npm run lint` | Source linting |
| `npm run typecheck` | TypeScript validation |
| `npm run test` | Unit tests |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Preview production build |

The app uses React, TypeScript, Vite, Tailwind CSS, official shadcn/ui components, Lucide, and native browser APIs. Source lives in `src/`; the draw engine and exports are in `src/lib/`. No backend, login, or runtime service is required.

## Deployment

Publish `dist/` as a static site. Netlify and Vercel settings are included; Cloudflare Pages uses build command `npm run build` and output `dist`. See [deployment guide](docs/DEPLOYMENT.md).

## Storage, privacy, and limitations

Participants, settings, and winner history are saved under the versioned `luckyspin:v1` localStorage key. Data stays on the current browser, is not synced, and may be removed by browser cleanup. Browser storage quota errors are reported. No data is transmitted by the app.

Web Crypto requires a secure context in some browsers; deploy over HTTPS. If it is unavailable, drawing is disabled. A local browser user can modify code or stored results, so draws are not tamper-proof or externally auditable. CSV consumers may interpret leading-zero identifiers as numbers; import the Winner column as text. The interface uses the system's Myanmar font for proper shaping.
