# LuckySpin design system

The approved interface puts setup in a left panel and the number reveal above recent winners on the right. On phones the reveal appears first, followed by setup and history. The draw action and number are the visual focus. Existing draw features remain available without invented prize or analytics controls.

Light mode uses an off-white page, white panels, charcoal text, a pale lavender reveal stage, and a violet action (`#5f31df`). Dark mode uses a near-black page (`#11121b`), slate panels, pale text, and a deeper violet stage. The header contains a theme toggle beside the EN/MY language control. The theme is stored separately in `localStorage` and applied before React starts to avoid a flash of the wrong mode.

Geist is self-hosted for Latin text; system Myanmar fonts provide Unicode shaping. The display number uses tabular numerals. Controls have visible focus outlines and touch-friendly sizes. Reduced-motion preferences suppress the reveal transition.

The number area is hidden before a draw, leaving a clear status and primary action. During drawing it shows the changing identifier. A single selected winner uses the large number reveal; batch results show every selected identifier in an equally weighted grid. Long identifiers wrap without clipping in both light and dark modes.

With sound enabled, the app synthesizes a short confirmation when sound is turned on, a start cue, intermittent rolling ticks, and a winner chime. Sound is optional and generated locally with Web Audio; no audio asset or network request is needed.

The sound toggle sits beside the primary draw action and shows its current state. When drawing is unavailable, a short reason appears beneath the action, including the eligible count when a requested batch exceeds the remaining pool. Stop cancels the current draw without adding a winner; Skip animation immediately reveals the already selected result. The stage clips its decorative background without becoming an internal scroll area when controls receive focus.
