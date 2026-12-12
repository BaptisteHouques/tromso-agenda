// A day is a calendar date, counted from 1970-01-01. UTC arithmetic keeps
// adjacent dates one day apart even when the clocks change in Norway.
const dayMs = 86_400_000
export const dayDate = (day: number) => new Date(day * dayMs)
export const dayNumber = (year: number, month: number, date: number) =>
  Date.UTC(year, month, date) / dayMs

export function monthStart(day: number, offset = 0) {
  const date = dayDate(day)
  return dayNumber(date.getUTCFullYear(), date.getUTCMonth() + offset, 1)
}

export function formatDate(day: number, locale: string, options: Intl.DateTimeFormatOptions) {
  return dayDate(day).toLocaleDateString(locale === 'nb' ? 'nb-NO' : 'en-GB', {
    ...options,
    timeZone: 'UTC',
  })
}

export function fullDate(day: number, locale: string) {
  const label = formatDate(day, locale, { weekday: 'long', month: 'long', day: 'numeric' })
  return label[0]!.toUpperCase() + label.slice(1)
}

export function shortWeekday(day: number, locale: string) {
  return formatDate(day, locale, { weekday: 'short' }).replace('.', '')
}

export function dateRange(start: number, end: number, locale: string) {
  const from = dayDate(start)
  const to = dayDate(end)
  const sameYear = from.getUTCFullYear() === to.getUTCFullYear()
  const sameMonth = sameYear && from.getUTCMonth() === to.getUTCMonth()
  const last = formatDate(end, locale, { day: 'numeric', month: 'long', year: 'numeric' })
  if (start === end) return last
  if (sameMonth) return from.getUTCDate() + '–' + last
  const first = formatDate(start, locale, { day: 'numeric', month: 'short', year: sameYear ? undefined : 'numeric' })
  return first + ' – ' + formatDate(end, locale, { day: 'numeric', month: 'short', year: 'numeric' })
}

const osloClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Oslo', year: 'numeric', month: 'numeric', day: 'numeric',
  hourCycle: 'h23', hour: '2-digit', minute: '2-digit',
})

export function localClock() {
  const parts = Object.fromEntries(osloClock.formatToParts(new Date()).map(p => [p.type, Number(p.value)]))
  return {
    day: dayNumber(parts.year!, parts.month! - 1, parts.day!),
    minutes: parts.hour! * 60 + parts.minute!,
  }
}

export function clockLabel(minutes: number) {
  const hours = Math.floor(minutes / 60) % 24
  return String(hours).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0')
}

export type Clock = ReturnType<typeof localClock>
export type Period = { start: number, end: number }
