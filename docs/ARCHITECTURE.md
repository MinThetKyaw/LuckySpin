# Architecture

Vite builds one React single-page app with no router or backend. `src/LuckySpin.tsx` owns the small application state and explicit idle/drawing/completed presentation states. `src/lib/draw.ts` parses and generates participants, then samples uniformly using browser Web Crypto and rejection sampling. A partial Fisher–Yates draw creates distinct batch winners. Animation cycles display candidates only after the real winners have been selected. Stop and Skip commit the same pending selection.

`src/lib/storage.ts` validates the versioned `luckyspin:v1` localStorage record and debounces writes. Stored data includes language, participants, settings, and winners, but not an active animation. `src/lib/results.ts` handles native Blob downloads and CSV escaping. `src/i18n.ts` contains both complete interface dictionaries. `src/components/ui/` contains official shadcn-generated components. Styling is Tailwind plus `src/app.css` design tokens and stage rules.

Data flows from input to parsed unique list, through history-based eligibility, into the independent draw engine, then into the animated presentation and persisted winner history. No information is sent to a remote service.
