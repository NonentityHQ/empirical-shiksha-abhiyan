import {createClient} from '@sanity/client'

const projectId = process.env.SANITY_STUDIO_PROJECT_ID
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'
const token = process.env.SANITY_API_TOKEN
const apiVersion = process.env.SANITY_STUDIO_API_VERSION || '2026-07-01'

if (!projectId || projectId === 'YOUR_PROJECT_ID' || !token) {
  throw new Error('Set SANITY_STUDIO_PROJECT_ID and SANITY_API_TOKEN in sanity-studio/.env before seeding.')
}

const client = createClient({projectId, dataset, apiVersion, useCdn: false, token})

const pages = [
  ['home', 'Home Page'], ['about', 'About Us'], ['initiatives', 'Our Initiatives'],
  ['impact', 'Impact'], ['gallery', 'Gallery'], ['success', 'Success Stories'],
  ['stars', 'Our Stars'], ['contact', 'Contact Us'], ['reports', 'Reports'],
]

for (const [pageKey, pageTitle] of pages) {
  await client.createIfNotExists({
    _id: `page-${pageKey}`,
    _type: 'pageContent',
    pageKey,
    pageTitle,
    published: true,
    sections: [],
  })
}

for (const area of ['shiksha', 'swachhata', 'paryavaran', 'swasthya', 'rally']) {
  await client.createIfNotExists({_id: `album-${area}`, _type: 'galleryAlbum', area, photos: []})
}

// Home page collage: one empty group per collage frame so the editor sees every
// slot ready to drop photos into. Empty photos = website keeps its built-in photos.
const COLLAGE_SLOTS = [
  'hero-main', 'hero-top-small', 'hero-top-mid', 'hero-lower-mid', 'hero-bottom',
  'featured-main', 'featured-education', 'featured-environment', 'featured-awareness', 'featured-clog-run',
  'about-main', 'about-top', 'about-bottom',
]

await client.createIfNotExists({
  _id: 'home-collage',
  _type: 'homeCollage',
  title: 'Home collage photos',
  visible: true,
  groups: COLLAGE_SLOTS.map((slot, i) => ({_key: `grp-${i}`, _type: 'collageGroup', slot, photos: []})),
})

await client.createIfNotExists({
  _id: 'site-settings',
  _type: 'siteSettings',
  organisationName: 'Empirical Shiksha Abhiyan Samiti',
  phone: '7400845669',
  email: 'empiricalshikshaabhiyan@gmail.com',
  homeMarqueeImages: [],
  aboutMarqueeImages: [],
  socialLinks: [
    {platform: 'youtube', handle: '@EmpiricalShikshaAbhiyan', url: 'https://www.youtube.com/@empiricalinstituteabhiyan'},
    {platform: 'instagram', handle: '@empirical_institute', url: 'https://www.instagram.com/empirical_institute/'},
  ],
})

await client.createIfNotExists({
  _id: 'before-after-section',
  _type: 'beforeAfterSection',
  visible: true,
  items: [], // empty = website shows its built-in sample until you add a pair in the Studio
})

await client.createIfNotExists({
  _id: 'milestone-settings',
  _type: 'milestoneSettings',
  title: 'Your service journey',
  milestones: [
    {hours: 25, name: 'Green Starter', shortName: 'First Step', icon: 'sprout', color: '#3A7D44'},
    {hours: 50, name: 'Active Volunteer', shortName: 'Active Volunteer', icon: 'users', color: '#1A7F78'},
    {hours: 100, name: 'Community Contributor', shortName: 'Community Contributor', icon: 'star', color: '#EE9B13'},
    {hours: 200, name: 'Impact Leader', shortName: 'Impact Leader', icon: 'trophy', color: '#D8501F'},
    {hours: 400, name: 'Changemaker', shortName: 'Changemaker', icon: 'crown', color: '#7A4A8E'},
  ],
})

await client.createIfNotExists({
  _id: 'stars-settings',
  _type: 'starsSettings',
  showLeaderboard: false, // ranking leaderboard stays OFF until you switch it on in the Studio
  showE2: false,
  foundersOnly: true,
  showE3: false,
  e1MinHours: 200,
  newMemberMonths: 3,
})

await client.createIfNotExists({
  _id: 'success-stories-settings',
  _type: 'successStoriesSettings',
  cards: [
    {name: 'Riya Patidar', role: 'Student', quote: 'Eklavya Batch ne meri padhai ko ek nayi direction di. Ab mujhe apne goals par confidence hai.', highlights: ['Eklavya Batch', '+32% in Academics', 'Became More Confident']},
    {name: 'Rahul Gite', role: 'Volunteer', quote: 'Swachhata drives mein hissa lekar mujhe samajh aaya ki chhote efforts bhi badlaav la sakte hain.', highlights: ['Swachhata Drives', 'Weekly Kund Cleanups', 'Inspired Many Peers']},
    {name: 'Aman Verma', role: 'Student', quote: 'Isse mere padhne aur sochne ka tareeka badal gaya. Discipline aur khud par vishwas dono mile.', highlights: ['Eklavya Batch', 'Better Study Habits', 'Self-Belief Grew']},
    {name: 'Jayram Malakar', role: 'Volunteer', badge: 'Co-Founder', quote: 'Jab students ke chehre par confidence dikhta hai, tab lagta hai ki hamari mehnat safal hui.', highlights: ['Community Action', 'Students Mentored', 'Real Change']},
  ],
})

console.log('Created missing page, site settings, before/after, milestone and success-story documents. Existing documents were left unchanged.')
