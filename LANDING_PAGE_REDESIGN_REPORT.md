# Rec'd Club — Landing Page Redesign Report

**Branch:** `landing-redesign`  
**Route:** `/` (`src/app/page.tsx` → `src/components/landing/LandingPage.tsx`)  
**Date:** December 2026

---

## 1. Summary of Redesign

Redesigned the public landing page for **Rec'd Club** (`https://recdclub.in/`) from a cluttered, effect-heavy showcase into a restrained, art-directed, 10-section cinematic product narrative. The page now communicates all three core product pillars — **Social Recommendations (Picks & Verdicts)**, **Personal Movie Logging (Verdict Journal & 9:16 Shareable Story Cards)**, and **Rec'd Club Companion (Chrome Extension)** — using real product interfaces, verified assets, purposeful scroll-driven choreography, and intentional mobile layouts.

---

## 2. Original Problems Identified

During the audit of the previous `src/app/page.tsx`, the following issues were identified and resolved:

1. **Distracting Decorative Motion**: A global floating `GlobalRedStamp` pill followed scroll across the entire viewport, 15 `Math.random()` red glowing particles drifted continuously (creating hydration/perf overhead), 3 giant orbiting blurred blobs ran infinitely, and step-card icons spun/bounced indefinitely.
2. **Fake Placeholder UI**: The previous "Recommendations with receipts" panel used blank skeleton bars (`bg-white/5`) with a 25-piece confetti burst instead of real recommendation/verdict UI.
3. **Missing Core Product Pillars**: Neither the **Verdict Journal** (personal logging + Instagram Story cards) nor the **Rec'd Club Companion Chrome Extension** appeared on the landing page.
4. **Missing Asset Reference**: The previous page referenced `/noise.png`, which did not exist in `public/`.
5. **Repetitive Layout & Heavy Glow**: Multiple sections repeated identical centered layouts with heavy neon red glows and lacked `prefers-reduced-motion` fallbacks.
6. **SEO Architecture**: `src/app/page.tsx` was a `'use client'` file and could not export route-specific `Metadata`.

---

## 3. Updated Content Structure (10-Section Narrative)

1. **Hero (`HeroSection`)** — Centered editorial reveal + real `/app_mockup.png` homepage in a crisp browser frame with subtle scroll parallax.
2. **The Problem (`ProblemSection`)** — Asymmetric 2-column chat-to-Pick-card transformation illustrating how recommendations get buried in group chats and rescued by Rec'd Club.
3. **How It Works (`PickVerdictSection`, `#how-it-works`)** — Simplified 3-step horizontal progression synced to a scroll-driven + interactive two-panel real product demonstration (Send Pick → Received Verdict).
4. **Personal Recommendation (`PersonalRecommendationSection`)** — Quiet, emotional dual-card exchange (*Past Lives* from Maya → `4.5` verdict & `Good Call` stamp) with restrained film artwork atmosphere.
5. **Verdict Journal (`JournalShowcaseSection`, `#journal`)** — Left editorial copy + right 5-stage **Verdict Card Build** (`Watched → Rate → Stamp → Write → Share`) transforming a compact logging card into the authentic **9:16 Rec'd Club Instagram Story Card**.
6. **Taste Match (`TasteMatchSection`)** — Central *Tamasha* poster flanked by Maya (`92% Estimated Taste Match`) and Josh (`48% Estimated Taste Match`), clearly labeled as an illustrative demonstration.
7. **Taste Score (`TasteScoreSection`, `#taste-score`)** — Compact received-verdict card (*The Perks of Being a Wallflower*) connected to the animated circular Taste Score ring (`86 · Great Taste`), explicitly distinguished from personal Journal logs.
8. **Crews (`CrewsSection`, `#crews`)** — Two expressive demo crew cards (`Film Chaos Club` and `Slow Burn Club`), featuring a live multi-verdict breakdown on *Everything Everywhere All at Once* (`One pick. Different opinions.`).
9. **Chrome Extension (`ChromeExtensionSection`, `#extension`)** — Realistic Chrome browser demonstration showing a movie detail page, cursor movement to the toolbar icon, and the faithful dark **Rec'd Club Companion** popup (`Detected → Log/Recommend → 4.5★ & Stamp → Saved`). Adapts truthfully on mobile (`Available for Chrome on desktop.`).
10. **Final CTA (`FinalCTASection`)** — Minimal near-black canvas with restrained radial red glow behind the Rec'd Club square mark, headline `"Good taste is meant to be shared."`, and primary `Get Started` button, followed by the preserved `Footer`.

---

## 4. Key Copy Changes

