// A surf lesson's waiver, on the page behind the link that is sent around. The day and the hours are
// where the school is, so nothing here goes through the visitor's clock.

import { ask } from "./api"

/** Somebody who's in the lesson, on the page behind the link that is sent around */
export interface Signer {
  number: number
  name: string
  /** A parent or guardian accepts for them */
  isChild: boolean
  hasAccepted: boolean
}

export interface Signing {
  school: string
  image?: string | null
  title: string
  date: string
  startsAt: number
  endsAt: number
  place: string
  people: Signer[]
  waiver: { id: string; number: number; content: string }
}

/** The school has another waiver by now */
export const WAIVER_CODE = 15043

/** The page for everybody else in a booking: the lesson, who still has to accept, and the waiver */
export const openWaiver = (link: string) => ask<Signing>("lessons/web/waiver", { link })

/** For one person: an adult for themselves, a parent or guardian for a child. Pressing twice is fine. */
export const signWaiver = (signing: { link: string; person: number; fullName: string; isGuardian: boolean; waiverId: string }) => ask<Signing>("lessons/web/waiver/accept", signing)

/** "9 AM", "9:30 AM", always on one line */
export function clock(minutes: number) {
  const hour = Math.floor(minutes / 60) % 24
  const minute = minutes % 60
  return `${hour % 12 || 12}${minute ? `:${String(minute).padStart(2, "0")}` : ""}\u00a0${hour < 12 ? "AM" : "PM"}`
}

/** "9 – 11 AM", "11 AM – 1 PM" */
export function clockRange(startsAt: number, endsAt: number) {
  const [start, end] = [clock(startsAt), clock(endsAt)]
  return `${start.slice(-2) === end.slice(-2) ? start.slice(0, -3) : start} – ${end}`
}

/** "Tue, Dec 29" */
export function dayLabel(date: string) {
  const [year, month, day] = date.slice(0, 10).split("-").map(Number)
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" })
}
