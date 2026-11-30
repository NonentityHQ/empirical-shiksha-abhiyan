# Empirical Shiksha CMS handoff

The Sanity Studio scaffold is in `sanity-studio/`.

**This is not yet a fully live CMS migration.** The supplied React/Vite site is still rendering hard-coded content. The Studio models and bulk-hours tool are prepared, but frontend page components need to be connected to the CMS before client edits appear on the public site. The upload script can import the 31 existing image files from `public/images/` into Sanity.

Start with `sanity-studio/README.md` for project setup and limitations.

Recommended implementation order:
1. Configure Sanity project and Studio.
2. Create all page singleton docs and populate content from the current website.
3. Wire Home/About first, including every image and marquee.
4. Wire all remaining pages.
5. Replace `stars-data.ts` with volunteer and hour-ledger queries.
6. Add Visual Editing overlays and validate in Presentation.
7. Only then hand the dashboard to the client.


## Environment variables

### Public website (project root `.env`)
- `VITE_SANITY_PROJECT_ID` — Sanity project ID (public identifier).
- `VITE_SANITY_DATASET` — dataset name, normally `production`.
- `VITE_SANITY_API_VERSION` — Sanity API date version; defaults to `2026-07-01`.
- `GOOGLE_TRANSLATE_API_KEY` — server-side key used by `api/translate.ts`. Keep it unprefixed; never expose it to browser code.

### Sanity Studio (`sanity-studio/.env`)
- `SANITY_STUDIO_PROJECT_ID` — same Sanity project ID.
- `SANITY_STUDIO_DATASET` — dataset used by Studio and migration scripts.
- `SANITY_STUDIO_API_VERSION` — API date version used by seed/image-upload scripts; defaults to `2026-07-01`.
- `SANITY_STUDIO_PREVIEW_URL` — website origin shown in Presentation Tool.
- `SANITY_API_TOKEN` — private Editor token for local migration scripts only. Do not put it in the root website `.env`, any `VITE_*` variable, or client-side code.

Copy each `.env.example` to `.env` in its respective folder. Add the root variables to the frontend host's build environment, and add `GOOGLE_TRANSLATE_API_KEY` to the server-function host's runtime environment. Add Studio variables only to the local Studio environment or the Studio host where needed.

**Important:** Sanity page text, images, social links, phone number, impact metrics, volunteer profiles and other editable website content are CMS content, not environment variables. They should live in Sanity documents. The current README notes that most React pages are still hard-coded and are not yet fully connected to Sanity; adding environment variables alone does not make those page contents editable in the CMS.

## Gallery & Home collage (updated)

- **Gallery sections** are driven by the `galleryAlbum` documents (one per area). Each album accepts unlimited photos (each with an optional date), a section time-frame label and YouTube video links that embed next to the photos on the section's page.
- **Home collage photos** live in the `homeCollage` singleton (`home-collage`). One group per collage frame (hero, featured gallery, about preview); drop in photos to update a frame without any UI/layout change. Empty groups keep the built-in photos.
