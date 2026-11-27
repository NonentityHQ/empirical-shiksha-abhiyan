import {defineField, defineType} from 'sanity'

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export const volunteer = defineType({
  name: 'volunteer',
  title: 'Student / Volunteer',
  type: 'document',
  groups: [
    {name: 'profile', title: 'Basic details', default: true},
    {name: 'public', title: 'Public profile'},
    {name: 'impact', title: 'Impact & achievements'},
  ],
  fields: [
    defineField({name: 'name', title: 'Full name', type: 'string', validation: (Rule) => Rule.required(), group: 'profile'}),
    defineField({name: 'slug', title: 'Profile link', type: 'slug', options: {source: 'name'}, group: 'profile'}),
    defineField({name: 'photo', title: 'Profile photo', type: 'image', options: {hotspot: true}, group: 'profile'}),
    defineField({name: 'category', title: 'Area of service', type: 'string', options: {list: [
      {title: 'Education', value: 'Education'}, {title: 'Environment', value: 'Environment'},
      {title: 'Cleanliness', value: 'Community'}, {title: 'Mental Health', value: 'Mental Health'}
    ]}, group: 'profile'}),
    defineField({name: 'role', title: 'Role / designation', type: 'string', group: 'profile'}),
    defineField({name: 'joinedAt', title: 'Joined on', type: 'date', group: 'profile'}),
    defineField({name: 'level', title: 'Level on Our Stars (E1 / E2 / E3)', type: 'string',
      description: 'E1 = most active contributors, E2 = contributors with fewer hours, E3 = newly joined. Leave on Automatic and the website decides from total hours and the joining date (rules are in "Our Stars - Levels & Leaderboard"). Pick a level here only to override it for this person.',
      options: {list: [
        {title: 'Automatic (recommended)', value: 'auto'},
        {title: 'E1 - Top contributors', value: 'E1'},
        {title: 'E2 - Active contributors', value: 'E2'},
        {title: 'E3 - New members', value: 'E3'},
      ], layout: 'radio'}, initialValue: 'auto', group: 'profile'}),
    defineField({
      name: 'pastHours',
      title: 'Hours done BEFORE this website (month by month)',
      type: 'array',
      group: 'profile',
      description: 'Optional. For work this person already did before the website existed: add one row per month (e.g. March 2025 = 12 hours). These hours are added to the total automatically and shown in the monthly chart and streak. Do NOT repeat the same hours later in "Bulk Student Hours" or "Hour Entries".',
      of: [{
        type: 'object',
        name: 'pastMonth',
        fields: [
          {name: 'year', title: 'Year', type: 'number', initialValue: new Date().getFullYear(), validation: (Rule: any) => Rule.required().integer().min(2000).max(2100)},
          {name: 'month', title: 'Month', type: 'number', options: {layout: 'dropdown', list: MONTH_NAMES.map((t, i) => ({title: t, value: i + 1}))}, validation: (Rule: any) => Rule.required()},
          {name: 'hours', title: 'Hours done in that month', type: 'number', validation: (Rule: any) => Rule.required().min(0.25).max(744)},
        ],
        preview: {
          select: {year: 'year', month: 'month', hours: 'hours'},
          prepare: ({year, month, hours}: any) => ({title: `${MONTH_NAMES[(Number(month) || 1) - 1]} ${year ?? ''}`, subtitle: `${hours ?? 0} hours`}),
        },
      }],
      validation: (Rule) => Rule.custom((rows: any) => {
        const seen = new Set<string>()
        for (const r of rows || []) {
          const k = `${r?.year}-${r?.month}`
          if (seen.has(k)) return 'The same month is added twice. Combine it into one row.'
          seen.add(k)
        }
        return true
      }),
    }),
    defineField({name: 'active', title: 'Active volunteer', type: 'boolean', initialValue: true, group: 'profile'}),
    defineField({name: 'showPublicly', title: 'Show this person on Our Stars page', type: 'boolean', initialValue: false, group: 'public'}),
    defineField({name: 'bio', title: 'Short introduction', type: 'text', rows: 4, group: 'public'}),
    defineField({name: 'quote', title: 'Personal quote', type: 'text', rows: 2, group: 'public'}),
    defineField({name: 'targetHours', title: 'Annual / profile target hours', description: 'This is only the TARGET (default 144). Hours a student has actually given are NOT typed here: use the "Bulk Student Hours" tab in the top bar (or "Hour Entries" in the menu). Total hours = sum of all hour entries.', type: 'number', initialValue: 144, validation: (Rule) => Rule.min(0), group: 'public'}),
    defineField({name: 'publicImpact', title: 'Impact numbers shown on profile', type: 'array', of: [{type: 'object', fields: [
      {name: 'label', title: 'Label', type: 'string'}, {name: 'value', title: 'Value', type: 'string'}
    ]}], group: 'impact'}),
    defineField({name: 'badges', title: 'Achievements / badges', type: 'array', of: [{type: 'object', fields: [
      {name: 'name', title: 'Achievement name', type: 'string'}, {name: 'icon', title: 'Icon name', description: 'One of: star, trophy, crown, leaf, tree, sprout, recycle, broom, book, heart, users, bolt, flame, shield, target, bulb, drop, brain', type: 'string'}
    ]}], group: 'impact'}),
  ],
  preview: {select: {title: 'name', subtitle: 'role', media: 'photo'}, prepare({title, subtitle, media}) {return {title, subtitle: subtitle || 'Student / Volunteer', media}}},
})

