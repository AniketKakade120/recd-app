# Rec'd Club Companion — Architecture & Technical Specification

**Version:** 1.0.0  
**Manifest:** Chrome Extension MV3  
**Backend:** Next.js 16 App Router on Vercel  
**Database & Auth:** Supabase PostgreSQL with Row Level Security (RLS)  

---

## 1. System Overview & Data Flow

Rec'd Club Companion is designed as a modular, decoupled client that integrates with the existing Rec'd Club web application without modifying production databases, compromising Row Level Security (RLS), or introducing security vulnerabilities.

```
┌────────────────────────────────────────────────────────┐
│             User's Browser (Chrome)                    │
│                                                        │
│  ┌────────────────────────┐  Active Tab Metadata      │
│  │     Streaming Tab      │─────────────────────────┐  │
│  │ (Netflix/Hotstar/etc.) │                         │  │
│  └────────────────────────┘                         │  │
│               ▲                                     ▼  │
│               │ Content Script Injection      ┌────────────┐
│               │                               │ Content    │
│               │                               │ Detector   │
│               │                               └────────────┘
│               │                                     │  │
│  ┌────────────────────────┐                         │  │
│  │   Companion Popup      │◄────────────────────────┘  │
│  │ (React 19 + Standalone)│  Normalized Title Query    │
│  └────────────────────────┘                            │
│               │                                        │
│               │ HTTPS + Bearer JWT                     │
└───────────────┼────────────────────────────────────────┘
                │
                ▼
┌────────────────────────────────────────────────────────┐
│       Next.js 16 Backend (/api/extension/*)            │
│                                                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │   CORS & Origin Validation Layer                 │  │
│  │   - Validates chrome-extension:// origins        │  │
│  │   - Handles OPTIONS preflight & secure headers   │  │
│  └──────────────────────────────────────────────────┘  │
│               │                                        │
│  ┌────────────┴─────────────────────────────────────┐  │
│  │   Caller-Scoped Supabase Client (RLS Enforced)   │  │
│  │   - Extracts Authorization: Bearer <access_token> │  │
│  │   - Binds caller identity to database session    │  │
│  │   - ZERO service-role bypass for user mutations  │  │
│  └──────────────────────────────────────────────────┘  │
│               │                                        │
│       ┌───────┴───────┬───────────────┐                │
│       ▼               ▼               ▼                │
│  [/me]           [/resolve-title]  [/journal]          │
│  Profile & Crew  TMDB & Local DB   Upsert Journal Entry│
│  [/title-context][/recommend]      [/verdict]          │
│  Pending Recs    Create Recs       Rate & Complete Rec │
└───────────────────────┼────────────────────────────────┘
                        │
                        ▼
┌────────────────────────────────────────────────────────┐
│             Supabase PostgreSQL Cloud                  │
│                                                        │
│  - profiles (Taste score, handle, avatar)              │
│  - titles (tmdb-<id>, poster, genres, runtime)         │
│  - journal_entries (UNIQUE user_id + tmdb_id + type)   │
│  - recommendations (status: verdict_pending -> given)  │
│  - recommendation_targets (recipient user bindings)   │
│  - notifications (instant real-time web alerts)        │
└────────────────────────────────────────────────────────┘
```

---

## 2. Extension Architecture (Manifest V3)

### 2.1 File & Directory Organization
```
extension/
├── public/
│   ├── manifest.json              # MV3 configuration & permissions
│   └── icons/                     # Brand icons (16, 32, 48, 128px)
├── src/
│   ├── background/
│   │   └── service-worker.ts      # Lifecycle alarms, tab queries, token refresh
│   ├── content/
│   │   ├── adapters/              # Provider-specific DOM parsers
│   │   │   ├── hotstar.ts         # JioHotstar player & title parser
│   │   │   ├── netflix.ts         # Netflix watch & browse parser
│   │   │   ├── prime.ts           # Amazon Prime Video detail parser
│   │   │   ├── imdb.ts            # IMDb hero parser
│   │   │   ├── letterboxd.ts      # Letterboxd film parser
│   │   │   └── tmdb.ts            # TMDB canonical page parser
│   │   ├── generic.ts             # JSON-LD Schema.org & OpenGraph fallback
│   │   ├── detector.ts            # Adapter dispatcher
│   │   └── index.ts               # Content script entrypoint & message listener
│   ├── popup/
│   │   ├── components/            # Focused React UI components
│   │   │   ├── Header.tsx         # Logo, user status, profile link
│   │   │   ├── AuthGate.tsx       # OAuth connect screen
│   │   │   ├── DetectedTitleHero.tsx # Resolved title card
│   │   │   ├── CandidatePicker.tsx # Ambiguity resolution selector
│   │   │   ├── ManualSearch.tsx   # Live TMDB search fallback
│   │   │   ├── QuickLogForm.tsx   # Rating, stamps, verdict review
│   │   │   ├── QuickRecommendForm.tsx # Crew/Group rec form
│   │   │   ├── PendingVerdictCard.tsx # Incoming recommendation banner
│   │   │   ├── AlreadyLoggedCard.tsx # Existing journal entry display
│   │   │   └── SuccessState.tsx   # Stamped confirmation card
│   │   ├── styles/
│   │   │   └── popup.css          # Pure standalone Rec'd Club design tokens
│   │   ├── App.tsx                # Central state machine
│   │   └── main.tsx               # React 19 mount point
│   ├── lib/
│   │   ├── api.ts                 # Typed client for /api/extension/*
│   │   ├── auth.ts                # PKCE & chrome.identity authentication
│   │   ├── config.ts              # Endpoint URLs & Supabase public keys
│   │   ├── storage.ts             # Typed chrome.storage wrapper
│   │   └── types.ts               # Shared TypeScript domain models
├── scripts/
│   └── package.js                 # Zip packaging build script
├── package.json
├── tsconfig.json
├── vite.config.ts
└── popup.html
```

