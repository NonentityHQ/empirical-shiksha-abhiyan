# Update notes — reels, Co-Founder, hero fixes, Sanity

## 1. Instagram reels (22 links)
- `src/reels.ts` → `BUILT_IN_REEL_URLS` (tracking params removed, only the reel code is kept).
- `src/ReelsCarousel.tsx` → rolling, looping carousel. Touch-swipe / mouse-drag, auto-pauses while touching,
  tap a card to play it in place, reels load only when near the screen.
- Shown on: Home (Instagram block), Gallery (own video section + each Gallery category),
  Success Stories, Education, Cleanliness, Environment, Mental Health pages.

## 2. Jayram Malakar = Co-Founder everywhere
- About (people strip + his full page), Contact, Success Stories, Reports, Home text, FAQ, Hindi + Marathi dictionaries.
- Hindi spelling is now «जयराम मालाकार» everywhere.
- His details were replaced with the client document (B.E. Mechanical 2006–2010, Porwal Auto Components 2010–2015,
  Indore 2015–16, design-software teaching in Khandwa, Empirical since 2017).

## 3. Fixes from the screenshots
- Our Stars: featured photo no longer sinks to the bottom (fills its panel).
- About hero: photo fills the screen (no letterbox), dark scrim only behind the text + amber highlighter on the words.

## 4. Sanity
- Studio → Website Pages → [page] → "Page content & sections" / "Video section (Instagram reels)" /
  (Our Initiatives) "Initiative pages".
- Studio → Instagram Reels: hide all built-in reels, tick single ones to hide, add/replace with your own links,
  per-page on/off, per-page heading, or a page-only reel list.
- Website falls back to the built-in 22 reels if Sanity is empty/offline, so the page never goes blank.

Run `npm install && npm run build` (the `dist/` in the zip is the OLD build and was not regenerated).
