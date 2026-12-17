# Product specification

LuckySpin runs entirely in the browser. Users paste numbers separated by commas or whitespace, or generate a non-negative integer range with optional zero padding. Empty tokens are ignored. Identical identifiers count once; original text and leading zeros are preserved. Up to 10,000 unique identifiers and 100 distinct winners per draw are supported.

The draw button requires Web Crypto, a nonempty eligible pool, and a count within the eligible pool. Selection is uniform and independent of animation. Stop and Skip reveal the already-selected winners. A batch never repeats an identifier. By default past winners remain in history and are excluded from future draws; turning removal off permits repeats across draw actions. Clearing history restores eligibility. Editing the participant list does not erase history, so previously winning identifiers remain excluded when removal is on.

The stage has idle, drawing, and completed views. Reduced motion or disabled animation reveals immediately. Sound defaults off. Fullscreen API is used where available, with a stage-only fallback. History shows draw order, timestamp, batch, and number. Results may be copied or exported in TXT or UTF-8 CSV. CSV formula-like values are prefixed for spreadsheet safety. Import identifier columns as text to retain leading zeros.

The UI switches instantly between English and Myanmar. Data and settings are stored locally under `luckyspin:v1`; malformed saved values fall back to defaults. A draw in progress is never persisted, avoiding partial recovery. Destructive clear and reset actions require confirmation. Crypto, clipboard, storage, and fullscreen failures produce user feedback. Browser-local draws cannot be externally audited against tampering.
