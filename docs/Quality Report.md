# Quality report

Updated November 9, 2026 (Vancouver), after the animated project-grid refresh.

## Completed checks

- npm dependencies installed from the existing lockfile; no runtime dependency added for the card refresh.
- `npm run check`: ESLint, TypeScript, four Vitest/jsdom interaction tests and the production static build passed.
- The project filter regression covers all ten entries, category counts, all five filter choices, reset, result announcements and a new case-study link. Navigation and theme regressions remain passing.
- Ten case-study routes generated statically from the shared project dataset.
- Root export: 357 local links/assets resolve across fourteen HTML files. All ten project cards are present in exported HTML without JavaScript.
- The résumé source was read from both PDF pages with PDFKit. Added entries describe only documented scope. The public PDF was not changed.

## Browser verification

Local Chrome was driven with temporary Playwright tooling installed under `/tmp/khusrow-portfolio-browser`; it was not added to the portfolio dependencies.

Verified ten rendered cards, all category filters and reset, desktop/mobile layouts at 390, 600, 768 and 1440 CSS pixels, no page-level horizontal overflow, light/dark theme switching, reduced-motion filtering and new case-study navigation. Browser verification captures screenshots under `/tmp/khusrow-portfolio-*.png`.

A pre-existing mobile hero grid expanded to its illustration's intrinsic width. Using a zero-minimum grid track fixed the observed phone overflow. The project grid switches to one column below 700px.

Review identified hover transforms that still changed positions under reduced motion. A browser regression reproduced this and was used to verify that stack tiles and pre-rotated illustrations preserve their resting positions after the correction.

## Limits and deployment

This is a local preview and static build; no public deployment or repository push was performed. Live external project website availability was not audited. Public links use addresses documented in the résumé. The current sites may have changed since the original work.

Lighthouse and a complete assistive-technology audit were not run. The older `/portfolio` base-path export was verified before this refresh; this refresh's export verification covers the root configuration.

The installed Node 25 version produced engine-range warnings during dependency installation, although all current checks passed. The original install reported seven moderate dependency advisories; a subsequent detailed audit could not reach the npm registry. Dependency remediation was outside this card-design change.

## Project additions · December 17, 2026

- Added CoastGrove and PeakMode Tech, bringing the project count to twelve, with two original illustrations and static case-study routes.
- `npm run check` passed: lint, TypeScript, all four interaction tests and production build.
- `python3 scripts/verify-export.py` passed 411 local links/assets across sixteen HTML files.
- Local Chrome checked twelve cards, the six-entry CMS filter, both new case-study pages and their external links at 1440, 768 and 390 CSS pixels. No page errors or horizontal overflow occurred. Desktop and phone screenshots of the added cards were inspected.
- Animation reference research was observed in Chrome and checked against the reference site's public JavaScript and CSS. No particle engine was added to the portfolio in this change.

## Particle animation system · December 17, 2026

Added an original WebGL2 particle introduction, scroll-driven name/interface/service/data scenes, cursor displacement, global persistent motion controls, word reveals and dotted case-study navigation. No runtime packages were added.

Chrome verified changing canvas output, all scroll chapters, paused output and preference persistence, live device reduced-motion changes, no-WebGL fallback and JavaScript-disabled content. Checked widths of 390, 768, 1024 and 1440 CSS pixels without horizontal overflow, plus existing project filtering. Browser checks also verified case-study arrival, next-project transitions and normal navigation with motion disabled. No page errors occurred in these checks. Desktop and phone screenshots were visually reviewed.

The full npm check passes five interaction tests alongside lint, type checking and the static build. The root export link audit remains passing. Physical-device GPU performance, a full screen-reader audit and Lighthouse were not measured.

## Résumé and certification refresh · December 17, 2026

- Read both pages of the newly supplied `Khusrow Imamyar Resume..pdf`; replaced the public PDF without editing its bytes. Source, public asset and exported asset SHA-256: `20534496cee552d3d9b2d53657f5806b9939d72a6acda204f39b65b8c8bb7c48`.
- Updated current skills, five experience entries, selected project contributions and about copy from the new résumé. Added public-profile issue dates and IDs for the existing four certifications; no new course was invented.
- `npm run check` passed lint, TypeScript, all five interaction tests and production build. Export verification passed all 411 local references across sixteen HTML files.
- Chrome checked the five experience roles, four credential metadata entries, updated YardBell case-study copy and exact downloaded PDF bytes at 1440 and 390 CSS pixels. No page errors or horizontal overflow occurred. Desktop certification layout was visually reviewed.
- An extracted backup under `release/` was being included in local lint/type checks. Those checks now exclude the ignored release directory, keeping validation on the active project rather than historical source copies.
- Direct LinkedIn browsing reached its sign-in wall. Certification metadata came from the publicly indexed profile; the availability of newer private or not-yet-indexed courses could not be verified.

## Section-to-section particle correction · December 17, 2026

The pinned introduction was replaced after inspecting the reference's live scroll behavior and scene-selection source. One fixed canvas now follows measured section stages and starts timed flights; GPU transform feedback preserves the current pose when interrupted. Fast scrolling uses a temporary side cloud. Desktop projects have separate alternating rows so each scene can be selected independently.

- `npm run check` passed lint, TypeScript, all five interaction tests and the production static export. The export audit passed 411 local references across sixteen HTML files.
- Chrome instrumentation confirmed the flight progressed from approximately 0.20 to 1.00 while scroll position remained fixed at 935 pixels. The same canvas element persisted through section changes and reverse scrolling.
- Instrumented checks exercised eleven GPU captures without WebGL errors. Fast jumps entered ambient mode and settled on the final project scene. Twelve-project reset and six-project CMS filtering passed.
- Motion-off fallback visibility, preference persistence, live theme changes, initial device reduced motion, absent WebGL and disabled JavaScript were verified. Responsive checks covered widths 390, 768, 1024 and 1440 with no horizontal overflow. Desktop project and mobile screenshots were reviewed.
- No page errors occurred. Physical-device frame rates, Lighthouse and a complete assistive-technology audit remain unmeasured.
