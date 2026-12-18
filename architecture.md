# Architecture and design — Ibrar Khan portfolio

## Product and technical architecture

This is a static, single-page portfolio built with Vite, vanilla HTML/CSS/JavaScript, Three.js 0.187 and GSAP 3.15. Ibrar’s hero leads with Prompt Developer, followed by Network & Desktop Support Engineer and his current ALEC role. The accessible, profile-first résumé includes five career roles and achievements, technical skills, additional profile details, education/training, CV download, guided FAQ and contact links. There is no server or database.

The hero retains one persistent Three.js network/data-center scene and custom rack geometry as contextual visual imagery. Scroll-driven highlights describe career evidence, skills, current work, achievements, training and professional strengths; the scene copy does not narrate rack-installation stages. The scene is not rebuilt between highlights. `ScrollTrigger` progress is eased through a `gsap.quickTo` driver (power3.out, 0.42s) before it controls the scene. Quintic smootherstep interpolation softens value transitions for camera, equipment visibility, panel opacity and other scene states. Reduced-motion mode bypasses animated scrubbing and renders an accessible static state. The visible page panels, progress label and captions are semantic DOM rather than canvas-only text.

The assistant is a local guided FAQ backed only by verified résumé/site facts. It can address career history, skills, achievements, education/training, languages, personal details, strengths/interests, CV and contact; it does not claim to be generative or live AI. Phone and email are `tel:`/`mailto:` links; the supplied résumé PDF is a normal download. The supplied portrait is used as-is.

## Project structure

- `index.html` — metadata, navigation, profile and 3D-story overlays, complete résumé sections, assistant dialog and contact/footer.
- `src/main.js` — Three.js scene and geometry, continuous scroll state, eased progress, career highlight copy, accessibility and guided FAQ behavior.
- `src/motion.js` — bounded scroll values and quintic smootherstep interpolation shared by scene state.
- `tests/motion.test.js` — Node tests for easing bounds, endpoints, gentle transitions and monotonicity.
- `src/style.css` — dark technical visual system, responsive profile and résumé layouts, overlays and mobile rules.
- `public/assets/ibrar-khan.jpg` — user-supplied portrait.
- `public/assets/Ibrar-Khan-Resume.pdf` — user-supplied CV download.
- `requirements.md` — current user-facing product requirements and acceptance criteria.
- `public/manus-routes.json` — static route manifest.

## Design direction

**Design movement:** cinematic infrastructure imagery paired with an editorial professional profile and refined network-operations interface.

**Core principles:** the real person and full résumé lead; 3D supports context instead of competing with content; technical claims stay specific and evidence-based; reading and navigation remain clear at every screen size.

**Color philosophy:** deep ink and navy suggest a quiet data-center environment; cyan/blue light identifies active links and key facts; warm white is reserved for people and essential text; green/amber details remain restrained.

**Layout paradigm:** the opening hero layers a foreground profile over a single contextual network scene. Ordinary page sections then present career chronology, achievements, grouped skills, other profile details, education/training and contact in a clear long-form flow.

**Signature elements:** compact telemetry-style labels; fine cyan port/link accents; numbered career and skills markers.

**Interaction philosophy:** scrolling moves through career/profile highlights and continuously eases the scene; accessible links and buttons provide direct access to the complete résumé, CV and contact. The FAQ uses suggested questions and grounded responses.

**Animation:** one persistent Three.js scene follows eased scroll progress rather than jumping between rebuilt stages. GSAP `quickTo` eases the progress driver and smootherstep eases state interpolation; the camera advances gently, panels transition briefly, and the network's connected elements remain visual context. Reduced-motion mode keeps a static scene and readable copy. Pause rendering when the document is hidden.

**Typography system:** a confident geometric sans for names/headlines, a neutral sans for paragraphs and compact monospace for telemetry, dates and skill labels. Local fallbacks keep core content available if remote fonts fail.

**Brand essence:** a hands-on network and desktop support engineer who moves from diagnosis to documented resolution; precise, calm and capable.

**Brand voice:** direct, technical and personal, with evidence instead of inflated claims. Example lines: “From remote diagnosis to the on-site fix.” “Broad skills. Practical support.”

**Wordmark & logo:** a compact “IK” monogram built from two router-like strokes and one cyan link segment; the wordmark reads “IBRAR KHAN” with a small “NETWORK & DESKTOP SUPPORT” label.

**Signature brand color:** signal cyan, `#24D8E8`, used sparingly for active links and key highlights.

## Motion and accessibility rules

- Treat the WebGL canvas as contextual imagery; meaningful résumé copy and controls remain in DOM.
- Keep the profile as the opening content and ensure its role, employer, metrics and CV action stay readable over the scene.
- Respect `prefers-reduced-motion`; provide the direct “View full experience” anchor to the career section.
- On mobile, simplify composition and spacing without dropping résumé information. If WebGL fails, show fallback context while preserving all content.
- Maintain text contrast, keyboard focus and semantic navigation; do not rely on color alone for status.
- Keep deterministic `?p=0..1` and `?reducedMotion=1` hooks for scene-state checks.


## Freelance-services page extension

- `freelance.html` is a separate static entry point in the same Vite site. `vite.config.js` uses both `index.html` and `freelance.html` as production HTML inputs; no application server or database is added. The `/freelance.html` route is registered in `public/manus-routes.json`.
- `src/freelance.css` owns an independent cream/white, deep-green and lime editorial design system so the business-services offer feels distinct without changing the portfolio's navy/cyan visual identity. The services page uses responsive sections for its offer, package comparison, shared inclusions, add-ons, process, enquiry form and terms.
- `src/freelance.js` imports only the services stylesheet and binds package-selection links to the form's package field. Form submission remains a normal HTML POST to the user-provided Formspree endpoint; no credentials or backend service are introduced. The form must not be submitted during verification.
- The portfolio header adds a direct `/freelance.html` CTA alongside the unchanged assistant trigger. Mobile header styles keep both controls available. Services contact details use exactly the supplied `52 592 0598` and `kumarnavanit890@gmail.com`; the phone link carries only the supplied digits because no international prefix was confirmed.
- `public/assets/freelance-workspace.jpg` is used only for the services hero image. The existing portrait, résumé, portfolio sections and scroll-animation implementation remain unchanged.


## Three-dimensional freelance-services presentation

The freelance landing page uses a procedural Three.js canvas in its hero to render a small-business website scene: an open laptop with a layered sample page and keyboard on a plinth, plus floating service tiles and orbiting accents. The existing workspace photo remains the fallback. The canvas is decorative; offers, package details, navigation, prices and form fields remain accessible semantic HTML.

The services stylesheet extends the visual system with restrained 3D depth through package, inclusion and process-card tilt, dimensional sections and a layered form surface. The hero scene uses bounded pointer/scroll response and animates only while visible and while the tab is active. It respects reduced-motion preferences and touch input, and stops when offscreen. `src/freelance.js` preserves package preselection and native HTML POST to `https://formspree.io/f/xzegarag`; no test enquiry or new backend is used. The owner will host the site, so this update is not published.
