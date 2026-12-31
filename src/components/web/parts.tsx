"use client"

import { useId } from "react"
import { Loader2, type LucideIcon } from "lucide-react"
import { twMerge } from "tailwind-merge"

export function Section({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mt-9 first:mt-0">
      <div className="mb-3 flex min-h-8 items-center justify-between gap-3">
        <h2 tabIndex={-1} className="text-lg font-semibold text-ocean-950 outline-none">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

/** One choice out of several: Tab reaches the picked one, the arrow keys move between them. */
export function Choices({ label, ...rest }: React.ComponentProps<"div"> & { label: string }) {
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const way = ["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : ["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 0
    if (!way) return
    const open = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]:not(:disabled)"))
    const next = open.at((open.indexOf(document.activeElement as HTMLButtonElement) + way) % open.length)
    event.preventDefault()
    next?.focus()
    next?.click()
  }
  return <div role="radiogroup" aria-label={label} onKeyDown={onKeyDown} {...rest} />
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  kind?: "main" | "quiet"
  isBusy?: boolean
}

const BUTTON = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 py-3 text-base font-semibold transition-colors disabled:cursor-default"
const KINDS = {
  main: "bg-sky-700 text-white shadow-lg shadow-sky-900/15 hover:bg-sky-800 disabled:opacity-60",
  quiet: "border border-slate-300 bg-white text-ocean-950 hover:bg-slate-50 disabled:opacity-60",
}

export function Button({ kind = "main", isBusy, className, children, disabled, ...rest }: ButtonProps) {
  return (
    <button type="button" className={twMerge(BUTTON, KINDS[kind], className)} disabled={disabled || isBusy} aria-busy={isBusy || undefined} {...rest}>
      {isBusy && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}

/** Looks like a button, goes somewhere */
export function ButtonLink({ kind = "main", className, children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { kind?: keyof typeof KINDS }) {
  return (
    <a className={twMerge(BUTTON, KINDS[kind], className)} {...rest}>
      {children}
    </a>
  )
}

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  /** Under the field, until there's an error to show */
  hint?: string
  error?: string
}

export const FIELD =
  "w-full rounded-xl border bg-white px-4 py-3 text-base text-ocean-950 placeholder-slate-500 outline-none transition-colors focus:border-surf-500 focus:ring-2 focus:ring-surf-500/25 disabled:bg-slate-50"

export function Field({ label, hint, error, className, ...rest }: FieldProps) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ocean-950">
        {label}
      </label>
      <input
        id={id}
        className={twMerge(FIELD, error ? "border-red-700" : "border-slate-300")}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        {...rest}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ocean-700">
          {hint}
        </p>
      )}
    </div>
  )
}

/** Something they have to say yes to first */
export function Tick({ isOn, isMissing, missing, isBusy, onChange, children }: { isOn: boolean; isMissing: boolean; missing: string; isBusy: boolean; onChange: (isOn: boolean) => void; children: React.ReactNode }) {
  const id = useId()
  return (
    <div className="mt-5 flex gap-3">
      <input
        id={id}
        type="checkbox"
        checked={isOn}
        disabled={isBusy}
        onChange={(e) => onChange(e.target.checked)}
        aria-invalid={isMissing || undefined}
        aria-describedby={isMissing ? `${id}-missing` : undefined}
        className="mt-0.5 size-6 shrink-0 accent-sky-700"
      />
      <div>
        <label htmlFor={id} className="text-ocean-950">
          {children}
        </label>
        {isMissing && (
          <p id={`${id}-missing`} role="alert" className="mt-1 text-sm text-red-700">
            {missing}
          </p>
        )}
      </div>
    </div>
  )
}

export function InfoRow({ icon: Icon, text, detail }: { icon: LucideIcon; text: React.ReactNode; detail?: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <Icon className="mt-0.5 size-5 shrink-0 text-sky-700" aria-hidden="true" />
      <div className="min-w-0 break-words">
        <p className="font-medium text-ocean-950">{text}</p>
        {detail && <p className="text-sm text-ocean-700">{detail}</p>}
      </div>
    </li>
  )
}

/** Something didn't work, or needs a look: read out loud as it appears */
export function Notice({ title, children }: { title?: string; children?: React.ReactNode }) {
  return (
    <div role="alert" className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-ocean-950">
      {title && <p className="font-semibold">{title}</p>}
      {children && <div className={title ? "mt-0.5 text-sm" : "text-sm"}>{children}</div>}
    </div>
  )
}

export function Loading({ label }: { label: string }) {
  return (
    <div role="status" className="flex h-24 items-center justify-center">
      <Loader2 className="size-7 animate-spin text-sky-700" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  )
}

/** The whole page, when there's nothing to do on it */
export function PageMessage({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md px-6 py-16 text-center">
      <h1 className="text-2xl font-bold text-ocean-950">{title}</h1>
      {text && <p className="mt-2 text-ocean-700">{text}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  )
}
