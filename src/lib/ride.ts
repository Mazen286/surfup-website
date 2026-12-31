// A friend of whoever rents a board says yes, on their own account

import { ask } from "./api"

export const PASS_OVER_CODE = 16003
/** A newer version of something they accept came out */
export const DOCUMENTS_CODE = 16016

export interface RideProof {
  /** Stands for their email address, for two hours */
  pass: string
  email: string
  /** What their account knows already. Null: to be typed. */
  firstName: string | null
  lastName: string | null
  needsPhone: boolean
  needsBirthDate: boolean
  /** The versions they still have to accept. Null: done before. */
  termsVersion: string | null
  privacyVersion: string | null
  waiverVersion: string | null
}

export interface RideYes {
  link: string
  pass: string
  firstName?: string
  lastName?: string
  phone?: string
  /** "1995-06-07" */
  birthDate?: string
  termsVersion?: string
  privacyVersion?: string
  waiverVersion?: string
}

/** The same step in the app, for whoever is signed in there. Only for a press: without the app, the browser shows an error. */
export const appLinkOf = (link: string) => `surfup://ride?link=${encodeURIComponent(link)}`

/** Whose link it is: a first name, when they gave one */
export const openRide = (link: string) => ask<{ renter: string | null }>("ride/open", { link })

export const sendRideCode = (link: string, email: string) => ask<{ minutes: number }>("ride/code", { link, email })

export const proveRideEmail = (link: string, email: string, code: string) => ask<RideProof>("ride/proof", { link, email, code })

export const confirmRide = (yes: RideYes) => ask<{ renter: string | null; firstName: string }>("ride/confirm", yes)

const MONTH_DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

/** "1995-06-07" out of what was typed, or null when there is no such day */
export function birthDateOf(month: string, day: string, year: string) {
  const [m, d, y] = [Number(month), Number(day), Number(year)]
  if (!/^\d{4}$/.test(year) || !(m >= 1 && m <= 12) || !(d >= 1 && d <= MONTH_DAYS[m - 1])) return null
  if (m === 2 && d === 29 && new Date(Date.UTC(y, 1, 29)).getUTCMonth() !== 1) return null
  return `${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`
}

/** On this day, where they are */
export function ageOn(today: Date, birthDate: string) {
  const [year, month, day] = birthDate.split("-").map(Number)
  const hadBirthday = today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() >= day)
  return today.getFullYear() - year - (hadBirthday ? 0 : 1)
}

/** Ten digits in the US, or a number with + and the country in front */
export function isPhone(phone: string) {
  const digits = phone.replace(/\D/g, "")
  return /^[\d\s+().-]*$/.test(phone) && (phone.trim().startsWith("+") ? digits.length >= 8 && digits.length <= 15 : digits.length === 10 || (digits.length === 11 && digits[0] === "1"))
}
