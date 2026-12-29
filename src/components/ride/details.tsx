"use client"

import { useCallback, useEffect, useId, useState } from "react"
import { clsx } from "clsx"
import { CheckCircle, ChevronRight, FileText } from "lucide-react"
import { getLegalText, type LegalText } from "@/lib/api"
import { Button, Field, Section, Tick } from "@/components/web/parts"
import { ReadingPage } from "@/components/web/reading-page"
import { ageOn, birthDateOf, confirmRide, isPhone, type RideProof } from "@/lib/ride"
import type { Draft } from "./draft"

const ADULT = 18
const LINK = "font-semibold text-sky-700 underline underline-offset-4"

const NAMES = { "liability-waiver": "Liability waiver", terms: "Terms & conditions", "privacy-policy": "Privacy policy" }
type Kind = keyof typeof NAMES

/** One of our texts, asked for as soon as it's needed */
function useText(kind: Kind, isNeeded: boolean) {
  const [round, setRound] = useState(0)
  const [text, setText] = useState<LegalText | null>(null)
  const [hasFailed, setHasFailed] = useState(false)

  useEffect(() => {
    if (!isNeeded) return
    let isOver = false
    getLegalText(kind).then(
      (found) => !isOver && setText(found),
      () => !isOver && setHasFailed(true),
    )
    return () => {
      isOver = true
    }
  }, [kind, isNeeded, round])

  const readAgain = useCallback(() => {
    setHasFailed(false)
    setText(null)
    setRound((before) => before + 1)
  }, [])
  return { text, hasFailed, readAgain }
}

interface DetailsProps {
  draft: Draft
  proof: RideProof
  onChange: (change: Partial<Draft>) => void
  onRefused: (error: unknown) => void
  onReady: (firstName: string) => void
}

