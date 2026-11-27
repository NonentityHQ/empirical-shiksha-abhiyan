# Founder name correction

- Corrected the founder's displayed name to **Rahul Gite** throughout the source copy and Hindi translations (**राहुल गिते**).
- Updated the founder's quote credit to **— Rahul Gite Sir**. In Hindi it appears as **— राहुल गिते सर**.
- The quote credit is right-aligned beneath the quotation and kept outside the quotation marks. This keeps the quote readable and makes the attribution clear.
- The star profile now uses the canonical slug `rahul-gite`. The previous `rahul-geete` slug remains accepted as a compatibility alias so existing shared links continue to open.
- The old `dist` directory was a stale generated build from before the latest source changes, so it is not included. The project still contains `public/` assets; regenerate `dist/` with the build command below before static deployment.

## Build

After extracting the project, run:

```bash
npm ci
npm run build
```

The build could not be regenerated in this environment because the package registry request timed out. Targeted TypeScript checks for the changed data and translation files passed, but a fresh Vite build has not been verified here.
