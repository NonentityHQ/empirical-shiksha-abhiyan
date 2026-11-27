import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  // Serve the Studio at https://<your-domain>/studio (also prefixes all static asset URLs).
  project: {
    basePath: '/studio',
  },
})
