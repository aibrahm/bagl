# bagl interface

Use `site/src/styles.css` as the implementation reference. Keep the original Bagl artwork, Nunito Sans, warm paper and dark code editor. Use the example picker when tabs no longer fit. Test Run, Copy link and a long compiler error.

## Tokens and layout

- Reuse the project colour variables, brand fonts and focus treatment. Body text 16px or larger, secondary labels 14px, dense axis labels 12px minimum. Prefer tabular numerals for measured values. Keep meaningful text at 4.5 to 1 contrast.
- Use a 4px unit. Allow 4–8px between a label and its value, 12–16px between siblings and 24–48px between groups. Give independent touch actions a 44px target. Keep controls aligned across states.
- Use 16px phone gutters where possible. Collapse supporting panes before controls collide. Maintain existing project breakpoints. Verify the smallest supported width with longer labels.
- Prefer whitespace to dividers. Use 4px corners on compact controls, existing larger radii only for floating surfaces. Keep shadows for overlays. Avoid decorative cards, eyebrow labels and consecutive separators.
- Keep feedback within 120–180ms and respect reduced motion. Preserve visible focus and reserve space for state changes.

## Local verification

Build or start with `cd site && npm run build && npm run verify`. Review these paths under the local base URL.

/bagl/ /bagl/playground/ /bagl/start/
