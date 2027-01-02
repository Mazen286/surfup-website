"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { ApiError, wordsOf } from "@/lib/api"
import { CodeStep } from "@/components/web/code-step"
import { StoreButtons } from "@/components/download/store-buttons"
import { Button, Field, Loading, Notice, PageMessage, Section } from "@/components/web/parts"
import { DOCUMENTS_CODE, openRide, PASS_OVER_CODE, proveRideEmail, sendRideCode } from "@/lib/ride"
import { AppButton } from "./app-button"
import { Details } from "./details"
import { useDraft } from "./draft"

/** Not on the renter's phone, and not for somebody the app sent here */
const isMine = () => window.location.pathname === "/ride"

const isEmail = (email: string) => /^\S+@\S+\.\S+$/.test(email.trim())

const INTRO = {
  email: () => "Two minutes, and nothing to pay here.",
  code: () => "Two minutes, and nothing to pay here.",
  details: (name?: string | null) => (name ? `Welcome back, ${name}.` : "Almost there."),
}

/** For whoever gets a link from a friend who rents them a board */
export default function RidePage() {
  const [link] = useState(() => window.location.hash.slice(1))
  const [state, setState] = useState<"loading" | "gone" | "failed" | "ready">(link ? "loading" : "gone")
  const [renter, setRenter] = useState("Your friend")

  useEffect(() => {
    // Another friend's link, opened in this same tab
    const again = () => window.location.reload()
    window.addEventListener("hashchange", again)
    return () => window.removeEventListener("hashchange", again)
  }, [])

  const load = useCallback(
    () =>
      openRide(link).then(
        (ride) => {
          if (ride.renter) setRenter(ride.renter)
          setState("ready")
        },
        (error) => setState(error instanceof ApiError && error.status === 404 ? "gone" : "failed"),
      ),
    [link],
  )

  const isAsked = useRef(false)
  useEffect(() => {
    if (!link || isAsked.current) return
    isAsked.current = true
    load()
  }, [link, load])

  if (state === "loading") return <Loading label="Getting your friend's rental" />
  if (state === "failed") {
    return (
      <PageMessage title="The page didn't load" text="Check your connection and try again.">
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
  if (state === "gone") return <PageMessage title="This link doesn't work any more" text="A link is good for a day. Ask your friend for a new one." />
  return <Steps link={link} renter={renter} onGone={() => setState("gone")} />
}

function Steps({ link, renter, onGone }: { link: string; renter: string; onGone: () => void }) {
  const [draft, change, forget] = useDraft(link)
  const [isChecked, setIsChecked] = useState(false)
  const [isBusy, setIsBusy] = useState(false)
  const [problem, setProblem] = useState("")
  const [ready, setReady] = useState<{ name: string; email: string } | null>(null)
  const top = useRef<HTMLHeadingElement>(null)
  const email = draft.email.trim()
  const step = draft.proof ? "details" : draft.sentAt ? "code" : "email"

  const shown = ready ? "ready" : step
  const last = useRef(shown)
  useEffect(() => {
    if (last.current === shown) return
    last.current = shown
    window.scrollTo({ top: 0 })
    // The code has a field of its own that takes over
    if (shown !== "code") top.current?.focus({ preventScroll: true })
  }, [shown])

  const isGone = (error: unknown) => error instanceof ApiError && error.status === 404

  const send = async () => {
    setIsChecked(true)
    if (!isEmail(email)) return document.querySelector<HTMLElement>("#ride [aria-invalid]")?.focus()
    setIsBusy(true)
    setProblem("")
    try {
      await sendRideCode(link, email)
      change({ sentAt: Date.now() })
    } catch (error) {
      if (isGone(error)) return onGone()
      setProblem(wordsOf(error))
    } finally {
      setIsBusy(false)
    }
  }

  const prove = async (code: string) => {
    try {
      const proof = await proveRideEmail(link, email, code)
      setProblem("")
      change({ proof })
    } catch (error) {
      if (isGone(error)) return onGone()
      throw error
    }
  }

  const onRefused = (error: unknown) => {
    if (isGone(error)) return onGone()
    setProblem(wordsOf(error))
    const code = error instanceof ApiError ? error.code : undefined
    if (code === PASS_OVER_CODE) change({ proof: undefined, sentAt: undefined })
    // The server doesn't say which one is new: they see all three
    if (code === DOCUMENTS_CODE && draft.proof) change({ proof: { ...draft.proof, termsVersion: "new", privacyVersion: "new", waiverVersion: "new" } })
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  if (ready) {
    return (
      <div className="mx-auto max-w-md px-5 pb-20 pt-8 text-center">
        <Image src="/images/ride/ready.png" alt="" width={660} height={660} sizes="224px" className="mx-auto size-56" priority />
        <h1 ref={top} tabIndex={-1} className="mt-6 break-words text-3xl font-bold text-ocean-950 outline-none">{`You're ready, ${ready.name}!`}</h1>
        <p className="mt-2 break-words text-lg text-ocean-700">{`${renter} can unlock your board now.`}</p>
        {isMine() && (
          <section className="mt-14">
            <h2 className="text-xl font-bold text-ocean-950">See your ride in the app</h2>
            {/* Another address, also through Apple or Google, makes a second account without this ride */}
            <p className="mt-1 break-words text-ocean-700">
              Sign in with <span className="font-semibold text-ocean-950">{ready.email}</span>.
            </p>
            <p className="text-balance text-ocean-700">No password yet? Tap &ldquo;Forgot password&rdquo; there.</p>
            <StoreButtons isOnlyMine className="mt-4 justify-center gap-3" />
          </section>
        )}
      </div>
    )
  }

  return (
    <div id="ride" className="mx-auto max-w-xl px-5 pb-20 pt-8">
      <div className="mb-7 flex items-center gap-4">
        <Image src="/images/ride/board.png" alt="" width={390} height={390} sizes="112px" className="size-24 shrink-0 sm:size-28" priority />
        <div className="min-w-0">
          <h1 ref={top} tabIndex={-1} className="break-words text-2xl font-bold text-balance text-ocean-950 outline-none sm:text-3xl">{`${renter} is getting you a board`}</h1>
          <p className="mt-1 break-words text-ocean-700">{INTRO[step](draft.proof?.firstName)}</p>
        </div>
      </div>

      {problem && <Notice>{problem}</Notice>}

      {step === "email" && (
        <Section title="Your email">
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              send()
            }}
          >
            <Field
              label="We send you a code"
              hint="Have a SurfUp account? Use its email."
              type="email"
              value={draft.email}
              onChange={(event) => change({ email: event.target.value })}
              autoComplete="email"
              maxLength={256}
              disabled={isBusy}
              error={isChecked && !isEmail(email) ? "Add your email address" : ""}
            />
            <Button type="submit" className="mt-6 w-full" isBusy={isBusy}>
              Send the code
            </Button>
          </form>
          {isMine() && <AppButton link={link} />}
        </Section>
      )}

      {step === "code" && <CodeStep email={email} sentAt={draft.sentAt!} prove={prove} onSendAgain={send} onOtherEmail={() => change({ sentAt: undefined })} />}

      {step === "details" && (
        <Details
          draft={draft}
          proof={draft.proof!}
          onChange={change}
          onRefused={onRefused}
          onReady={(firstName) => {
            setReady({ name: firstName, email })
            forget()
          }}
        />
      )}
    </div>
  )
}
