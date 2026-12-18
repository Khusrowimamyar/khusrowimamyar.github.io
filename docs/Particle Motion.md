# Portfolio particle motion

Implemented December 17, 2026, following the user's request for an animation system inspired by Alex Jardine's portfolio. This is original implementation code; the reference's renderer and shaders were not copied.

## What changed

- A sticky introduction transforms the name Khusrow Imamyar into a frontend window, connected service nodes and a database as the reader scrolls.
- A custom WebGL2 point renderer uses 48,000 particles on wide screens and 16,000 when initialized on narrow screens. Device pixel ratio is capped at 1.75.
- Name positions are sampled from locally rendered system-font text. Other shapes are generated from original line, sphere and cylinder geometry. A vertex shader interpolates corresponding points with curved travel, subtle movement and local cursor displacement; a fragment shader draws soft point sprites.
- A global Motion switch controls the renderer, scroll pin, word reveals, card layout animation and project-page dotted transitions. It remembers the user's choice in localStorage and follows live prefers-reduced-motion changes.
- Section headings receive staggered word wipes; case-study links receive an original dotted circular cover and a fade on arrival. Next Link's onNavigate preserves ordinary modified-click, external-link and download behavior. Same-page anchors bypass the cover.

## Files

- `src/components/particles/scenes.ts`: deterministic scene geometry and text sampling.
- `src/components/particles/renderer.ts`: WebGL2 resources, shaders, frame loop, visibility and teardown.
- `src/components/particle-hero.tsx`: introduction content, scroll chapters, progressive setup and input handling.
- `src/components/motion-settings.tsx`: site-wide motion policy and accessible switch.
- `src/components/animated-text.tsx`: heading word reveals using the existing Motion package.
- `src/components/page-transitions.tsx`: bounded case-study transitions and navigation fallback.

## Readability and performance

The name, introduction, links and all twelve projects remain in HTML. A missing or lost WebGL context shows the ordinary heading and collapses the extended scroll area. With JavaScript disabled, content and links remain available. Reduced motion shows a static name, removes the long pin and disables the motion switch while the device preference applies. The renderer stops its animation frame loop offscreen or in hidden tabs, and disposes buffers, shaders and program on teardown. Touch devices do not receive cursor displacement.

The effect is scoped to the introduction so particles do not obscure project descriptions. Dotted navigation transitions have a timeout that clears the cover if a destination is slow to load. There is no added runtime dependency or copied client imagery.

## Verification

- Unit regression verifies pause, localStorage persistence, live device preference changes and switch state.
- Chrome verified real changing canvas output, all four scroll chapters, identical output while paused, persistence after reload, and no page errors.
- Chrome checked 390, 768, 1024 and 1440 CSS-pixel widths without horizontal overflow; desktop/mobile screenshots were inspected.
- Browser tests covered no-WebGL fallback, JavaScript-disabled content, project filtering and project navigation, dotted transitions, motion-disabled navigation and return anchors.
- The full npm check and static export checks are recorded in `docs/Quality Report.md`.

No claim is made that this duplicates every effect or matches the reference pixel for pixel. It adapts its particle-morphing, pointer and layered motion concepts to this portfolio's content and palette.
