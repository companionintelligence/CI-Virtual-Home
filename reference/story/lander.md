# Homes gallery

The public landing page is a continuous grid of every home. This contract replaces the former marketing lander and its hero, argument, product band, chooser, featured cards and expandable collection.

The gallery starts directly below a compact brand bar. It uses three columns on desktop, two on tablet, one on phones and four on wide displays. Every tile keeps its home name and fictional family visible. Hover and keyboard focus reveal the family's authored tagline, home facts and an invitation to explore. Clicking or tapping opens a native, labelled detail dialog; “Step inside” goes directly to that family's 3D tour.

The detail dialog has a 44px close button, Escape support, native focus containment and focus return. On phones it is a scrollable sheet. Closing it preserves the gallery's position. The family story and home page remain reachable from the sheet. Product links, source disclosures and privacy/terms live in its “About these experiences” disclosure.

The portal build writes every tile and fallback link into HTML. With JavaScript disabled or blocked, selecting a home opens its family page. The 3D engine is loaded only on entering the player. The first row's thumbnails load immediately; later thumbnails load lazily. Reduced motion disables transitions. Campaign tags are preserved on fallback links and the dynamically assigned tour link.

Implementation: `index.html`, `portal/homes.css`, `portal/gallery.js`, and `scripts/portal-gallery.mts`. The existing `portal/gallery.css` still styles family/home pages. The old lander plan and pure helpers remain available for content tooling, but no longer determine this page's layout or hide any homes.

Verification: `pnpm run build`, `pnpm run portal:build -- --strict-families`, `pnpm run portal:test -- --only gallery,pages,previews,campaign`, `pnpm run portal:test -- --only hooks --hook lander,mobile-site`, `pnpm run story:copy -- --quiet`, and `pnpm run typecheck`. Browser coverage includes pointer, touch, keyboard, small-screen reflow, blocked scripts, no JavaScript, reduced motion and campaign forwarding.
