import { useState } from "react"
import type { RideProof } from "@/lib/ride"

/** How far they are. This tab keeps it: a phone loads the page again when they come back from their email. */
export interface Draft {
  link: string
  email: string
  /** When the code went out */
  sentAt?: number
  proof?: RideProof
  firstName: string
  lastName: string
  phone: string
  month: string
  day: string
  year: string
}

const KEY = "surfup-ride"
const EMPTY = { email: "", firstName: "", lastName: "", phone: "", month: "", day: "", year: "" }

export function useDraft(link: string) {
  const [draft, setDraft] = useState<Draft>(() => {
    try {
      const kept = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Draft | null
      if (kept?.link === link) return { ...EMPTY, ...kept }
    } catch {
      // Not kept, or this browser keeps nothing
    }
    return { ...EMPTY, link }
  })

  const change = (next: Partial<Draft>) =>
    setDraft((before) => {
      const after = { ...before, ...next }
      try {
        sessionStorage.setItem(KEY, JSON.stringify(after))
      } catch {
        // Then it's gone when the page loads again
      }
      return after
    })

  /** Nobody after them on this phone finds their details here */
  const forget = () => {
    try {
      sessionStorage.removeItem(KEY)
    } catch {
      // Nothing was kept
    }
  }

  return [draft, change, forget] as const
}
