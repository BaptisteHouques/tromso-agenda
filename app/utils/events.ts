import programmes from '~/data/events.json'
import places from '~/data/venues.json'

export const filterOptions = {
  types: ['music', 'theatre', 'comedy', 'nightlife', 'film', 'festival', 'art', 'sport', 'market', 'workshop', 'quiz', 'social'],
  venue: ['bar', 'club', 'theatre', 'concertHall', 'cinema', 'gallery', 'library', 'cafe', 'church', 'outdoor', 'community', 'other'],
  time: ['morning', 'afternoon', 'evening', 'night'],
  languages: ['en', 'nb', 'any', 'other'],
  area: ['centre', 'south', 'kroken', 'valley'],
  audience: ['family', 'kids', 'adult', 'over18'],
  access: ['wheelchair', 'toilet', 'hearing'],
  setting: ['inside', 'outside'],
  admission: ['drop', 'ticket'],
}
export type FilterKey = keyof typeof filterOptions
export const filterKeys = Object.keys(filterOptions) as FilterKey[]
export type Filters = Record<FilterKey, string[]> & {
  free: boolean
  min: number | ''
  max: number | ''
  search: string
}

export function emptyFilters(): Filters {
  return {
    types: [], venue: [], time: [], languages: [], area: [], audience: [],
    access: [], setting: [], admission: [], free: false, min: '', max: '', search: '',
  }
}

export const photoCredits: Record<string, string> = {
  comedy: 'English Comedy Nights',
  concert: 'Best Arctic',
  race: 'Vegard Stien',
  bridge: 'Vegard Stien',
  walk: 'Vegard Stien',
  swim: 'Vegard Stien',
  pub: 'Vegard Stien',
  ski: 'Rebecca Skoog',
  gallery: 'Tord Karlsen / Nordnorsk Reiseliv',
  cafe: 'Tord Karlsen / Nordnorsk Reiseliv',
  food: 'Mathallen',
  town: 'Trude Ottesen',
  aurora: 'Vegard Stien',
  tromso: 'Martin Andersen / Nordnorsk Reiseliv',
  fjord: 'Vegard Stien',
  whale: 'Kari Schibevaag',
}

function normalise(text: string) {
  return text.toLowerCase().replaceAll('ø', 'o').replaceAll('æ', 'ae')
    .normalize('NFD').replace(/\p{M}/gu, '')
}

const catalogue = programmes.map(event => {
  const venue = places[event.venue as keyof typeof places]
  const [hours, minutes] = event.time.split(':').map(Number)
  const start = hours! * 60 + minutes!
  const search = normalise([event.title.en, event.title.nb, venue.name, event.organiser].join(' '))
  const time = start < 360 || start >= 1320 ? 'night'
    : start < 720 ? 'morning' : start < 1080 ? 'afternoon' : 'evening'
  return { ...event, venue, start, end: start + event.duration, search, timeSlot: time }
}).sort((a, b) => a.start - b.start)

export type Programme = typeof catalogue[number]
export type Session = { day: number, event: Programme }
export type AgendaDay = { day: number, events: Programme[] }

export function agendaFor(days: number[], filters: Filters): AgendaDay[] {
  const terms = normalise(filters.search.trim()).split(/\s+/)
  const matches = (options: string[], value: string) => !options.length || options.includes(value)
  const results = catalogue.filter(event =>
    terms.every(term => event.search.includes(term)) &&
    (!filters.free || event.price === 0) &&
    (filters.min === '' || event.price >= filters.min) &&
    (filters.max === '' || event.price <= filters.max) &&
    (!filters.types.length || event.types.some(type => filters.types.includes(type))) &&
    (!filters.languages.length || event.languages.some(lang => filters.languages.includes(lang))) &&
    (!filters.audience.length || event.audience.some(group => filters.audience.includes(group))) &&
    filters.access.every(item => (event.venue.access as string[]).includes(item)) &&
    matches(filters.venue, event.venue.type) &&
    matches(filters.area, event.venue.area) &&
    matches(filters.admission, event.admission) &&
    matches(filters.setting, event.venue.type === 'outdoor' ? 'outside' : 'inside') &&
    matches(filters.time, event.timeSlot),
  )

  return days.map(day => {
    const weekday = dayDate(day).getUTCDay()
    return { day, events: results.filter(event => event.weekdays.includes(weekday)) }
  })
}

export function sessionStatus(day: number, event: Programme, now: Clock) {
  const elapsed = (now.day - day) * 1440 + now.minutes
  if (elapsed >= event.end) return 'ended'
  return elapsed >= event.start ? 'live' : 'upcoming'
}
