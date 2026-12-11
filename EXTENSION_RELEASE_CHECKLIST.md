# Rec'd Club Companion — Chrome Web Store Release Checklist

**Extension Name:** Rec'd Club Companion  
**Short Name:** Rec'd Club  
**Version:** 1.0.0  
**Artifact Package:** `extension/release/recd-club-companion-v1.0.0.zip` (105.00 KB)  

---

## 1. Chrome Web Store Listing Metadata

### Basic Information
- **Title:** Rec'd Club Companion: Streaming Verdicts & Recs
- **Short Description (Max 132 chars):**  
  *Log movie & TV verdicts, rate streaming titles, and swap recommendations with your crew without leaving Netflix, Prime, or Hotstar.*
- **Category:** `Social & Communication` / `Entertainment`
- **Primary Language:** English
- **Website URL:** `https://recdclub.in`
- **Support / Contact Email:** `team@recdclub.in`
- **Privacy Policy URL:** `https://recdclub.in/privacy`

### Detailed Description (Markdown for Store Listing)
```markdown
Rec'd Club Companion connects your streaming screens directly to your Rec'd Club taste graph.

Never waste 20 minutes wondering what to watch or forgetting to log what you just finished. Rec'd Club Companion detects what you're watching on JioHotstar, Netflix, Amazon Prime Video, IMDb, and Letterboxd, letting you log verdicts and share recommendations with your crew instantly.

KEY FEATURES:
★ Automatic Title Detection: Opens straight to the movie or show currently playing on your screen.
★ 0.5-Star Verdict Journal: Log ratings (0.5 to 5.0), attach signature Rec'd Club stamps (Must Watch, Hidden Gem, Overrated, Mindfuck), and write 280-character micro-reviews.
★ Pending Verdict Alerts: If a friend recommended the title to you, see their note and score right as the credits roll, and close the loop.
★ One-Click Crew Recommendations: Recommend titles to your friends or group circles with confidence ratings and mood tags.
★ Zero Context Switching: Everything happens in an elegant dark-mode popup directly over your video player.

PRIVACY & SECURITY:
Rec'd Club Companion values your privacy. We DO NOT monitor your browsing history, read streaming passwords, or sell your viewing habits. Title detection only activates when you open the extension on a supported streaming page.
```

---

## 2. Permission Justifications (For Google Reviewers)

When submitting to the Chrome Web Store Developer Dashboard, the automated analyzer will ask for justifications for each requested permission:

| Permission | Review Justification |
| :--- | :--- |
| `activeTab` | *"Used solely to detect the currently displayed movie or TV show title on the user's active streaming tab when they explicitly click the extension action button."* |
| `scripting` | *"Used to inject lightweight, read-only content script adapters into the active streaming tab to parse page metadata and title elements without requiring persistent background script execution."* |
| `storage` | *"Used to locally save the user's encrypted OAuth session tokens, user profile metadata, and unsubmitted form drafts in chrome.storage.local for quick popup loading."* |
| `identity` | *"Used to execute standard OAuth 2.0 PKCE authentication via chrome.identity.launchWebAuthFlow against Supabase Auth (Google Sign-In), avoiding cookie scraping or insecure credential passing."* |
| `alarms` | *"Used to schedule an hourly background task that silently refreshes the user's OAuth access token so that active sessions do not expire mid-viewing."* |
| `host_permissions` | `https://recdclub.in/*` and `http://localhost:3000/*` — *"Required to communicate with the Rec'd Club API endpoints to fetch profile info, query TMDB metadata, and submit journal logs."* |

---

## 3. Supabase Redirect URI Configuration

Before users can sign in via `chrome.identity.launchWebAuthFlow`, the Chrome Extension's unique redirect URL must be whitelisted in Supabase:

1. **Find Extension ID:**
   - When loaded in `chrome://extensions`, note the extension ID (e.g., `abcdefghijklmnop...`).
   - The redirect URI format is:
     ```
     https://<EXTENSION_ID>.chromiumapp.org/
     ```
   - For published Chrome Web Store extensions, the ID is fixed and derived from the developer key.
2. **Add to Supabase Dashboard:**
   - Navigate to **Supabase Dashboard** > **Authentication** > **URL Configuration**.
   - Under **Redirect URLs**, click **Add URL**.
   - Paste `https://<EXTENSION_ID>.chromiumapp.org/` and save.
   - Also ensure `http://localhost:3000/auth/callback` and `https://recdclub.in/auth/callback` are present.

---

## 4. Visual Assets Checklist

- [x] **Icons Generated & Packaged:**
  - `public/icons/icon-16.png` (16x16px) — Favicon / extension toolbar
  - `public/icons/icon-32.png` (32x32px) — Windows display
  - `public/icons/icon-48.png` (48x48px) — Chrome extensions management page
  - `public/icons/icon-128.png` (128x128px) — Chrome Web Store listing
- [ ] **Store Promotional Screenshots (To be uploaded in CWS Console):**
  - Minimum 1 screenshot: 1280x800px or 640x400px (16:10).
  - Recommended 3 shots:
    1. *Active Detection on Netflix showing movie hero card + Pending Verdict.*
    2. *Quick Log Form with 4.5 stars and 'Visual Masterpiece' stamp.*
    3. *Recommend to Crew with confidence slider and mood tags.*
- [ ] **Small Promo Tile (Optional but recommended):**
  - 440x280px JPG or PNG.

---

## 5. Local Developer Testing Instructions

1. Open Google Chrome.
2. Navigate to `chrome://extensions/`.
3. Enable **Developer mode** toggle in the top-right corner.
4. Click **Load unpacked**.
5. Select the folder: `g:\recd-app\extension\dist`.
6. Pin the **Rec'd Club Companion** extension icon to the toolbar.
7. Open any supported site (e.g. `https://letterboxd.com/film/anatomy-of-a-fall/` or `https://www.imdb.com/title/tt15398776/`).
8. Click the pinned icon to launch the popup and test title resolution and journal logging.