### 2.2 Permissions & Manifest Justification
- `activeTab`: Access current streaming tab DOM *only* when the user activates the extension popup. Never monitors tabs in the background.
- `scripting`: Dynamically executes content script detector if not already injected.
- `storage`: Securely caches the user's JWT access/refresh token, profile data, and unsubmitted form drafts in `chrome.storage.local`.
- `identity`: Uses `chrome.identity.launchWebAuthFlow` for standard, secure OAuth2 PKCE without exposing cookies.
- `alarms`: Triggers scheduled token refreshes (every 50 minutes) so sessions never drop mid-stream.
- `host_permissions`: Access to `https://recdclub.in/*` and `http://localhost:3000/*` to call extension APIs.

---

## 3. Authentication & Security Architecture

### 3.1 The Web Auth Flow
Browser cookie authentication cannot reliably cross into Chrome Extension Service Workers due to Manifest V3 isolation and Third-Party Cookie Deprecation. The extension uses **OAuth 2.0 PKCE with Supabase Auth**:

1. User clicks "Connect Rec'd Club" in extension popup.
2. Extension generates PKCE Code Verifier & Code Challenge.
3. Extension initiates `chrome.identity.launchWebAuthFlow`:
   ```
   https://<supabase-project-id>.supabase.co/auth/v1/authorize
     ?provider=google
     &redirect_to=https://<extension-id>.chromiumapp.org/
     &code_challenge=<challenge>
     &code_challenge_method=S256
   ```
4. User signs in on Google/Supabase in an isolated Chrome popup window.
5. Supabase redirects to `https://<extension-id>.chromiumapp.org/#access_token=...&refresh_token=...`.
6. Extension captures callback URL, parses tokens, and stores them in `chrome.storage.local`.
7. Popup validates token immediately against `GET /api/extension/me`.

### 3.2 Token Refresh Lifecycle
- Service worker registers a Chrome alarm `recd_token_refresh` every 50 minutes.
- When fired, calls Supabase Auth endpoint `/auth/v1/token?grant_type=refresh_token`.
- Seamlessly updates `access_token` in `chrome.storage.local`.

### 3.3 Backend RLS Enforcement
Every request to `/api/extension/*` sends:
```http
Authorization: Bearer <access_token>
```
The server-side helper `createExtensionUserClient(request)` instantiates a Supabase client configured with the caller's JWT:
```typescript
const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: {
    headers: { Authorization: `Bearer ${token}` }
  }
});
```
Because the client is bound to the caller's JWT, PostgreSQL Row Level Security (RLS) policies are 100% enforced. A user can only read and write rows they own according to database policies.

---

## 4. Title Detection & Resolution Pipeline

### 4.1 Client-Side Extraction
Content script adapters parse provider-specific DOM selectors:
- **JioHotstar:** Extracts series name, episode title, and release year from meta tags and video player overlay.
- **Netflix:** Parses URL slugs (e.g. `/title/81511779`), page title, and player scrubber elements.
- **Amazon Prime Video:** Reads detail header `.av-detail-section` and title elements.
- **IMDb & Letterboxd:** Extracts structured Schema.org `<script type="application/ld+json">`.
- **Generic Fallback:** Reads OpenGraph `og:title`, `og:type`, and document `<title>` stripping provider suffixes (e.g., `| Netflix`).

### 4.2 Backend Resolution Engine (`POST /api/extension/resolve-title`)
1. **Cleaning:** Strips quality tags (`4K`, `HDR`, `1080p`), release year in parentheses, and season indicators (`S1`, `Episode 3`).
2. **Local Cache First:** Checks existing `titles` table in Supabase for exact or fuzzy matches.
3. **TMDB Query:** Calls TMDB multi-search proxy with cleaned query.
4. **Scoring Algorithm:**
   - Computes normalized Levenshtein edit distance between queried string and candidate title.
   - Computes year-difference penalty (if year was detected).
   - Computes popularity weighting.
