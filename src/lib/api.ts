// Our server, for the pages where somebody does something

const API = process.env.NEXT_PUBLIC_SURFUP_API ?? "https://surfup.azurewebsites.net"

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code?: number) {
    super(message)
  }
}

export async function ask<T>(path: string, body: object): Promise<T> {
  const res = await fetch(`${API}/api/v1/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
  if (res.ok) return res.json()
  const problem = await res.json().catch(() => ({}))
  throw new ApiError(typeof problem.error === "string" ? problem.error : "", res.status, problem.code)
}

/** What went wrong, in the words of the server when it has some */
export const wordsOf = (error: unknown, otherwise = "It didn't go through. Check your connection and try again.") =>
  (error instanceof ApiError && error.message) || otherwise

export interface LegalText {
  version: string
  /** HTML */
  content: string
}

/** Never from a cache: they accept the version they read */
export async function getLegalText(type: "terms" | "privacy-policy" | "liability-waiver"): Promise<LegalText> {
  const res = await fetch(`${API}/api/v1/legal/${type}`, { cache: "no-store" })
  if (!res.ok) throw new ApiError("", res.status)
  const { version, content } = (await res.json()) as LegalText
  return { version, content }
}
