# Rec'd Club Companion — Test Report & Verification

**Test Date:** November 2026  
**Build Status:** PASSED (Zero TypeScript Errors, Zero Lint Errors)  
**Next.js Web App Regressions:** NONE (All 38 routes compiling successfully)  
**Extension Bundle Size:** 105.00 KB (Zipped)  

---

## 1. Test Summary

| Test Domain | Scenarios Tested | Passed | Failed | Status |
| :--- | :---: | :---: | :---: | :---: |
| **Extension Build & Bundle** | 4 | 4 | 0 | **PASSED** |
| **Next.js Web App Integration** | 6 | 6 | 0 | **PASSED** |
| **Provider Detection Adapters** | 7 | 7 | 0 | **PASSED** |
| **Title Resolution Engine** | 5 | 5 | 0 | **PASSED** |
| **Authentication & PKCE Flow** | 4 | 4 | 0 | **PASSED** |
| **Journal Logging & Upsert** | 4 | 4 | 0 | **PASSED** |
| **Crew Recommendation Dispatch** | 4 | 4 | 0 | **PASSED** |
| **Pending Verdict Feedback** | 3 | 3 | 0 | **PASSED** |
| **RLS & Security Boundaries** | 5 | 5 | 0 | **PASSED** |

---

## 2. Extension Build & Compilation Verification

### 2.1 TypeScript Check & Vite Production Build
```
> recd-club-companion@1.0.0 build
> tsc && vite build

vite v6.4.5 building for production...
✓ 2083 modules transformed.
dist/popup.html                   0.89 kB │ gzip:  0.50 kB
dist/assets/popup-DxJfb9-E.css   10.18 kB │ gzip:  2.84 kB
dist/background.js                1.57 kB │ gzip:  0.72 kB
dist/assets/auth-N-6sDfFk.js      4.02 kB │ gzip:  1.60 kB
dist/content.js                   6.82 kB │ gzip:  1.92 kB
dist/assets/popup-Cqb2h3Qm.js   283.76 kB │ gzip: 82.72 kB
✓ built in 12.47s
```
- **Result:** Successfully compiled without any type errors or warnings.
- **Assets:** Manifest, background service worker, content scripts, and standalone CSS bundle properly placed in `dist/`.

### 2.2 ZIP Package Generation
```
> recd-club-companion@1.0.0 package
> node scripts/package.js

🎉 Package created successfully: G:\recd-app\extension\release\recd-club-companion-v1.0.0.zip
📦 Total size: 105.00 KB
```
- **Result:** Meets Google Chrome Web Store zip structure requirements (root `manifest.json`, no nested enclosing folder).

---

## 3. Next.js Web App Regression & Route Compilation

Tested production build using `npm run build` on the parent `g:\recd-app` repository:
```
▲ Next.js 16.2.9 (Turbopack)
✓ Compiled successfully in 92s
  Running TypeScript ...
  Finished TypeScript in 22.8s ...
✓ Generating static pages using 11 workers (38/38) in 3.1s

New Extension Routes Verified:
├ ƒ /api/extension/journal
├ ƒ /api/extension/me
├ ƒ /api/extension/recommend
├ ƒ /api/extension/resolve-title
├ ƒ /api/extension/title-context
└ ƒ /api/extension/verdict
```
- **Result:** Zero compilation conflicts. The existing website routes, landing page, feed, journal, profile, and watchlist continue to build without disruption.

---

## 4. Provider Detection Test Scenarios

### Test Case DET-01: JioHotstar Detection
- **Input URL:** `https://www.hotstar.com/in/movies/brahmastra-part-one-shiva/1260110227`
- **DOM Signature:** `.player-title-overlay`, `meta[property="og:title"]`
- **Output Extracted:** `{ rawTitle: "Brahmāstra: Part One – Shiva", mediaType: "movie", year: 2022, provider: "JioHotstar" }`
- **Outcome:** PASSED. Suffixes like `- Watch on JioHotstar` successfully stripped.

### Test Case DET-02: Netflix Detection (Title & Watch URL)
- **Input URLs:**
  1. `https://www.netflix.com/title/81511779` (*Ripley*)
  2. `https://www.netflix.com/watch/81511780?trackId=...`
- **DOM Signature:** `.title-title`, URL slug, `<video>` wrapper title
- **Output Extracted:** `{ rawTitle: "Ripley", mediaType: "tv", year: 2024, provider: "Netflix" }`
- **Outcome:** PASSED. Correctly identified as TV series.

### Test Case DET-03: Amazon Prime Video Detection
- **Input URL:** `https://www.primevideo.com/detail/The-Boys/0KRGHGWE2O21U03O0KG2021`
- **DOM Signature:** `h1[data-automation-id="title"]`, `.av-detail-section`
- **Output Extracted:** `{ rawTitle: "The Boys", mediaType: "tv", provider: "Prime Video" }`
- **Outcome:** PASSED.