export const volunteerDrive = defineType({
  name: 'volunteerDrive',
  title: 'Drive / Activity',
  type: 'document',
  fields: [
    defineField({name: 'title', title: 'Drive / activity name', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'date', title: 'Date of drive', type: 'date', validation: (Rule) => Rule.required()}),
    defineField({name: 'defaultHours', title: 'Hours per selected student', type: 'number', validation: (Rule) => Rule.required().min(0.25).max(24)}),
    defineField({name: 'notes', title: 'What did the team do?', type: 'text', rows: 3}),
    defineField({name: 'status', title: 'Processing status', type: 'string', options: {list: ['processing','complete','needs attention'].map((x) => ({title: x, value: x}))}, initialValue: 'processing', readOnly: true}),
    defineField({name: 'participantCount', title: 'Number of students', type: 'number', readOnly: true}),
    defineField({name: 'totalHours', title: 'Total hours added', type: 'number', readOnly: true}),
  ],
  preview: {select: {title: 'title', subtitle: 'date'}, prepare({title, subtitle}) {return {title, subtitle: subtitle || 'Drive'}}},
})

export const volunteerHourEntry = defineType({
  name: 'volunteerHourEntry',
  title: 'Student hour entry',
  type: 'document',
  fields: [
    defineField({name: 'volunteer', title: 'Student / Volunteer', type: 'reference', to: [{type: 'volunteer'}], validation: (Rule) => Rule.required()}),
    defineField({name: 'drive', title: 'Drive / activity', type: 'reference', to: [{type: 'volunteerDrive'}], validation: (Rule) => Rule.required()}),
    defineField({name: 'date', title: 'Activity date', type: 'date', validation: (Rule) => Rule.required()}),
    defineField({name: 'activityTitle', title: 'Activity name', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'hours', title: 'Hours added', type: 'number', validation: (Rule) => Rule.required().min(-24).max(24).custom((value) => value === 0 ? 'Hours cannot be zero.' : true)}),
    defineField({name: 'entryType', title: 'Entry type', type: 'string', options: {list: [
      {title: 'Hours added', value: 'add'}, {title: 'Correction / adjustment', value: 'adjustment'}
    ]}, initialValue: 'add'}),
    defineField({name: 'reason', title: 'Reason (required for correction)', type: 'string', validation: (Rule) => Rule.custom((value, context) => (context.document as any)?.entryType === 'adjustment' && !value ? 'Please explain this correction.' : true)}),
  ],
  preview: {select: {title: 'activityTitle', subtitle: 'date', volunteer: 'volunteer.name'}, prepare({title, subtitle, volunteer}) {return {title: title || 'Hours entry', subtitle: `${volunteer || 'Volunteer'} · ${subtitle || ''}`}}},
})

export const milestoneSettings = defineType({
  name: 'milestoneSettings',
  title: 'Milestones & badges',
  type: 'document',
  fields: [
    defineField({name: 'title', title: 'Heading shown on website', type: 'string', initialValue: 'Your service journey'}),
    defineField({name: 'milestones', title: 'Milestones (drag to reorder)', type: 'array', of: [{type: 'object', fields: [
      {name: 'hours', title: 'Hours required', type: 'number', validation: (Rule: any) => Rule.required().min(1)},
      {name: 'name', title: 'Milestone name', type: 'string', validation: (Rule: any) => Rule.required()},
      {name: 'shortName', title: 'Short label', type: 'string'},
      {name: 'description', title: 'What this achievement means', type: 'text', rows: 2},
      {name: 'icon', title: 'Icon name', type: 'string'},
      {name: 'badgeImage', title: 'Badge image (optional)', type: 'image'},
      {name: 'color', title: 'Badge colour (hex)', type: 'string'},
    ]}]})
  ],
  preview: {prepare: () => ({title: 'Milestones & badges', subtitle: 'Change hour thresholds, names, descriptions and badge images'})},
})

export const starsSettings = defineType({
  name: 'starsSettings',
  title: 'Our Stars - Levels & Leaderboard',
  type: 'document',
  fields: [
    defineField({name: 'showLeaderboard', title: 'Show the ranking Leaderboard on Our Stars', type: 'boolean', initialValue: false,
      description: 'OFF by default. When ON, the old Top-5 ranking (by hours) appears under the E1 / E2 / E3 levels on the Our Stars page and on every profile page.'}),
    defineField({name: 'foundersOnly', title: 'Show only the two founders for now', type: 'boolean', initialValue: true,
      description: 'ON = show Rahul Gite and Jayram Malakar only. Turn OFF when you want all published candidates to appear.'}),
    defineField({name: 'showE2', title: 'Show E2 candidates on the website', type: 'boolean', initialValue: false,
      description: 'OFF = visitors see E1 only. Turn ON when you are ready to publish E2.'}),
    defineField({name: 'showE3', title: 'Show E3 candidates on the website', type: 'boolean', initialValue: false,
      description: 'OFF = visitors see E1 only. Turn ON when you are ready to publish E3.'}),
    defineField({name: 'e1MinHours', title: 'E1 starts from (total hours)', type: 'number', initialValue: 200, validation: (Rule) => Rule.min(0),
      description: 'A person with at least this many total hours is E1, otherwise E2 (unless they are new).'}),
    defineField({name: 'newMemberMonths', title: 'Counted as "newly joined" (E3) for how many months', type: 'number', initialValue: 3, validation: (Rule) => Rule.min(0).max(24),
      description: 'Anyone whose "Joined on" date is within this many months is E3.'}),
  ],
  preview: {prepare: () => ({title: 'Our Stars - Levels & Leaderboard', subtitle: 'E1 / E2 / E3 rules and the ranking leaderboard switch'})},
})
