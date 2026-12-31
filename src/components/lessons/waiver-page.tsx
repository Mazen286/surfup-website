"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { clsx } from "clsx"
import { Calendar, Check, CheckCircle, MapPin, Users } from "lucide-react"
import { ApiError, wordsOf } from "@/lib/api"
import { clockRange, dayLabel, openWaiver, signWaiver, WAIVER_CODE, type Signer, type Signing } from "@/lib/lessons"
import { Button, Choices, Field, InfoRow, Loading, Notice, PageMessage, Section, Tick } from "@/components/web/parts"
import { ReadingPage } from "@/components/web/reading-page"

const isFullName = (name: string) => name.trim().split(/\s+/).length > 1

/** A school's waiver, for everybody who comes with somebody else's booking. Whoever booked sends them the link. */
export default function WaiverPage() {
  const [link] = useState(() => window.location.hash.slice(1))
  const [signing, setSigning] = useState<Signing | null>(null)
  const [state, setState] = useState<"loading" | "gone" | "failed" | "ready">(link ? "loading" : "gone")

  useEffect(() => {
    // The link of another lesson, opened in this same tab
    const again = () => window.location.reload()
    window.addEventListener("hashchange", again)
    return () => window.removeEventListener("hashchange", again)
  }, [])

  const load = useCallback(
    () =>
      openWaiver(link).then(
        (found) => {
          setSigning(found)
          setState("ready")
          return found
        },
        (error) => {
          setState(error instanceof ApiError && error.status === 404 ? "gone" : "failed")
          return null
        },
      ),
    [link],
  )

  const isAsked = useRef(false)
  useEffect(() => {
    if (!link || isAsked.current) return
    isAsked.current = true
    load()
  }, [link, load])

  if (state === "loading") return <Loading label="Getting the waiver" />
  if (state === "failed") {
    return (
      <PageMessage title="The waiver didn't load" text="Check your connection and try again.">
        <Button
          onClick={() => {
            setState("loading")
            load()
          }}
        >
          Try again
        </Button>
      </PageMessage>
    )
  }
  if (state === "gone" || !signing) return <PageMessage title="This link doesn't work any more" text="The lesson is over or cancelled, or a part of the link is missing. Ask whoever sent it to you." />
  return <Sign link={link} signing={signing} onAnswer={setSigning} onReadAgain={load} />
}

interface SignProps {
  link: string
  signing: Signing
  onAnswer: (signing: Signing) => void
  onReadAgain: () => Promise<Signing | null>
}

