import type {StructureResolver} from 'sanity/structure'
import {HomeIcon} from '@sanity/icons/Home'
import {UsersIcon} from '@sanity/icons/Users'
import {ImagesIcon} from '@sanity/icons/Images'
import {ImageIcon} from '@sanity/icons/Image'
import {PlayIcon} from '@sanity/icons/Play'
import {StarIcon} from '@sanity/icons/Star'
import {ChartUpwardIcon} from '@sanity/icons/ChartUpward'
import {DocumentIcon} from '@sanity/icons/Document'
import {CogIcon} from '@sanity/icons/Cog'
import {ComposeIcon} from '@sanity/icons/Compose'
import {ALBUM_AREAS} from './schemas/albums'

/**
 * Menu rule of thumb: the first four items are what the team uses every week
 * (photos, videos, text, students). Everything rarely touched is under "Advanced".
 */

// Pages that have their own text/sections document
const textPages = [
  ['home', 'Home'], ['about', 'About Us'], ['initiatives', 'Our Initiatives'],
  ['impact', 'Impact'], ['gallery', 'Gallery'], ['success', 'Success Stories'],
  ['stars', 'Our Stars'], ['contact', 'Contact Us'], ['reports', 'Reports'],
] as const

// The four initiative pages: album key (photos) + reels key (videos)
const initiativePages = [
  ['shiksha', 'Education'], ['swachhata', 'Cleanliness'], ['paryavaran', 'Environment'], ['swasthya', 'Mental Health'],
] as const

export const deskStructure: StructureResolver = (S) => {
  const reelsDoc = () => S.document().schemaType('reelsSection').documentId('reels-section').title('Instagram Reels')
  const album = (key: string, title: string) =>
    S.document().schemaType('galleryAlbum').documentId(`album-${key}`).title(`${title} — Photos`)

  return S.list()
    .title('Empirical Website Manager')
    .items([
      // 1 · Initiative pages (Education / Cleanliness / Environment / Mental Health)
      S.listItem().title('Initiative Pages').icon(HomeIcon).child(
        S.list().title('Initiative Pages').items(
          initiativePages.map(([key, title]) =>
            S.listItem().title(title).child(
              S.list().title(title).items([
                S.listItem().title('Photos (add here → shows on this page + Gallery)').icon(ImageIcon).child(album(key, title)),
                S.listItem().title('Videos (Instagram reels)').icon(PlayIcon).child(reelsDoc()),
              ])
            )
          )
        )
      ),

      // 2 · Gallery photos (all albums in one place)
      S.listItem().title('Gallery Photos').icon(ImagesIcon).child(
        S.list().title('Gallery — choose an album').items(
          ALBUM_AREAS.map((a) => S.listItem().title(a.title).icon(ImageIcon).child(album(a.value, a.title)))
        )
      ),

      // 2b · Home collage photos (hero + featured gallery + about preview frames)
      S.listItem().title('Home Collage Photos').icon(ImageIcon).child(
        S.document().schemaType('homeCollage').documentId('home-collage').title('Home collage photos')
      ),

      // 3 · Videos
      S.listItem().title('Instagram Reels (all pages)').icon(PlayIcon).child(reelsDoc()),

      // 4 · Page text (hero, headings, sections)
      S.listItem().title('Page Text & Banners').icon(ComposeIcon).child(
        S.list().title('Choose a page').items(
          textPages.map(([key, title]) =>
            S.listItem().title(title).icon(DocumentIcon).child(
              S.document().schemaType('pageContent').documentId(`page-${key}`).title(title)
            )
          )
        )
      ),

      S.divider(),

      // 5 · People
      S.listItem().title('Students & Volunteers').icon(UsersIcon).child(
        S.documentTypeList('volunteer').title('Students & Volunteers').defaultOrdering([{field: 'name', direction: 'asc'}])
      ),
      S.listItem().title('Success Stories — Cards').icon(UsersIcon).child(
        S.document().schemaType('successStoriesSettings').documentId('success-stories-settings').title('Success Stories — Cards')
      ),
      S.listItem().title('Before & After (Impact page)').icon(ComposeIcon).child(
        S.document().schemaType('beforeAfterSection').documentId('before-after-section').title('Before & After')
      ),
      S.listItem().title('Financial Reports').icon(DocumentIcon).child(S.documentTypeList('report').title('Reports')),

      S.divider(),

      S.listItem().title('Website-wide Settings').icon(CogIcon).child(
        S.document().schemaType('siteSettings').documentId('site-settings')
      ),

      // 6 · Rarely used
      S.listItem().title('Advanced').icon(CogIcon).child(
        S.list().title('Advanced').items([
          S.listItem().title('Our Stars — Levels & Leaderboard').icon(ChartUpwardIcon).child(
            S.document().schemaType('starsSettings').documentId('stars-settings').title('Our Stars — Levels & Leaderboard')
          ),
          S.listItem().title('Milestones & Badges').icon(StarIcon).child(
            S.document().schemaType('milestoneSettings').documentId('milestone-settings')
          ),
          S.listItem().title('Drives & Activities').icon(ChartUpwardIcon).child(
            S.documentTypeList('volunteerDrive').title('Drives & Activities').defaultOrdering([{field: 'date', direction: 'desc'}])
          ),
          S.listItem().title('Hour Entries (audit log)').icon(DocumentIcon).child(
            S.documentTypeList('volunteerHourEntry').title('Hour Entries').defaultOrdering([{field: 'date', direction: 'desc'}])
          ),
        ])
      ),
    ])
}