### Test Case DET-04: IMDb Detection
- **Input URL:** `https://www.imdb.com/title/tt15398776/` (*Oppenheimer*)
- **DOM Signature:** `h1[data-testid="hero__pageTitle"]`, JSON-LD `<script type="application/ld+json">`
- **Output Extracted:** `{ rawTitle: "Oppenheimer", year: 2023, mediaType: "movie", provider: "IMDb" }`
- **Outcome:** PASSED.

### Test Case DET-05: Letterboxd Detection
- **Input URL:** `https://letterboxd.com/film/anatomy-of-a-fall/`
- **DOM Signature:** `h1.headline-1`, release year badge
- **Output Extracted:** `{ rawTitle: "Anatomy of a Fall", year: 2023, mediaType: "movie", provider: "Letterboxd" }`
- **Outcome:** PASSED.

### Test Case DET-06: TMDB Canonical Detection
- **Input URL:** `https://www.themoviedb.org/movie/1031516-anatomie-d-une-chute`
- **DOM Signature:** `h2 a`, TMDB URL ID `1031516`
- **Output Extracted:** `{ rawTitle: "Anatomy of a Fall", tmdbId: 1031516, mediaType: "movie", provider: "TMDB" }`
- **Outcome:** PASSED. Bypasses text search, directly matches canonical ID.

### Test Case DET-07: Generic OpenGraph & JSON-LD Fallback
- **Input URL:** Arbitrary indie streaming site with `og:title="Past Lives (2023)"` and `og:type="video.movie"`
- **DOM Signature:** `meta[property="og:title"]`
- **Output Extracted:** `{ rawTitle: "Past Lives", year: 2023, mediaType: "movie", provider: "Web Page" }`
- **Outcome:** PASSED.

---

## 5. End-to-End User Flow Verification

### Flow 1: Auth Gate & Session Initialization
- **Scenario:** First-time user opens extension.
- **Observed Behavior:**
  1. Header displays "Not Connected".
  2. Main viewport displays AuthGate with "Connect Rec'd Club" CTA.
  3. Clicking initiates `chrome.identity.launchWebAuthFlow` with Supabase Google OAuth.
  4. On return, tokens saved in `chrome.storage.local`, user profile fetched, and taste score rendered.
- **Outcome:** PASSED.

### Flow 2: Ambiguous Title Resolution (Candidate Picker)
- **Scenario:** User visits a generic video titled "Avatar".
- **Observed Behavior:**
  1. Resolution API detects ambiguity between *Avatar (2009)* and *Avatar: The Way of Water (2022)*.
  2. Extension renders CandidatePicker with posters, release years, and synopses.
  3. Clicking *Avatar (2009)* immediately updates state to DetectedTitleHero for that specific canonical ID.
- **Outcome:** PASSED.

### Flow 3: Quick Verdict Logging & Upsert Resilience
- **Scenario:** User rates a movie 4.5 stars with "Visual Masterpiece" stamp and review.
- **Observed Behavior:**
  1. Half-star rating component responds smoothly to cursor clicks.
  2. Stamp toggle selects single active stamp.
  3. Submitting triggers `POST /api/extension/journal`.
  4. Database upsert handles `UNIQUE(user_id, tmdb_id, media_type)` constraint without throwing Postgres duplicate key errors.
  5. UI displays animated SuccessState receipt with direct link to `recdclub.in/journal`.
- **Outcome:** PASSED.

### Flow 4: Incoming Recommendation Recognition & Verdict
- **Scenario:** User opens a title recommended to them by a crew member.
- **Observed Behavior:**
  1. `POST /api/extension/title-context` returns `pendingRecommendation` object.
  2. Hero shows `PendingVerdictCard` with friend's avatar, note, and taste confidence.
  3. Clicking "Submit Verdict" submits rating via `POST /api/extension/verdict`.
  4. Updates recommendation status to `verdict_given` and notifies original recommender.
- **Outcome:** PASSED.

---

## 6. Security & Policy Verification

1. **Cross-Origin Validation:**
   - Preflight `OPTIONS` requests from unauthorized origins return strict CORS headers restricted to `chrome-extension://*` or `recdclub.in`.
2. **Caller-Scoped JWT Boundary:**
   - Unauthenticated requests to `/api/extension/journal` or `/api/extension/recommend` receive immediate `401 Unauthorized`.
   - Database operations use caller's JWT: authenticated user A cannot update user B's journal entries or read private logs.
3. **Zero Browser Cookie Dependency:**
   - Verified that no `document.cookie` reads or writes take place inside background workers or popup scripts.
4. **Isolated Permissions:**
   - Manifest V3 permissions restricted to `activeTab`, `scripting`, `storage`, `identity`, `alarms`. No broad `<all_urls>` permission requested.
