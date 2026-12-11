# Rec'd Club Companion — Product Specification

**Version:** 1.0.0  
**Target Platform:** Google Chrome (Manifest V3)  
**Parent Platform:** [Rec'd Club](https://recdclub.in)  
**Status:** Ready for Release / Chrome Web Store Submission  

---

## 1. Executive Summary & Vision

Streaming fatigue is pervasive. Viewers spend up to 20 minutes browsing catalogs on Netflix, Prime Video, or JioHotstar, only to watch something mediocre or abandon the session altogether. When they do finish something exceptional, logging it or sharing it with friends requires context switching to a mobile app or secondary website.

**Rec'd Club Companion** is an ultra-lightweight, zero-friction browser extension that bridges streaming platforms directly to the user's Rec'd Club social taste graph. It automatically recognizes what title is currently on screen, exposes incoming recommendations from the user's crew, enables immediate 0.5–5.0 star verdict logging with signature stamps, and allows one-click crew recommendations—all without navigating away from the stream.

---

## 2. Core Value Propositions

1. **Context-Aware Presence:** As soon as the user opens the extension on any supported streaming or catalog page (JioHotstar, Netflix, Amazon Prime Video, IMDb, Letterboxd, TMDB, or arbitrary media sites), the extension identifies the movie or TV show automatically.
2. **Close the Recommendation Loop:** If a friend previously recommended the title, the extension surfaces a "Pending Verdict" badge. The user logs their verdict right as the credits roll, instantly updating the recommender's taste score.
3. **Frictionless Logging:** 0.5-star precision rating, Rec'd Club stamps (`Must Watch`, `Hidden Gem`, `Overrated`, etc.), 280-character micro-verdicts, and private/public visibility toggles.
4. **Targeted Social Recommendations:** Users can recommend titles to specific crew members or group circles, complete with confidence levels (`Strongly Rec'd`, `Watch Next`, `Guilty Pleasure`) and mood tags (`Mind-Bending`, `Late Night`, etc.).
5. **No Broken Data:** Seamless resolution engine resolves messy streaming URLs, regional titles, and episode metadata against TMDB and Rec'd Club's canonical database.

---

## 3. User Personas & Primary Use Cases

### Persona 1: "The Active Streamer" (Rohan, 28)
- **Behavior:** Watches movies on Netflix and Prime Video late at night.
- **Pain Point:** Forgets what his friends recommended when opening Netflix. Forgets to rate the movie after it ends.
- **Extension Flow:**
  1. Opens Netflix title page for *Ripley*.
  2. Clicks Rec'd Club Companion icon.
  3. Sees "Aarav recommended this to you with 95% confidence: 'Trust me on the cinematography'".
  4. Finishes watching, selects 4.5 stars + "Hidden Gem" stamp, writes "Phenomenal monochrome framing", and clicks "Submit Verdict".
  5. The verdict is logged to his Verdict Journal, and Aarav receives an instant notification with taste calibration.

### Persona 2: "The Cinephile Researcher" (Priya, 24)
- **Behavior:** Reads reviews on Letterboxd and IMDb.
- **Pain Point:** Wants to keep her Rec'd Club crew updated on upcoming watchlist candidates without typing titles manually.
- **Extension Flow:**
  1. Browses *Anatomy of a Fall* on Letterboxd.
  2. Clicks extension popup.
  3. Title is instantly resolved with high confidence.
  4. Clicks "Recommend to Crew", selects "Cinema Club" group, selects mood "Courtroom Drama" + "Strongly Rec'd".
  5. Recommendation dispatched to group members in under 5 seconds.

---

## 4. User Journey & State Machine

```
[User on Streaming/Media URL]
              │
              ▼
    [Click Extension Icon]
              │
              ▼
    [Is User Authenticated?]
       ├── NO  ──► [Auth Gate: "Connect Rec'd Club" (Supabase OAuth Flow)]
       └── YES
              │
              ▼
    [Read Active Tab Metadata]
       ├── Detected Metadata Found?
       │      ├── Resolving with Backend TMDB Engine...
       │      │      ├── Confidence: HIGH (≥ 80%) ──► [Detected Title Hero]
       │      │      ├── Confidence: AMBIGUOUS     ──► [Candidate Picker List]
       │      │      └── Confidence: LOW / None   ──► [Manual Search Screen]
       └── No Metadata Detected ──► [Manual Search Screen with Live Search]
              │
              ▼
    [Title Context Inspection]
       ├── Has User Already Logged this Title?
       │      └── Display "Already Logged" card with Rating, Stamp & Edit button
       ├── Is There a Pending Recommendation for this Title?
       │      └── Display "Pending Verdict" banner from friend
       └── Neither
              └── Quick Action Buttons: [Log Verdict] [Recommend to Crew]
              │
              ▼
    [Action Selected]
       ├── [Log Verdict]      ──► QuickLogForm (Stars, Stamp, Review, Visibility)
       ├── [Recommend]        ──► QuickRecommendForm (Recipient, Score, Moods, Note)
       └── [Pending Verdict]  ──► QuickLogForm with auto-linked recommendation_id
              │
              ▼
    [API Submission] ──► [Success State (Animated Stamp & Deep Links)]
```

---

## 5. Screen & UI Specifications

### 5.1 Global Extension Header
- **Logo:** Rec'd Club badge in signature Cinema Red (`#EA3333`) and Bone (`#F3F1EB`).
- **User Chip:** Avatar/initials, handle (`@username`), and Taste Score indicator.
- **Profile Popover:** Direct web link to profile, taste score breakdown, and disconnect action.

### 5.2 Auth Gate
- **Headline:** *"Your Taste. On Every Screen."*
- **Description:** *"Connect your Rec'd Club account to log verdicts, accept recommendations, and share titles directly from streaming platforms."*
- **CTA:** *"Connect Rec'd Club"* (Triggers `chrome.identity.launchWebAuthFlow` pointing to Supabase Google OAuth PKCE flow).
- **Security Note:** Explicit assurance that streaming passwords or browsing history are never tracked or stored.

### 5.3 Detected Title Hero
- **Poster Thumbnail:** High-res TMDB poster with fallback graphic.
- **Title & Year:** Canonical title, release year, media type badge (`MOVIE` or `TV SERIES`).
- **Source Badge:** Detected provider name (`Detected on Netflix`, `Detected on JioHotstar`, etc.).
- **Confidence Indicator:** Subtle checkmark for high-confidence TMDB resolution.
- **"Not this title?" Button:** Allows switching to candidate picker or manual search without losing context.

### 5.4 Candidate Picker
- Triggered when URL/page title is ambiguous (e.g. *Avatar* 2009 vs *Avatar: The Way of Water* 2022, or remake vs original).
- Displays top 3–5 TMDB candidates with year, media type, and overview excerpt.
- Single-click selection locks canonical title.

### 5.5 Pending Verdict Alert
- Displayed when the logged-in user has an active `verdict_pending` recommendation for this title.
- Shows recommender avatar, handle, their rating (if given), recommendation score, and personal note.
- Primary CTA: *"Submit Your Verdict"* (pre-fills the verdict form linked to the recommendation).

### 5.6 Already Logged Card
- Displays existing rating (e.g. `★ 4.5 / 5.0`), stamp badge (e.g. `Hidden Gem`), logged date, and user review excerpt.
- Action: *"Update Verdict"* unlocks the form for revisions.

### 5.7 Quick Log Form
- **Star Rating:** Interactive 10-step half-star rating component (0.5 to 5.0 stars) with real-time numeric display (`★ 4.5`).
- **Signature Stamps:** Selectable chip array:
  - `🔥 Must Watch`
  - `💎 Hidden Gem`
  - `🍿 Crowd Pleaser`
  - `😴 Overrated`
  - `🎨 Visual Masterpiece`
  - `🧠 Mindfuck`
  - `🛋 Comfort Watch`
  - `⚠️ Don't Bother`
- **Verdict Note:** 280-character micro-review textarea with live character counter.
- **Visibility Toggle:** Segmented pill: `Public to Crew` vs `Private Log`.
- **Primary CTA:** *"Save to Verdict Journal"* (with loading spinner state).

### 5.8 Quick Recommend Form
- **Recipient Selector:** Multi-select tabs between `Crew Members` and `Group Circles`. Searchable list with friend avatars.
- **Recommendation Confidence:** Slider from 70% to 100% ("How strongly do you recommend this?").
- **Mood Tags:** Multi-select pills (`Late Night`, `Date Night`, `Tearjerker`, `Adrenaline Rush`, `Food for Thought`).
- **Personal Pitch:** Optional 200-character note explaining *why* they need to watch it.
- **Primary CTA:** *"Send Recommendation"* (triggers batch target insertion & web notifications).

### 5.9 Success State
- Stamped receipt aesthetic with Rec'd Club emblem.
- Confirmation copy: *"Verdict Stamped & Logged"* or *"Recommendation Dispatched"*.
- Action links:
  - *"View in Verdict Journal"* (Opens `recdclub.in/journal`).
  - *"Log Another Title"*.

---

## 6. Supported Providers & Detection Strategies

| Provider | URL Pattern | Detection Strategy | Fallback |
| :--- | :--- | :--- | :--- |
| **JioHotstar** | `hotstar.com/*/movies/*`, `hotstar.com/*/shows/*` | Semantic player title, data attributes, document title | OpenGraph meta tags |
| **Netflix** | `netflix.com/title/*`, `netflix.com/watch/*` | URL title slug, player title API, `.title-title` DOM elements | Document `<title>` parsing |
| **Amazon Prime** | `primevideo.com/detail/*`, `amazon.*/gp/video/*` | Hero title selector, `.av-detail-section` headers | Amazon microdata |
| **IMDb** | `imdb.com/title/tt*` | Hero heading `h1[data-testid="hero__pageTitle"]`, canonical link | Schema.org JSON-LD |
| **Letterboxd** | `letterboxd.com/film/*` | Film header `h1.headline-1`, OpenGraph tags | Schema.org JSON-LD |
| **TMDB** | `themoviedb.org/movie/*`, `themoviedb.org/tv/*` | Header `h2 a`, TMDB URL ID extraction | Document title |
| **Generic Video** | Any web page | Schema.org `Movie`/`TVEpisode` JSON-LD, `og:title`, `<title>` | Fallback to manual search |

---

## 7. Edge Cases & Resilience

1. **Title Discrepancies & Localizations:**
   - E.g., Hotstar uses regional transliterations. The resolution endpoint queries TMDB with clean regex-stripped strings and fuzzy Levenshtein/trigram similarity scoring.
2. **Episodic Series vs Movies:**
   - Detectors recognize season and episode patterns (`S02E05`, `Season 1 Episode 4`). The extension maps to the parent TV show for canonical logging while preserving season context in notes.
3. **Network Failure / Offline:**
   - Forms store local drafts in `chrome.storage.local`. If an API call fails, error toast provides retry option without losing typed notes.
4. **Token Expiration:**
   - Service worker maintains a 1-hour alarm that silently refreshes Supabase access tokens using the refresh token before API calls fail.