function Sign({ link, signing, onAnswer, onReadAgain }: SignProps) {
  const { people, school, waiver } = signing
  const open = people.filter((person) => !person.hasAccepted)
  const [picked, setPicked] = useState<number | null>(null)
  const [fullName, setFullName] = useState("")
  const [isGuardian, setIsGuardian] = useState(false)
  const [isChecked, setIsChecked] = useState(false)
  const [isReading, setIsReading] = useState(false)
  const [isBusy, setIsBusy] = useState(false)
  const [problem, setProblem] = useState("")
  const [done, setDone] = useState<Signer | null>(null)
  const top = useRef<HTMLHeadingElement>(null)
  // Nobody to pick when only one is left
  const person = open.find((item) => item.number === picked) ?? (open.length === 1 ? open[0] : null)

  const goUp = () => {
    top.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const pick = (number: number) => {
    setPicked(number)
    setIsGuardian(false)
  }

  const read = () => {
    if (person && isFullName(fullName) && (!person.isChild || isGuardian)) return setIsReading(true)
    setIsChecked(true)
    requestAnimationFrame(() => {
      const first = document.querySelector<HTMLElement>("#sign [aria-invalid], #sign [data-missing]")
      first?.focus({ preventScroll: true })
      first?.scrollIntoView({ block: "center" })
    })
  }

  const accept = async () => {
    if (!person) return
    setIsBusy(true)
    setProblem("")
    try {
      onAnswer(await signWaiver({ link, person: person.number, fullName, isGuardian: person.isChild && isGuardian, waiverId: waiver.id }))
      setDone(person)
      setPicked(null)
      setIsGuardian(false)
      setIsChecked(false)
    } catch (error) {
      setDone(null)
      setProblem(wordsOf(error))
      // The school wrote a new one in the meantime, or the lesson was cancelled
      if (error instanceof ApiError && (error.code === WAIVER_CODE || error.status === 404)) {
        await onReadAgain()
        if (error.code === WAIVER_CODE) setProblem(`${school} has a new waiver. Please read that one.`)
      }
    } finally {
      setIsBusy(false)
      goUp()
    }
  }

  return (
    <div className="mx-auto max-w-xl px-5 pb-20 pt-8" id="sign">
      <h1 ref={top} tabIndex={-1} className="text-3xl font-bold text-ocean-950 outline-none">
        {open.length === 0 ? "Everyone's done" : done ? `${done.name} is done` : "Before your surf lesson"}
      </h1>
      <p className="mb-6 mt-1 text-ocean-700">
        {open.length === 0
          ? "The waiver is accepted for everyone in this lesson. See you in the water."
          : done
            ? "See you in the water. The others still have to accept it, here or on their own phone."
            : `${school} needs everyone in the lesson to accept its waiver.`}
      </p>

      {problem && <Notice title="That's not accepted yet">{problem}</Notice>}

      <ul className="grid gap-4 rounded-2xl border border-slate-200 p-5">
        <InfoRow icon={Calendar} text={dayLabel(signing.date)} detail={clockRange(signing.startsAt, signing.endsAt)} />
        <InfoRow icon={Users} text={signing.title} detail={school} />
        <InfoRow icon={MapPin} text={signing.place} />
      </ul>

      <div className="mt-9">
        <Section title={open.length > 0 ? "Who is this for?" : "Who's coming"}>
          <Choices label="Who is this for?" className="grid gap-2">
            {people.map((item) => {
              const { number, name, isChild, hasAccepted } = item
              const isPicked = item === person
              const isMissing = isChecked && !person && !hasAccepted
              if (hasAccepted) {
                return (
                  <p key={number} className="flex min-h-14 items-center gap-3 px-4 py-2 text-ocean-700">
                    <CheckCircle className="size-6 shrink-0 text-emerald-700" aria-hidden="true" />
                    <span className="min-w-0 flex-1 break-words">{name}</span>
                    <span className="shrink-0 text-sm">Accepted</span>
                  </p>
                )
              }
              return (
                <button
                  key={number}
                  type="button"
                  role="radio"
                  aria-checked={isPicked}
                  tabIndex={isPicked || (!person && item === open[0]) ? 0 : -1}
                  data-missing={isMissing || undefined}
                  disabled={isBusy}
                  onClick={() => pick(number)}
                  className={clsx(
                    "flex min-h-14 items-center gap-3 rounded-2xl border px-4 py-2 text-left transition-colors",
                    isPicked ? "border-ocean-950 bg-slate-50 ring-1 ring-ocean-950" : isMissing ? "border-red-700" : "border-slate-300 hover:border-ocean-950",
                  )}
                >
                  <span className={clsx("grid size-6 shrink-0 place-items-center rounded-full border", isPicked ? "border-ocean-950 bg-ocean-950 text-white" : "border-slate-400")} aria-hidden="true">
                    {isPicked && <Check className="size-4" />}
                  </span>
                  <span className="min-w-0 flex-1 break-words">
                    <span className="block font-medium text-ocean-950">{name}</span>
                    {isChild && <span className="block text-sm text-ocean-700">A parent or guardian accepts</span>}
                  </span>
                </button>
              )
            })}
          </Choices>
          {isChecked && !person && <p className="mt-2 text-sm text-red-700">Pick who this is for.</p>}
        </Section>

        {open.length > 0 && (
          <Section title={person?.isChild ? "Parent or guardian" : "You"}>
            <Field
              label="Your first and last name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              autoComplete="name"
              maxLength={80}
              disabled={isBusy}
              error={isChecked && !isFullName(fullName) ? "Type your first and last name" : ""}
            />
            {person?.isChild && (
              <Tick isOn={isGuardian} isMissing={isChecked && !isGuardian} missing="Only a parent or guardian can accept for a child." isBusy={isBusy} onChange={setIsGuardian}>
                {`I'm the parent or guardian of ${person.name}.`}
              </Tick>
            )}
            <Button className="mt-6 w-full" onClick={read} isBusy={isBusy}>
              {isBusy ? "One moment" : "Read the waiver"}
            </Button>
          </Section>
        )}
      </div>

      {isReading && person && (
        <ReadingPage
          name={`Waiver from ${school}`}
          text={{ version: `${waiver.number}`, content: waiver.content }}
          hasFailed={false}
          readAgain={() => {}}
          acceptLabel={person.isChild ? `I accept for ${person.name}` : undefined}
          isDone={false}
          accept={accept}
          onClose={() => setIsReading(false)}
        />
      )}
    </div>
  )
}