- **Hero**: Kept `"Every movie rec gets a verdict."` and updated supporting copy to `"A home for what you watch and what you recommend. Log movies and shows, send picks to your crew, and find out whose taste actually lands."`
- **Problem**: Updated to `"Bro, you HAVE to watch this."` / `"And then nobody ever talks about it again."`
- **How It Works**: Simplified from 4 steps to 3 (`01 Make your case.`, `02 They watch. You wait.`, `03 The verdict is in.`).
- **Verdict Journal (New)**: `"Not every verdict needs a crew."` / `"Watched something? Log it."`
- **Taste Match**: `"A great movie can still be the wrong rec."` with `"Estimated Taste Match"` and `"Illustrative demonstration"` labels.
- **Taste Score**: `"Taste Score is built, not claimed."` / `"Now your recommendations have receipts."`
- **Crews**: `"Your movie group, but with receipts."` with updated demo crew descriptions.
- **Chrome Extension (New)**: `"Found a movie? Don't search twice."` / `"The page you're on. The movie you love. One click away."`
- **Final CTA**: `"Good taste is meant to be shared."`

---

## 5. Components Created / Modified

### Modified
- `src/app/page.tsx` — Converted to Server Component exporting SEO `metadata` (title, description, canonical, OpenGraph, Twitter) and rendering `<LandingPage />`.
- `src/app/globals.css` — Added inline SVG `.landing-grain` utility, `.tabular-nums`, and `@media (prefers-reduced-motion: reduce)` overrides.

### Created / Replaced (`src/components/landing/`)
- `motion.ts` — Shared cubic-bezier curves (`EASE_EDITORIAL`, `EASE_UI`, `EASE_MORPH`), verified media config, and verified Chrome Web Store URL.
- `LandingHeader.tsx` — Fixed minimal editorial navigation with skip-to-content link, section jump links, and tactile `Get Started` CTA.
- `HeroSection.tsx` — Sequenced editorial hero + browser-framed `/app_mockup.png`.
- `ProblemSection.tsx` — Animated chat-burying sequence + interactive toggle to Rec'd Club Pick card.
- `PickVerdictSection.tsx` — 3-step scroll-driven + clickable Send Pick → Received Verdict flow.
- `PersonalRecommendationSection.tsx` — Emotional *Past Lives* recommendation-to-verdict exchange.
- `JournalShowcaseSection.tsx` — 5-stage Verdict Card Build transforming into the 9:16 Story Card.
- `TasteMatchSection.tsx` — Central poster + dual Estimated Taste Match comparison.
- `TasteScoreSection.tsx` — Received verdict card connected to SVG Taste Score ring.
- `CrewsSection.tsx` — Demo crew cards (`Film Chaos Club`, `Slow Burn Club`) with multi-verdict comparison.
- `ChromeExtensionSection.tsx` — Realistic browser + faithful Rec'd Club Companion popup demonstration.
- `FinalCTASection.tsx` — Centered minimal closing CTA section.
- `LandingPage.tsx` — Master coordinator assembling all 10 sections, film grain overlay, and auth-aware CTA routing.

---

## 6. Existing Assets Reused

