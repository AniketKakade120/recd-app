# Rec'd Club Companion — Product, Tech & Design Handbook

> **Critical Reference**: Keep this file updated whenever modifying the Chrome Extension. Any future agent or developer working on the extension must review the **Technical Rules (MV3 Constraints)** section before writing code.

---

## 1. Product Overview

- **Product Name**: Rec'd Club Companion
- **Type**: Chrome Extension (Manifest V3)
- **Primary Goal**: Remove all friction from movie and TV logging & social recommendations. When a user is watching anything on any streaming platform, the extension detects the film/show in 1 click, checks if they've already logged it or have pending recommendations from friends, and lets them log or recommend immediately.
- **Target Platforms**: Amazon Prime Video, JioHotstar, Netflix, YouTube, Apple TV+, JioCinema, Sony LIV, ZEE5, Hulu, Max, IMDb, Letterboxd, TMDB, and any web page with Schema.org / OpenGraph movie metadata.

### Core User Flows
1. **Auto-Detect & Resolve**: Extension opens, queries active tab, detects the title from the DOM, cleans streaming noise, and matches against TMDB & Rec'd Club database.
2. **Quick Log (Journal)**: Rate with 1-5 stars (half-star increments), select a Stamp pill (e.g. *Masterpiece, Popcorn Flick, Rewatchable*), add an optional short verdict, and save to Journal.
3. **Quick Recommend**: Send a title recommendation directly to a Crew friend (@username) or a Group, with a confidence score, stamp, and custom note.
4. **Already Logged / Verdict Review**: If user already logged this title, displays their previous rating/stamp with option to update verdict or recommend to someone else.
5. **Pending Recommendations**: If a friend previously recommended this movie to the user, highlights the friend's note and prompts the user to submit their verdict after watching.
6. **Fallback Manual Search**: Fast debounced search prefilled if auto-detection returns low confidence.

---

## 2. Design System & UX Standards

The extension follows the **Rec'd Club Design Style Guide** — dark, cinematic, editorial, and tactile.

### Color Palette & Tokens
- **Background**:
  - `bg-night`: `#0B0B0C` (Extension base background)
  - `bg-surface`: `#141416` (Card containers, headers)
  - `bg-surface-elevated`: `#1B1B1E` (Dropdowns, modals, hover states)
- **Accents**:
  - `accent-gold`: `#F5A524` / `#E5983A` / `#C98A2C` (Stars, CTA highlights, active pills)
  - `accent-gold-subtle`: `rgba(245, 165, 36, 0.12)` (Pill badge backgrounds)
- **Text & Hierarchy**:
  - `text-bone`: `#F3F3F1` (Headings, active values, high contrast)
  - `text-stone`: `#949490` (Secondary text, subtitles, hints)
  - `text-muted`: `#5A5A58` (Icons, disabled states, borders)
- **Borders & Dividers**:
  - `border-border`: `#27272A` (1px subtle divider lines)

### Dimensions & Layout Rules
- **Popup Dimensions**: Exactly `width: 380px`, `max-height: 580px`, `overflow-y: auto`.
- **Scrollbar**: Styled thin (`scrollbar-thin scrollbar-thumb-[#27272A]`).
- **Compact Hero Card**: Top detected movie card must be compact so actions stay in the primary fold:
  - Small poster thumbnail: `w-14 h-20` rounded-lg object-cover with shadow.
  - Title: Bold `text-base` font, truncated with ellipsis if exceeding 2 lines.
  - Badges: Release year and provider pill (e.g. `JioHotstar`, `Prime Video`).
  - "Change" button: Compact link to switch to manual search if detection picked the wrong movie.
- **Star Rating Selector**:
  - 5 interactive star buttons supporting 0.5 to 5.0 in 0.5 steps.
  - Active color: Vibrant Amber Gold (`#F5A524`).
  - Clear label showing selected score (e.g., `4.5 / 5.0 - Great`).
