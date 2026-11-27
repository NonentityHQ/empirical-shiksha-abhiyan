import type {StructureResolver} from 'sanity/structure'
import {HomeIcon} from '@sanity/icons/Home'
import {UsersIcon} from '@sanity/icons/Users'
import {ImagesIcon} from '@sanity/icons/Images'
import {StarIcon} from '@sanity/icons/Star'
import {ChartUpwardIcon} from '@sanity/icons/ChartUpward'
import {DocumentIcon} from '@sanity/icons/Document'
import {CogIcon} from '@sanity/icons/Cog'
import {ComposeIcon} from '@sanity/icons/Compose'

const pageItems = [
  ['home', 'Home Page'], ['about', 'About Us'], ['initiatives', 'Our Initiatives'],
  ['impact', 'Impact'], ['gallery', 'Gallery'], ['success', 'Success Stories'],
  ['stars', 'Our Stars'], ['contact', 'Contact Us'], ['reports', 'Reports'],
] as const

const withVideo = new Set(['home', 'gallery', 'success', 'initiatives'])

export const deskStructure: StructureResolver = (S) => {
  const reelsDoc = () => S.document().schemaType('reelsSection').documentId('reels-section').title('Instagram Reels')

  return S.list()
    .title('Empirical Website Manager')
    .items([
      // Pages → page name → its parts (content & sections, video section, initiative pages)
      S.listItem().title('Website Pages').icon(HomeIcon).child(
        S.list().title('Choose a page').items(
          pageItems.map(([key, title]) =>
            S.listItem().title(title).child(
              S.list().title(title).items([
                S.listItem().title('Page content & sections').icon(ComposeIcon).child(
                  S.document().schemaType('pageContent').documentId(`page-${key}`).title(title)
                ),
                ...(withVideo.has(key)
                  ? [S.listItem().title('Video section (Instagram reels)').icon(ImagesIcon).child(reelsDoc())]
                  : []),
                ...(key === 'initiatives'
                  ? [S.listItem().title('Initiative pages: Education, Cleanliness, Environment, Mental Health').icon(ImagesIcon).child(S.documentTypeList('initiative').title('Initiative pages'))]
                  : []),
              ])
            )
          )
        )
      ),
      S.listItem().title('Instagram Reels (all pages)').icon(ImagesIcon).child(reelsDoc()),
      S.listItem().title('Success Stories — Cards').icon(UsersIcon).child(
        S.document().schemaType('successStoriesSettings').documentId('success-stories-settings').title('Success Stories — Cards')
      ),
      S.listItem().title('Before & After (Impact page)').icon(ComposeIcon).child(
        S.document().schemaType('beforeAfterSection').documentId('before-after-section').title('Before & After')
      ),
      S.listItem().title('Website-wide Settings').icon(CogIcon).child(
        S.document().schemaType('siteSettings').documentId('site-settings')
      ),
      S.listItem().title('Financial Reports').icon(DocumentIcon).child(S.documentTypeList('report').title('Reports')),
      S.divider(),
      S.listItem().title('Students & Volunteers').icon(UsersIcon).child(S.documentTypeList('volunteer').title('Students & Volunteers').defaultOrdering([{field: 'name', direction: 'asc'}])),
      S.listItem().title('Drives & Activities').icon(ChartUpwardIcon).child(S.documentTypeList('volunteerDrive').title('Drives & Activities').defaultOrdering([{field: 'date', direction: 'desc'}])),
      S.listItem().title('Hour Entries (audit log)').icon(DocumentIcon).child(S.documentTypeList('volunteerHourEntry').title('Hour Entries').defaultOrdering([{field: 'date', direction: 'desc'}])),
      S.listItem().title('Milestones & Badges').icon(StarIcon).child(
        S.document().schemaType('milestoneSettings').documentId('milestone-settings')
      ),
      S.listItem().title('Our Stars - Levels & Leaderboard').icon(ChartUpwardIcon).child(
        S.document().schemaType('starsSettings').documentId('stars-settings').title('Our Stars - Levels & Leaderboard')
      ),
    ])
}
