# Website content editing (Sanity)

## How the editor is arranged

Open Sanity Studio and choose **Website Pages** → choose the page name (Home Page, About Us, Our Initiatives, Impact, Gallery, Success Stories, Our Stars, Contact Us or Reports) → **Page content & sections**.

Inside a page document:
- **Top section**: small heading, main heading, description, desktop/mobile image, optional video and button.
- **Page sections**: add sections with the `+` button. Give each a clear name, choose its type, then fill the relevant fields. Reorder by dragging; switch off **Show this section on website** to hide it without deleting it.
- **Google & sharing**: page SEO title, description and share image.
- **Page settings**: publish/unpublish the page.

Section types include Text / Story, Photo with text, Photo gallery, Scrolling photo marquee, Numbers / Impact stats, Cards, Timeline / Milestones, Video, Call to action and FAQ.

## What is now live on the public website

Once `VITE_SANITY_PROJECT_ID` is set and content is published:

| Area | Behaviour |
|------|-----------|
| **Our Stars + Leaderboard** | Reads `volunteer` + `volunteerHourEntry`. Totals = sum of ledger hours. Leaderboard rank & progress bars recalculate automatically when hours are added/adjusted in Studio (or via Bulk Hours tool). Polls every ~90s. |
| **Reports** | Any `report` document with **Visible on website** ON appears under its financial year. PDF download link works when a file is attached. |
| **Site settings** | Logo, phone, email, social links and footer contact come from `site-settings`. |
| **Before / After** | Impact page slider items from `beforeAfterSection`. |
| **Page sections** | If a `pageContent` document has published hero/sections, `CmsPage` renders them; otherwise the designed React page stays. |
| **Gallery / Initiatives** | Hooks ready (`useGalleryImages`, `useInitiatives`). Populate gallery sections and initiative documents to drive those pages fully. |

## Required setup

1. Configure root `.env` (`VITE_SANITY_PROJECT_ID`, `VITE_SANITY_DATASET`).
2. Configure `sanity-studio/.env`.
3. In `sanity-studio`: `npm install`, `npm run seed`, `npm run dev`.
4. Website root: `npm install`, `npm run dev`.
5. Sanity Manage → API → CORS: allow localhost and production origin.
6. Populate + Publish content in Studio.

## Hours → Leaderboard (automatic)

1. Create Student / Volunteer records; enable **Show this person on Our Stars page**.
2. Create Drive / Activity or use **Bulk Student Hours** tool.
3. Hour entries are the source of truth. Totals use GROQ `math::sum`. Leaderboard re-sorts without redeploy.
4. Wrong entry? Add an adjustment entry (positive/negative) — do not overwrite history.

## Content migration path

1. `npm run upload:images` in Studio (imports existing public/images).
2. Fill `site-settings`, page singletons, volunteers, reports, initiatives.
3. Publish and QA every route.
4. Hand only the Sanity dashboard to the NGO client — no React/GitHub needed for day-to-day content.