- **Stamp Selector**:
  - Rendered as **Pills** (`flex flex-wrap gap-1.5`).
  - **Never hide stamps in dropdowns**. All stamps visible at a glance.
  - Inactive: dark surface with subtle border.
  - Active: gold accent border with subtle gold glow.
- **Recipient Picker (Recommend Flow)**:
  - Dropdown **auto-closes immediately** upon selecting a friend or group.
  - Selected state displays a compact pill badge with avatar/initial and a small "Change" button.
  - **Search Bar Layout Rule**: The search input inside the dropdown MUST have `pl-9` (36px left padding) so the magnifying glass icon **never overlaps** the input text.

---

## 3. Critical Technical Rules (MV3 Constraints)

> [!CAUTION]
> **DO NOT BREAK THIS RULE — IT WILL CRASH TITLE DETECTION EXTENSION-WIDE**:
> **Content Scripts in Chrome MV3 run as classic scripts and CANNOT execute ES module `import` statements.**

### The "No-Import in Content Script" Rule
1. **Zero External Imports in `src/content/`**:
   - `src/content/` must be 100% self-contained.
   - **NEVER** import from `src/lib/`, `src/popup/`, or any file outside `src/content/`.
   - If any utility (such as `titleSanitizer.ts`) is shared between popup and content scripts, Rollup/Vite will code-split it into `dist/assets/[name]-[hash].js` and inject `import ... from "./assets/..."` into `dist/content.js`.
   - In Chrome, this throws:
     `Uncaught SyntaxError: Cannot use import statement outside a module`
     The content script crashes before registering `chrome.runtime.onMessage.addListener`, making detection fail on 100% of websites and defaulting to search.
2. **Isolated Utilities**:
   - Title cleaning inside content scripts lives in `extension/src/content/cleaner.ts`.
   - Title cleaning in popup/api lives in `extension/src/lib/titleSanitizer.ts`.
3. **Verification Command**:
   Always verify after building that `content.js` has zero `import` statements:
   ```bash
   node -e "const fs = require('fs'); console.log(!/import\s+[\s\S]*?from/.test(fs.readFileSync('dist/content.js', 'utf8')));"
   ```
   Must print `true`.

---

## 4. Title Cleaning & Platform Detection Matrix

Web pages contain massive amounts of SEO stuffing, branding, action words, and format noise. Both `cleaner.ts` (content script) and `titleSanitizer.ts` (popup & backend) apply sequential cleaning filters:

| Platform | Raw Title Example | Cleaned Result | Cleaning Logic |
| :--- | :--- | :--- | :--- |
| **Amazon Prime Video** | `Prime Video: Mirzapur - Season 3` | `Mirzapur` | Strips `Prime Video:`, strips `- Season 3` |
| **Amazon Prime Video** | `Watch Phir Hera Pheri \| Prime Video` | `Phir Hera Pheri` | Strips `Watch `, strips `\| Prime Video` |
| **Amazon Prime Video** | `Amazon.com: Watch Oppenheimer [4K UHD]` | `Oppenheimer` | Strips `Amazon.com:`, `Watch`, `[4K UHD]` |
| **JioHotstar** | `Watch Phir Hera Pheri Full Movie Online on Disney+ Hotstar` | `Phir Hera Pheri` | Strips `Watch `, strips `Full Movie Online on...` |
| **YouTube** | `Main Hoon Na (2004) Full Movie \| Shah Rukh Khan, Sushmita Sen \| YouTube` | `Main Hoon Na` | Extracts year `2004`, splits by `\|`, strips YouTube junk |
| **Netflix** | `Watch Stranger Things \| Netflix` | `Stranger Things` | Strips `Watch `, strips `\| Netflix` |
| **Apple TV+** | `Ted Lasso — Apple TV+` | `Ted Lasso` | Strips `— Apple TV+` suffix |

### Title Resolution & Exact Match Boost
In `src/app/api/extension/resolve-title/route.ts` and `src/lib/api.ts`:
- Exact title matches (`topCandidate.title.toLowerCase() === query.toLowerCase()`) receive `confidence = 'high'`.
- This ensures users are immediately presented with the detected title hero without falling into ambiguous or manual search mode.