- `/app_mockup.png` (Hero real Rec'd Club homepage screenshot)
- `/desktop_mockup.png` (OG/Twitter share preview image)
- `/tamasha.jpg` (Taste Match central poster)
- `Logo` (`src/components/Logo.tsx`)
- `UserAvatar` (`src/components/UserAvatar.tsx`)
- `Footer` (`src/components/Footer.tsx`, preserved via `RootLayout` with all 10 navigation/legal links and TMDB attribution intact)
- `ShareVerdictCardModal` visual language (9:16 Story Card layout recreated faithfully for the Journal showcase)
- Verified TMDB poster URLs already used across Rec'd Club (*Dark*, *Severance*, *Past Lives*, *The Perks of Being a Wallflower*, *Everything Everywhere All at Once*)
- Verified published Chrome Web Store Extension ID: `bhdnakdgdldjimlkplpjjhihbiobaoig`

---

## 7. New Assets Introduced

- Pure CSS inline SVG fractal-noise film grain (`.landing-grain` in `src/app/globals.css`) replacing the missing `/noise.png` reference with zero extra network requests.

---

## 8. Motion Sequences Implemented

Grounded in `design-motion-principles` (Jakub Krehel + Emil Kowalski weighting) and `emil-design-eng`:
- **Custom Easing**: `cubic-bezier(0.16, 1, 0.3, 1)` for editorial reveals and `cubic-bezier(0.23, 1, 0.32, 1)` for UI micro-interactions. Zero bare `ease` or decorative looping animations.
- **Hero Reveal**: Sequenced atmospheric fade → brand mark → line-by-line headline → copy/CTAs → product frame rise + subtle scroll parallax (`useScroll` + `useTransform`).
- **Chat → Pick Transformation**: Chat messages scroll upward and dim before transforming cleanly into the structured Rec'd Club Pick card (also user-toggleable).
- **Pick → Verdict**: Scroll-progress-driven + step-clickable transition across Send Pick, bridge line, and Received Verdict stars + `Certified Good Call` stamp.
- **Journal Story Card Build**: 5-frame scroll-progress + tab-selectable build (`Watched → Rate → Stamp → Write → Share`) morphing into the 9:16 Story Card.
- **Chrome Extension Demo**: Sequenced pointer approach → toolbar icon highlight → origin-aware popup reveal (`transformOrigin: 'top right'`) → rating/stamp → saved state (also tab-selectable).

---

## 9. Responsive Design Decisions

Verified via headless Chrome across **1440px**, **390px**, and **320px**:
- Zero horizontal overflow (`scrollWidth === innerWidth` at 1440px, 390px, and 320px).
- `clamp()` editorial headlines scale cleanly without line collisions or clipping.
- Multi-panel sections (`Problem`, `Pick → Verdict`, `Personal`, `Journal`, `Taste Match`, `Taste Score`, `Crews`, `Chrome Extension`) stack intentionally into single-column mobile narratives without scroll pinning.
- Chrome Extension section swaps the desktop `Add to Chrome` button for a truthful mobile notice (`Available for Chrome on desktop.`) with a link to the Chrome Web Store listing.

---

## 10. Accessibility Checks

- Semantic heading hierarchy (`h1` in Hero, `h2` per section, `h3` per card/step).
- Hidden "Skip to content" link in `LandingHeader`.
- Visible `:focus-visible` rings on all buttons, tabs, and links.
- Proper `role="tablist"` / `role="tab"` / `aria-selected` on interactive Journal and Extension demo controls.
- Full `prefers-reduced-motion` support via Framer Motion's `useReducedMotion()` and CSS media queries (renders crisp static final states, disables parallax/transforms, and respects `auto` scroll behavior).
- Decorative icons, grain overlays, and connectors marked `aria-hidden="true"`.

---

## 11. Performance Improvements

- Removed 15 continuous `Math.random()` particle animations, 3 infinite orbiting blur divs, and global fixed scroll-tracking stamp.
- Replaced missing `/noise.png` network request with a tiny inline SVG noise pattern.
- All below-the-fold posters use `loading="lazy"`; hero mockup uses `loading="eager"` with `decoding="async"`.
- Root route `/` prerenders as static content (`○ /`) via Next.js Server Component wrapper.

---

## 12. CTA Verification

- **Header & Hero & Final CTA (`Get Started`)**: Routes authenticated users to `/home`, unauthenticated users to `/login`.
- **Hero (`See how it works`)**: Smoothly scrolls to `#how-it-works` (instant under reduced motion).
- **Journal (`Start Your Journal`)**: Routes authenticated users to `/journal`, unauthenticated users to `/login`.
- **Crews (`Explore Crews`)**: Routes authenticated users to `/groups`, unauthenticated users to `/login`.
- **Chrome Extension (`Add to Chrome`)**: Opens verified Chrome Web Store listing `https://chromewebstore.google.com/detail/recd-club-companion/bhdnakdgdldjimlkplpjjhihbiobaoig` with `target="_blank" rel="noopener noreferrer"`.

---

## 13. Known Limitations

- **ESLint 9 Flat Config**: Running `npx eslint` directly currently throws a pre-existing `@eslint/eslintrc` circular-structure config error unrelated to this redesign (`eslint.config` vs `eslint-config-next`). TypeScript strict type-checking (`tsc --noEmit`) and `next build` both pass with zero errors.
- **Post-Login Deep Redirect**: Unauthenticated users clicking `Start Your Journal` or `Explore Crews` are routed to `/login` (existing auth flow redirects onboarded users to `/home` via `AppShell.tsx`, which was intentionally left untouched per safety requirements).

---

## 14. Screenshots Reviewed

Captured and visually inspected 13 real headless Chrome screenshots against the production `next start` server:
- Desktop (`1440×900`): Hero, Problem, How It Works (Pick → Verdict), Personal Recommendation, Journal Story Card (final 9:16 state), Taste Match, Taste Score, Crews, Chrome Extension (popup logging state), Final CTA.
- Mobile (`390×844` + `320px` overflow check): Hero, Journal, Chrome Extension.
- Visual QA caught and fixed two micro-details: italic `HAVE` kerning in `ProblemSection` (`pr-1.5`) and vertical baseline alignment on step `02` in `PickVerdictSection` (`self-start`).

---

## 15. Build / Test Results

- `npx tsc --noEmit`: **Passed** (0 errors).
- `npm run build` (Next.js 16.2.9 Turbopack): **Passed** (all 38 routes built, `/` statically prerendered).
- Responsive layout check (`1440px`, `390px`, `320px`): **Passed** (zero horizontal overflow).

---

## 16. Remaining Manual Tasks

1. Review the redesigned landing page locally (`npm run dev` on branch `landing-redesign`) and merge `landing-redesign` into `main` when ready to deploy.
2. Optionally update `/app_mockup.png` in the future if you want the hero screenshot to reflect the newer `Journal` tab in the authenticated top navigation bar.

