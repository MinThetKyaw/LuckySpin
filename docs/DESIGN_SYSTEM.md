# LuckySpin design system

The approved interface puts setup in a left panel and the number reveal above recent winners on the right. On phones the reveal appears first, followed by setup and history. The draw action and number are the visual focus. Existing draw features remain available without invented prize or analytics controls.

Light mode uses an off-white page, white panels, charcoal text, a pale lavender reveal stage, and a violet action (`#5f31df`). Dark mode uses a near-black page (`#11121b`), slate panels, pale text, and a deeper violet stage. The header contains a theme toggle beside the EN/MY language control. The theme is stored separately in `localStorage` and applied before React starts to avoid a flash of the wrong mode.

Geist is self-hosted for Latin text; system Myanmar fonts provide Unicode shaping. The display number uses tabular numerals. Controls have visible focus outlines and touch-friendly sizes. Reduced-motion preferences suppress the reveal transition.

The number area shows four quiet empty slots before a draw. During drawing it shows the changing identifier; after selection it reveals the winner with a small violet underline. Long identifiers use smaller type and wrap without clipping. The slots and winner accent have matching light and dark treatments.