---

## 5. File Structure Reference

```text
extension/
├── public/
│   ├── manifest.json              # Chrome Manifest V3 configuration
│   ├── icons/                     # Rec'd Club official brand icons (16, 32, 48, 128)
├── src/
│   ├── background/
│   │   └── service-worker.ts      # Token refresh alarm (25 min) & active tab messaging
│   ├── content/                   # 100% SELF-CONTAINED (NO EXTERNAL IMPORTS)
│   │   ├── cleaner.ts             # In-content title cleaner & regexes
│   │   ├── detector.ts            # Provider registry & page title resolver
│   │   ├── generic.ts             # Schema.org JSON-LD & OpenGraph detector
│   │   ├── index.ts               # Runtime message listener (RECD_DETECT_PAGE)
│   │   ├── types.ts               # ProviderAdapter & DetectedPageInfo types
│   │   └── providers/             # Dedicated adapters (prime, hotstar, netflix, youtube, etc.)
│   ├── lib/                       # Popup & API client utilities
│   │   ├── api.ts                 # HTTP client with resilient Supabase fallbacks
│   │   ├── auth.ts                # Chrome token management & web tab session sync
│   │   ├── config.ts              # API endpoints & Supabase configuration
│   │   ├── storage.ts             # Local caching (profile, recent recs)
│   │   ├── titleSanitizer.ts      # Popup-side universal title sanitizer
│   │   └── types.ts               # Core domain types (Title, UserProfile, Stamp, etc.)
│   ├── popup/
│   │   ├── App.tsx                # Master popup coordinator & screen switcher
│   │   ├── index.css              # Tailwind v4 directives & custom tokens
│   │   ├── main.tsx               # React 19 entry point
│   │   └── components/
│   │       ├── Header.tsx         # Logo, user avatar, pending badge, sign out
│   │       ├── DetectedTitleHero.tsx # Compact title preview card
│   │       ├── QuickLogForm.tsx   # Star rating, stamp pills, verdict input
│   │       ├── QuickRecommendForm.tsx # Recipient selector (auto-close), confidence, note
│   │       ├── CandidatePicker.tsx # Ambiguous disambiguation screen
│   │       ├── ManualSearch.tsx   # Debounced fallback search
│   │       ├── AlreadyLoggedCard.tsx # Previous rating & quick recommend
│   │       ├── PendingVerdictCard.tsx # Friend recommendation verdict prompt
│   │       └── SuccessState.tsx   # Tactile checkmark animation & quick dismissal
├── scripts/
│   └── package.js                 # Zip archiver script for Chrome Web Store
├── vite.config.ts                 # Multi-input build (popup, background, content)
└── release/
    └── recd-club-companion-v1.0.0.zip # Distributable submission package
```

---

## 6. Build & Packaging Commands

All commands should be executed from the `extension/` directory:

```bash
# 1. Install dependencies
npm install

# 2. Build for production (TypeScript check + Vite bundle)
npm run build

# 3. Verify content.js has zero imports (CRITICAL)
node -e "const fs = require('fs'); const ok = !/import\s+[\s\S]*?from/.test(fs.readFileSync('dist/content.js', 'utf8')); console.log('Zero imports check:', ok ? 'PASSED ✅' : 'FAILED ❌'); if(!ok) process.exit(1);"

# 4. Create Chrome Web Store submission ZIP package
npm run package
# Output: extension/release/recd-club-companion-v1.0.0.zip
```

---

## 7. How to Test Unpacked in Chrome

1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked** and select `G:\recd-app\extension\dist` (or click the circular **Reload** icon if already loaded).
4. If testing on a page that was already open (e.g. Prime Video or JioHotstar), **refresh that web page** so Chrome injects the freshly built content script.
5. Click the Rec'd Club Companion icon in the extension toolbar to inspect the UI and detection.
