# Alex Jardine animation research

Inspected December 17, 2026. Source: https://alexjardinedigital.com/

## Main effect

The dominant technique is **GPU-driven particle morphing with WebGL2**. It is a custom point-cloud renderer, rather than a stock CSS animation preset. The publicly served engine defines tiers of 80,000 particles for wide screens and 36,000 for narrow screens. In Chrome the page finished booting with an active particle field and a separate transition canvas.

The engine renders particles with custom vertex and fragment shaders. Authored scenes include the name, knot, gears, wave, plug, and project-specific objects. Between sections, particles take curved individual paths into the next scene. The field positions scenes around the layout and avoids text blocks. Pointer motion produces a soft local displacement (a cursor lens), with an additional click pulse. Camera tilt and spring-like scene positioning add depth.

## Supporting animation

- **Dither / halftone page transitions:** an ordered Bayer-pattern wave spreads from the clicked link, covers the departing page and resolves into the destination scene. The code coordinates real document navigation rather than simply changing a React component.
- **Text print reveals:** words are wrapped into spans and revealed using a layered CSS mask containing a dot pattern. The current CSS defines 0.5-second reveals with 30 ms word staggering.
- **Scroll reveals:** IntersectionObserver activates heading/image reveals. The current CSS uses small vertical offsets with opacity transitions.
- **Reading emphasis:** selected words respond to the reading position as the page scrolls.
- **Atmosphere and cursor:** a separately implemented ambient layer, subtle colour glows, and an eased cursor ring.
- **Motion policy:** both a visible Motion switch and prefers-reduced-motion control the enhancement. The page has readable fallbacks for missing GPU support.

The inspected interaction code explicitly states that magnetic buttons, scrambling navigation labels and tilting project screenshots were removed. Do not identify those as current effects.

## Source evidence

- https://alexjardinedigital.com/assets/engine.e59cd79e04.js — raw WebGL2 context, shaders, point-cloud scenes, particle tiers, cursor lens, animation loop.
- https://alexjardinedigital.com/assets/transitions.15999d4188.js — dither wave and document transition choreography.
- https://alexjardinedigital.com/assets/site.a586929824.js — scene selection, split text, reveal observers, cursor ring and reading emphasis.
- https://alexjardinedigital.com/assets/site.c90da116d6.css — mask-based print animation and transition timings.
- https://alexjardinedigital.com/assets/bootstrap.4218fde990.js — progressive boot, motion policy and no-WebGL fallback.

These are the content-hashed asset URLs served at inspection time; their names may change with deployment. No third-party GSAP, Three.js or Lenis dependency was identified in the inspected animation modules. The observed renderer calls WebGL2 directly.

## Observed scroll behavior and correction

A second Chrome inspection followed the live canvas through several scroll positions. Its rectangle remained fixed to the viewport. At scroll position 650, the reference's name-to-knot transition was partway through after 180 ms and completed after waiting two seconds without further scrolling. Later sections selected different objects on the same field.

The scene selection code measures visible section stages, keeps the dominant stage with hysteresis, and starts a timed flight. This is not a pinned introduction whose morph progress is scrubbed directly by scroll distance. The engine captures in-flight geometry with GPU transform feedback when a transition is interrupted. Fast flings scatter into ambient side particles and settle on the final stage when scrolling slows or stops.

## Application to this portfolio

The initial pinned introduction was a mismatch for this behavior. It has been replaced by one fixed viewport field, measured section stages, timed flights, GPU pose capture on interruption, fast-scroll ambience and separate project reading positions. Original shapes reflect this portfolio's projects. All content retains HTML fallbacks and a global motion control. See `docs/Particle Motion.md` for implementation details. Reference code was inspected for research and was not copied.

## New project sources

- https://coastgrove.ca/ — local lawn and seasonal cleanup services, geographic coverage, structured quote form; source loads WordPress and Elementor.
- https://peakmodetech.com/ — technology service catalogue, selected work, insights and contact paths; source loads WordPress/Aurem, GSAP 3.12.5, ScrollTrigger and Lenis 1.1.13.

The user supplied both as portfolio projects. Public source confirms site features and runtime technologies, not detailed personal ownership or measurable results. Entries use a broad website-development contribution without claiming all services or client projects shown on those sites.
