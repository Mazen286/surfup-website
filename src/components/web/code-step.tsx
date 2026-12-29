"use client"

import { useEffect, useId, useRef, useState } from "react"
import { clsx } from "clsx"
import { wordsOf } from "@/lib/api"
import { FIELD, Section } from "./parts"

const LINK = "font-semibold text-sky-700 underline underline-offset-4 disabled:text-ocean-700 disabled:no-underline"
const WAIT_SECONDS = 30

interface CodeStepProps {
  email: string
  sentAt: number
  /** Throws when it isn't the right one */
  prove: (code: string) => Promise<void>
  onSendAgain: () => Promise<void>
  onOtherEmail: () => void
}

/** Six digits from their email, so nobody does this in somebody else's name */
export function CodeStep({ email, sentAt, prove, onSendAgain, onOtherEmail }: CodeStepProps) {
  const id = useId()
  const field = useRef<HTMLInputElement>(null)
  const [code, setCode] = useState("")
  const [problem, setProblem] = useState("")
  const [isChecking, setIsChecking] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const wait = Math.max(0, Math.ceil((sentAt + WAIT_SECONDS * 1000 - now) / 1000))

  useEffect(() => {
    if (!wait) return
    const timer = setTimeout(() => setNow(Date.now()), 1000)
    return () => clearTimeout(timer)
  }, [wait, now])

  const check = async (digits: string) => {
    setIsChecking(true)
    try {
      await prove(digits)
    } catch (error) {
      setProblem(wordsOf(error, "We couldn't check the code. Please try again."))
      setIsChecking(false)
      requestAnimationFrame(() => {
        field.current?.focus()
        field.current?.select()
      })
    }
  }

  const type = (text: string) => {
    const digits = text.replace(/\D/g, "").slice(0, 6)
    setCode(digits)
    setProblem("")
    if (digits.length === 6 && digits !== code) check(digits)
  }

  const sendAgain = async () => {
    setCode("")
    setProblem("")
    await onSendAgain()
    setNow(Date.now())
    field.current?.focus()
  }

  return (
    <Section title="Check your email">
      <p className="break-words text-ocean-700">
        We sent a code to <span className="font-semibold text-ocean-950">{email}</span>.{" "}
        <button type="button" onClick={onOtherEmail} className={LINK}>
          Change
        </button>
      </p>
      <label htmlFor={id} className="sr-only">
        Six-digit code
      </label>
      <input
        ref={field}
        id={id}
        autoFocus
        value={code}
        onChange={(e) => type(e.target.value)}
        disabled={isChecking}
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="000000"
        aria-invalid={!!problem || undefined}
        aria-describedby={problem ? `${id}-problem` : undefined}
        className={clsx(FIELD, "mt-5 block max-w-64 text-center text-3xl font-bold tabular-nums tracking-[0.3em] placeholder-slate-300", problem ? "border-red-700" : "border-slate-300")}
      />
      {problem && (
        <p id={`${id}-problem`} role="alert" className="mt-2 text-sm text-red-700">
          {problem}
        </p>
      )}
      <p className="mt-5 text-sm text-ocean-700">
        Nothing there? Look in your spam folder, or{" "}
        <button type="button" onClick={sendAgain} disabled={wait > 0 || isChecking} className={LINK}>
          {wait > 0 ? `send a new one in ${wait} s` : "send a new one"}
        </button>
        .
      </p>
    </Section>
  )
}
