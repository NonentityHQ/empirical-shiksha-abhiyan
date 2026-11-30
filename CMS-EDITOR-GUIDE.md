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


## Our Stars — current launch settings

Open **Our Stars - Levels & Leaderboard**:
- **Show only the two founders for now** stays ON for the current launch. Turn it OFF when you are ready to publish other candidates.
- **Show E2 candidates** and **Show E3 candidates** stay OFF by default. Switch either ON when that level should appear publicly. E1 remains visible.
- E1 / E2 / E3 assignment still follows each volunteer's override or the automatic hour / joining-date rules.

## Success Stories — edit the cards

Open **Success Stories — Cards** in the left navigation. Edit each person's name, role, optional badge, photo, quote and card highlights; drag cards to reorder. The website keeps its built-in fallback cards if the Sanity document has not been published or has no cards yet.

## Gallery — photos, dates and YouTube videos

The Gallery page's four sections (Education, Cleanliness, Environment, Mental Health) are driven by the **Photo albums** under **Gallery Photos** (or **Initiative Pages → Photos**). Each album is one section:

- **Photos**: drag in as many photos as you like at once. Every photo can carry its own **Date**, which shows on the photo card and in the lightbox.
- **Section time frame**: a label such as "Oct 2026" or "2024–2026". It shows next to the section heading on the overview and on the section's own page.
- **YouTube videos**: paste a YouTube link (`youtube.com/watch?v=…` or `youtu.be/…`) per video. The videos embed on the section's page right below the photos, alongside them. Several videos per section are supported.

Photos dropped into an album appear automatically on the Gallery page (under that category) and on that area's own page. Built-in photos are never removed — CMS photos are only added on top.

## Home collage — update photos without touching the UI

Open **Home Collage Photos** in the left navigation. It contains one group per collage frame on the home page (hero circles, featured gallery, about preview). For each group, pick the frame it belongs to and drop in photos — the website shows them in the exact same frame, no layout change.

- A group with no photos keeps the website's built-in photos, so the page never goes blank.
- For the single-photo frames (featured large image, about preview photos) the first photo in the group is used.
- For the round photo frames, all photos in the group rotate automatically (crossfade), exactly as before.
