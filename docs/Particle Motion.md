# Portfolio particle motion

Updated December 17, 2026 after a second inspection of the reference's actual scrolling behavior. The first implementation pinned a morphing introduction; that did not reproduce the section-to-section movement the user requested. The current implementation replaces it with a shared viewport field. Geometry and shaders are original code.

## Scroll behavior

- One fixed WebGL2 canvas persists while the document scrolls normally. The introduction occupies roughly one viewport; there is no extended pinned scroll timeline.
- Eighteen visual stages across the introduction, about, skills, experience, twelve projects, learning and contact specify a scene and a measured rectangle. The stage closest to the reading line wins, with visibility thresholds and hysteresis to avoid flicker.
- A change starts a 1.55-second flight with curved individual paths and staggered arrival. It completes after scrolling stops. The destination follows its section's current viewport position as the page moves.
- Transform feedback captures current particle positions before another flight starts. Reversing direction or interrupting a flight uses that captured pose instead of restarting from an old completed scene.
- A fast fling or long anchor jump first disperses the cloud to the sides. After 180 ms of scroll inactivity it forms the destination scene, skipping intermediate sections.
- Desktop project cards alternate text and visual columns in a single sequence, giving each project a separate reading position. Phones retain stacked cards. Inactive stages retain their original illustrations.

## Renderer and content

The field uses 64,000 particles on wide screens and 22,000 when initialized on narrow screens, with device pixel ratio capped at 1.6. Fifteen generated geometries include sampled name/contact lettering, a knot, interface, service nodes, cashback coin, writing tool, headphones, globe, leaf, book, gears, peaks and side ambience. Visible text rectangles deflect traveling particles; local pointer displacement applies to non-touch input. Stage colors respond to the page theme.

The global Motion switch controls the field, heading reveals, card movement and case-study transitions. It remembers the choice in localStorage and follows live device reduced-motion changes. Case-study navigation retains the existing dotted cover and arrival fade.

## Files

- `src/components/particle-field.tsx`: section selection, DOM measurements, scroll velocity, theme and input handling.
- `src/components/particle-slot.tsx`: stage metadata and readable HTML/illustration fallback.
- `src/components/particles/renderer.ts`: shaders, GPU feedback captures, timed flight, frame loop and resource cleanup.
- `src/components/particles/scenes.ts`: deterministic original geometry and text sampling.
- `src/components/particle-hero.tsx`: normal-height introduction and shared field mount.
- `src/components/motion-settings.tsx`: global motion policy and accessible switch.
- `src/components/page-transitions.tsx`: case-study navigation transitions.

## Progressive enhancement

All headings, links, project descriptions and illustrations remain in HTML. Disabled motion, reduced motion, missing WebGL or a lost context reveals those fallbacks. The canvas is decorative and ignores pointer events, so ordinary links remain interactive. The frame loop stops in hidden tabs; teardown releases buffers, shaders, program, observers and listeners. No runtime package was added.

The implementation follows the reference's section-selection and timed-flight architecture; it does not claim identical geometry, shading or every supporting effect. Physical-device GPU performance and a full screen-reader audit remain unmeasured. Research and verification are recorded in `Animation Reference.md` and `Quality Report.md`.
