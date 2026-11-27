import {richText, imageWithAlt, section, marqueeItem, impactStat} from './objects'
import {pageContent, siteSettings, initiative, report} from './pages'
import {beforeAfterItem, beforeAfterSection} from './impact'
import {reelsSection, reelBlock} from './reels'
import {volunteer, volunteerDrive, volunteerHourEntry, milestoneSettings, starsSettings} from './volunteers'
import {successStoriesSettings} from './successStories'

export const schemaTypes = [
  richText, imageWithAlt, section, marqueeItem, impactStat,
  pageContent, siteSettings, initiative, report,
  beforeAfterItem, beforeAfterSection,
  reelsSection, reelBlock, successStoriesSettings,
  volunteer, volunteerDrive, volunteerHourEntry, milestoneSettings, starsSettings,
]