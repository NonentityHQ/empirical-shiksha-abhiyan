# v31 fixes

## About -> Rahul Sir / Jayram Sir pages
- Desktop layout switch (`useCinema.ts`) now starts at 1000x540 (was 1100x680). 14"/15" laptops have ~600-660px browser height, so they used to fall into a half-mobile layout.
- `Founder.tsx` `useFit`: shrinks `--u` until the content fits the screen (no card falls off the bottom, also in Hindi/Marathi).
- "Founder's Journey" / "Co-Founder's Journey" note: now sits in the photo column next to Sir's head, tilted more, never over the headline.
- Teacher badge (board + cap) added above the exam "books" on Rahul Sir's page.
- `index.css`: 1024-1599px screens scale rem sizes gently (never below 14px); >=1600px unchanged.

## Photos (Sanity -> website)
- New Studio type `galleryAlbum` (5 albums: Education, Cleanliness, Environment, Mental Health, Awareness Rallies).
- Website now reads them (`useAlbums` in `cms.ts`): photos show on Gallery (category chip + area page) AND on the matching initiative page. Built-in photos are never removed.
- Studio menu rebuilt: Initiative Pages (Education/Cleanliness/Environment/Mental Health -> Photos + Videos), Gallery Photos, Instagram Reels, Page Text & Banners, People, Settings, Advanced.
- Optional: `node sanity-studio/scripts/seed-singletons.mjs` pre-creates the albums (they are also created automatically on first edit).

Run `npm run build:all` to rebuild (dist/ is not included in this zip).

## v32
- Founder note is much bigger and auto-sizes to the photo column (never wider, so it cannot touch the headline).
- Teacher badge replaced by an illustrated "Teacher & Mentor" card (teacher at a board) above the exam books; Hindi + Marathi labels added.
## v33
- Teacher card: drawing removed, only the words stay.
## v34
- Fixed Jayram Sir note disappearing (collapsed to 0 width).
## v35
- Founder fit now starts big and shrinks to fit (text no longer tiny on wide screens; bottom strip no longer cut). Also checks horizontal overflow.
## v36
- Fit: reverted the oversized start (it overflowed). Now modest growth (x1.18), natural-height check, then a real-layout check that no card content spills.
## v37
- Fit verifies real layout (card spill + column past screen bottom); starts x1.4 and shrinks to fit. Teacher card straight. Jayram card text bigger.
## v38
- Fit: bottom-overflow check now layout-based for every card + last row (fixes 'Our Purpose' card cut at the bottom on Rahul Sir page).
