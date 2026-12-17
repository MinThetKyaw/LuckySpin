# LuckySpin agent instructions

- Keep this a single frontend-only React + TypeScript + Vite static app. Do not add a backend, database, serverless function, account system, analytics, or runtime API without owner approval.
- Use npm and maintain `package-lock.json`. Use Tailwind and official shadcn/ui CLI components; add only components the app uses.
- Keep drawing logic in `src/lib/draw.ts`, independent of animation. Use Web Crypto with unbiased rejection sampling; never use `Math.random()` for winners. Batch winners must be distinct.
- Treat identifiers as strings and preserve leading zeros. Keep participant and history state consistent after edits, range replacement, reset, and restore.
- Translate all visible UI, feedback, dialogs, and accessibility labels in `src/i18n.ts`. Keep English and Myanmar views separate.
- Respect reduced motion, focus visibility, touch targets, and mobile layout. Avoid large assets and unnecessary dependencies.
- Treat input as untrusted text. React escapes UI output. Guard CSV formula injection and quote CSV fields. Never embed secrets.
- Verify `npm run lint`, `npm run typecheck`, `npm run test`, and `npm run build` after material changes. Update documentation and `PROJECT_STATUS.md` to match actual behavior and test results.