5. **Confidence Classification:**
   - `high` (Score ≥ 80% with decisive margin): Auto-selects candidate.
   - `ambiguous` (Multiple candidates with close scores): Returns top 5 candidates for user selection.
   - `low` (No confident match): Prompts manual search input with prefilled text.

---

## 5. API Specification (`/api/extension/*`)

### 5.1 `GET /api/extension/me`
- **Auth:** Bearer Token
- **Response:**
  ```json
  {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "username": "cinephile",
      "displayName": "Rohan",
      "avatarUrl": "https://...",
      "tasteScore": 88
    },
    "crewMembers": [
      { "id": "uuid", "username": "aarav", "displayName": "Aarav", "avatarUrl": "..." }
    ],
    "groups": [
      { "id": "uuid", "name": "Cinema Club", "description": "Weekly movie night" }
    ],
    "pendingCount": 2
  }
  ```

### 5.2 `POST /api/extension/resolve-title`
- **Auth:** Optional / Public
- **Body:** `{ "rawTitle": "Anatomy of a Fall 2023", "year": 2023, "mediaType": "movie" }`
- **Response:**
  ```json
  {
    "resolved": {
      "id": "tmdb-1031516",
      "tmdbId": 1031516,
      "title": "Anatomy of a Fall",
      "type": "movie",
      "year": 2023,
      "posterUrl": "https://image.tmdb.org/t/p/w500/...",
      "backdropUrl": "https://image.tmdb.org/t/p/w1280/...",
      "overview": "A woman is suspected of her husband's murder...",
      "genres": ["Crime", "Drama", "Mystery"]
    },
    "confidence": "high",
    "candidates": [...]
  }
  ```

### 5.3 `POST /api/extension/title-context`
- **Auth:** Bearer Token
- **Body:** `{ "tmdbId": 1031516, "mediaType": "movie" }`
- **Response:**
  ```json
  {
    "existingJournalEntry": {
      "id": "uuid",
      "rating": 4.5,
      "stamp": "Mindfuck",
      "verdict": "Brilliant courtroom drama",
      "loggedAt": "2026-10-15T..."
    },
    "pendingRecommendation": {
      "id": "uuid",
      "recommenderId": "uuid",
      "recommenderUsername": "aarav",
      "recommenderDisplayName": "Aarav",
      "score": 95,
      "note": "Trust me on the cinematography",
      "createdAt": "2026-10-12T..."
    }
  }
  ```

### 5.4 `POST /api/extension/journal`
- **Auth:** Bearer Token
- **Body:**
  ```json
  {
    "titleId": "tmdb-1031516",
    "tmdbId": 1031516,
    "mediaType": "movie",
    "title": "Anatomy of a Fall",
    "year": 2023,
    "posterPath": "/...",
    "rating": 4.5,
    "stamp": "Visual Masterpiece",
    "verdict": "Stunning direction and sound design.",
    "isPrivate": false,
    "recommendationId": "optional-uuid"
  }
  ```
- **Database Action:**
  1. Upserts metadata to `titles` table (if missing).
  2. Upserts to `journal_entries` table on `(user_id, tmdb_id, media_type)` conflict.
  3. If `recommendationId` is supplied, marks `recommendations.status = 'verdict_given'`.

### 5.5 `POST /api/extension/recommend`
- **Auth:** Bearer Token
- **Body:**
  ```json
  {
    "titleId": "tmdb-1031516",
    "tmdbId": 1031516,
    "mediaType": "movie",
    "title": "Anatomy of a Fall",
    "year": 2023,
    "posterPath": "/...",
    "recipientIds": ["user-uuid-1", "user-uuid-2"],
    "groupIds": ["group-uuid-1"],
    "score": 90,
    "moods": ["Late Night", "Food for Thought"],
    "note": "Must watch this weekend!"
  }
  ```
- **Database Action:**
  1. Inserts into `recommendations`.
  2. Inserts rows into `recommendation_targets`.
  3. Inserts real-time notification records into `notifications`.

### 5.6 `POST /api/extension/verdict`
- **Auth:** Bearer Token
- **Body:**
  ```json
  {
    "recommendationId": "uuid",
    "rating": 4.5,
    "stamp": "Must Watch",
    "verdict": "Loved it!",
    "isPrivate": false
  }
  ```
- **Database Action:**
  1. Inserts into `ratings` for the recommender's taste score update.
  2. Updates `recommendations` status to `'verdict_given'`.
  3. Upserts to user's `journal_entries`.
  4. Creates notification for recommender with verdict rating.
