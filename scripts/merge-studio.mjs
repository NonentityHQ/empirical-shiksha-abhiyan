// Copies the built Sanity Studio (sanity-studio/dist) into the website build (dist/studio)
// so that https://<your-domain>/studio serves the Studio.
import {cpSync, existsSync, rmSync} from 'node:fs'

const src = 'sanity-studio/dist'
const dest = 'dist/studio'

if (!existsSync('dist/index.html')) throw new Error('Run the website build first (dist/index.html missing).')
if (!existsSync(`${src}/index.html`)) throw new Error(`Studio build missing: ${src}/index.html`)

rmSync(dest, {recursive: true, force: true})
cpSync(src, dest, {recursive: true})
console.log(`Studio copied: ${src} -> ${dest}`)
