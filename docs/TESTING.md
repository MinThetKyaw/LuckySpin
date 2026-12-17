# Testing

Run `npm run lint`, `npm run typecheck`, `npm run test`, and `npm run build`. Unit tests in `src/lib/draw.test.ts` cover parsing, zero padding, invalid ranges, deterministic rejection sampling, distinct batches, and CSV safety.

Manual browser checks: enter numbers, generate a range, confirm replacement, draw a batch, stop a timed draw, skip animation, toggle winner removal, switch language, copy and download results, clear history, reset all, reload to confirm storage, and enter fullscreen. Check narrow phone, tablet, and desktop widths for overflow. Use keyboard navigation and reduced-motion emulation; verify dialog focus and screen-reader announcements. Preview the production build with `npm run preview` rather than relying only on the development server.