/** What their account doesn't know yet, and the waiver. Whoever rode before only presses the button. */
export function Details({ draft, proof, onChange, onRefused, onReady }: DetailsProps) {
  const birthDateId = useId()
  const [isChecked, setIsChecked] = useState(false)
  const [isAgreed, setIsAgreed] = useState(false)
  const [isBusy, setIsBusy] = useState(false)
  const [reading, setReading] = useState<Kind | null>(null)
  const [accepted, setAccepted] = useState<string | null>(null)

  const texts = {
    "liability-waiver": useText("liability-waiver", !!proof.waiverVersion),
    terms: useText("terms", !!proof.termsVersion),
    "privacy-policy": useText("privacy-policy", !!proof.privacyVersion),
  }
  const waiver = texts["liability-waiver"].text
  const hasWaiver = !proof.waiverVersion || (!!waiver && accepted === waiver.version)
  const links = (["terms", "privacy-policy"] as const).filter((kind) => (kind === "terms" ? proof.termsVersion : proof.privacyVersion))

  const needsName = !proof.firstName || !proof.lastName
  const birthDate = birthDateOf(draft.month, draft.day, draft.year)
  const age = birthDate ? ageOn(new Date(), birthDate) : -1
  const birthDateProblem = age < 0 || age > 110 ? "Add your birth date" : age < ADULT ? "You have to be 18 or older. For someone younger, a parent or guardian adds them in the SurfUp app." : ""

  const isDone =
    (!needsName || (!!draft.firstName.trim() && !!draft.lastName.trim())) &&
    (!proof.needsPhone || isPhone(draft.phone)) &&
    (!proof.needsBirthDate || !birthDateProblem) &&
    hasWaiver &&
    (links.length === 0 || isAgreed)

  const showMissing = () => {
    setIsChecked(true)
    requestAnimationFrame(() => {
      const first = document.querySelector<HTMLElement>("#ride [aria-invalid], #ride [data-missing]")
      first?.focus({ preventScroll: true })
      first?.scrollIntoView({ block: "center" })
    })
  }

  const confirm = async () => {
    if (!isDone) return showMissing()
    // Nobody agrees to something that didn't load: it opens and says so
    const unloaded = links.find((kind) => !texts[kind].text)
    if (unloaded) return setReading(unloaded)
    setIsBusy(true)
    try {
      const yes = await confirmRide({
        link: draft.link,
        pass: proof.pass,
        ...(needsName && { firstName: draft.firstName.trim(), lastName: draft.lastName.trim() }),
        ...(proof.needsPhone && { phone: draft.phone.trim() }),
        ...(proof.needsBirthDate && { birthDate: birthDate! }),
        ...(proof.termsVersion && { termsVersion: texts.terms.text!.version }),
        ...(proof.privacyVersion && { privacyVersion: texts["privacy-policy"].text!.version }),
        ...(proof.waiverVersion && { waiverVersion: waiver!.version }),
      })
      onReady(yes.firstName)
    } catch (error) {
      setIsBusy(false)
      setAccepted(null)
      setIsAgreed(false)
      Object.values(texts).forEach((item) => item.readAgain())
      onRefused(error)
    }
  }

  const hasDetails = needsName || proof.needsPhone || proof.needsBirthDate

  return (
    <>
      {hasDetails && (
        <Section title="About you">
          <div className="grid gap-4 sm:grid-cols-2">
            {needsName && (
              <>
                <Field label="First name" value={draft.firstName} onChange={(e) => onChange({ firstName: e.target.value })} autoComplete="given-name" maxLength={32} disabled={isBusy} error={isChecked && !draft.firstName.trim() ? "Add your first name" : ""} />
                <Field label="Last name" value={draft.lastName} onChange={(e) => onChange({ lastName: e.target.value })} autoComplete="family-name" maxLength={32} disabled={isBusy} error={isChecked && !draft.lastName.trim() ? "Add your last name" : ""} />
              </>
            )}
            {proof.needsPhone && (
              <Field className="sm:col-span-2" label="Phone" type="tel" value={draft.phone} onChange={(e) => onChange({ phone: e.target.value })} autoComplete="tel" maxLength={32} disabled={isBusy} error={isChecked && !isPhone(draft.phone) ? "Add your phone number. Outside the US, start with + and the country code." : ""} />
            )}
          </div>
          {proof.needsBirthDate && (
            <fieldset className="mt-4" aria-describedby={isChecked && birthDateProblem ? birthDateId : undefined}>
              <legend className="mb-1.5 text-sm font-medium text-ocean-950">Birth date</legend>
              <div className="grid grid-cols-[1fr_1fr_1.4fr] gap-3">
                {(
                  [
                    ["month", "Month", "MM", 2],
                    ["day", "Day", "DD", 2],
                    ["year", "Year", "YYYY", 4],
                  ] as const
                ).map(([part, label, placeholder, length]) => (
                  <Field
                    key={part}
                    label={label}
                    value={draft[part]}
                    onChange={(e) => onChange({ [part]: e.target.value.replace(/\D/g, "") })}
                    inputMode="numeric"
                    autoComplete={`bday-${part}`}
                    placeholder={placeholder}
                    maxLength={length}
                    disabled={isBusy}
                    aria-invalid={(isChecked && !!birthDateProblem) || undefined}
                    className={clsx(isChecked && birthDateProblem && "[&_input]:border-red-700", "[&_label]:font-normal [&_label]:text-ocean-700")}
                  />
                ))}
              </div>
              {isChecked && birthDateProblem && (
                <p id={birthDateId} role="alert" className="mt-1.5 text-sm text-red-700">
                  {birthDateProblem}
                </p>
              )}
            </fieldset>
          )}
        </Section>
      )}

      {proof.waiverVersion && (
        <Section title="Waiver">
          <button
            type="button"
            onClick={() => setReading("liability-waiver")}
            disabled={isBusy}
            data-missing={(isChecked && !hasWaiver) || undefined}
            className={clsx("flex min-h-16 w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors hover:border-ocean-950", isChecked && !hasWaiver ? "border-red-700" : "border-slate-300")}
          >
            {hasWaiver ? <CheckCircle className="size-6 shrink-0 text-emerald-700" aria-hidden="true" /> : <FileText className="size-6 shrink-0 text-sky-700" aria-hidden="true" />}
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-ocean-950">Liability waiver</span>
              <span className="block text-sm text-ocean-700">{hasWaiver ? "Accepted" : "Read it to the end and accept"}</span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-ocean-700" aria-hidden="true" />
          </button>
          {isChecked && !hasWaiver && <p className="mt-1.5 text-sm text-red-700">Read the waiver to the end first.</p>}
        </Section>
      )}

      {links.length > 0 && (
        <Tick isOn={isAgreed} isMissing={isChecked && !isAgreed} missing="Tick this to go on." isBusy={isBusy} onChange={setIsAgreed}>
          I agree to the{" "}
          {links.map((kind, index) => (
            <span key={kind}>
              {index > 0 && " and "}
              <button
                type="button"
                onClick={(event) => {
                  // The label around it would tick the box
                  event.preventDefault()
                  setReading(kind)
                }}
                className={LINK}
              >
                {NAMES[kind].toLowerCase()}
              </button>
            </span>
          ))}
          .
        </Tick>
      )}

      <Button className="mt-7 w-full" onClick={confirm} isBusy={isBusy}>
        {isBusy ? "One moment" : "I'm ready to ride"}
      </Button>
      {hasDetails && <p className="mt-3 text-center text-sm text-ocean-700">This makes your own SurfUp account.</p>}

      {reading && (
        <ReadingPage
          name={NAMES[reading]}
          {...texts[reading]}
          isDone={reading === "liability-waiver" && hasWaiver}
          accept={reading === "liability-waiver" ? () => setAccepted(waiver?.version ?? null) : undefined}
          onClose={() => setReading(null)}
        />
      )}
    </>
  )
}
