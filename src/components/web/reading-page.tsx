import { useEffect, useId, useRef, useState, type MouseEvent } from "react"
import { clsx } from "clsx"
import { ArrowDownCircle, CheckCircle, X } from "lucide-react"
import type { LegalText } from "@/lib/api"
import { Button, Loading } from "./parts"

/** A link in it opens beside this page: what they typed would be gone */
function openOutside(event: MouseEvent) {
  const link = (event.target as Element).closest("a")
  if (!link || !/^https?:/.test(link.href)) return
  event.preventDefault()
  window.open(link.href, "_blank", "noopener,noreferrer")
}

const WORDS =
  "text-ocean-700 leading-relaxed break-words [&_h1]:text-lg [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-bold [&_h3]:font-bold [&_h4]:font-bold [&_h1]:mt-5 [&_h2]:mt-5 [&_h3]:mt-4 [&_h4]:mt-4 [&_a]:font-medium [&_a]:text-sky-700 [&_a]:underline [&_blockquote]:mt-3 [&_blockquote]:border-l-4 [&_blockquote]:border-slate-300 [&_blockquote]:pl-4 [&_blockquote]:italic [&_hr]:my-4 [&_hr]:border-slate-300 [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mt-3 [&_strong]:text-ocean-950 [&_ul]:list-disc [&_ul]:pl-5 [&>:first-child]:mt-0"

interface ReadingPageProps {
  name: string
  text: LegalText | null
  hasFailed: boolean
  readAgain: () => void
  /** Only for what has to be accepted */
  accept?: () => void
  /** On the button, when it isn't only for them: "I accept for myself and Leo" */
  acceptLabel?: string
  isDone?: boolean
  onClose: () => void
}

/** One text over the whole page. A waiver's "I accept" opens up at the end of it, as in the app. */
export function ReadingPage({ name, text, hasFailed, isDone, accept, acceptLabel = "I accept", readAgain, onClose }: ReadingPageProps) {
  const id = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const page = useRef<HTMLDivElement>(null)
  const end = useRef<HTMLDivElement>(null)
  // Which one they got to the end of. A newer one starts over.
  const [readTo, setReadTo] = useState<string | null>(null)
  const version = text?.version
  const isAtEnd = !!version && readTo === version
  // Only reading it: nothing to accept, or done already
  const isOpen = !accept || isDone

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])

  useEffect(() => {
    if (!version || !end.current) return
    page.current?.focus({ preventScroll: true })
    const watcher = new IntersectionObserver(([seen]) => seen.isIntersecting && setReadTo(version), { root: page.current })
    watcher.observe(end.current)
    return () => watcher.disconnect()
  }, [version])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-name`}
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-full max-w-none flex-col bg-white text-ocean-950 open:flex sm:m-auto sm:h-[min(46rem,calc(100dvh-4rem))] sm:w-[min(42rem,calc(100vw-4rem))] sm:rounded-2xl sm:shadow-2xl backdrop:bg-ocean-950/60"
    >
      <div className="flex items-start gap-3 border-b border-slate-200 pb-3 pl-5 pr-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="min-w-0 flex-1 break-words py-1.5">
          <h2 id={`${id}-name`} className="text-lg font-bold">
            {name}
          </h2>
          {text && <p className="text-sm text-ocean-700">Version {text.version}</p>}
        </div>
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-slate-100">
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      {hasFailed ? (
        <div className="flex-1 px-5 py-6">
          <p role="alert" className="text-ocean-700">
            It didn&apos;t load. Check your connection and try again.
          </p>
          <Button kind="quiet" className="mt-4" onClick={readAgain}>
            Try again
          </Button>
        </div>
      ) : !text ? (
        <div className="flex-1">
          <Loading label={`Getting the ${name}`} />
        </div>
      ) : (
        <>
          <div ref={page} tabIndex={0} role="region" aria-labelledby={`${id}-name`} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-surf-500">
            {/* Ours is written in Tower. The server cleaned a school's when it was saved. */}
            <div className={WORDS} dangerouslySetInnerHTML={{ __html: text.content }} onClick={openOutside} />
            <div ref={end} className="h-px" />
          </div>
          <div className="border-t border-slate-200 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
            {!isOpen && (
              <p id={`${id}-hint`} role="status" className={clsx("mb-3 flex items-center justify-center gap-2 text-sm font-medium", isAtEnd ? "text-emerald-700" : "text-amber-800")}>
                {isAtEnd ? <CheckCircle className="size-4 shrink-0" aria-hidden="true" /> : <ArrowDownCircle className="size-4 shrink-0" aria-hidden="true" />}
                {isAtEnd ? "You've read it all" : "Scroll to the bottom to continue"}
              </p>
            )}
            <Button
              className="w-full"
              disabled={!isOpen && !isAtEnd}
              aria-describedby={isOpen ? undefined : `${id}-hint`}
              onClick={() => {
                accept?.()
                dialog.current?.close()
              }}
            >
              {isOpen ? "Done" : acceptLabel}
            </Button>
          </div>
        </>
      )}
    </dialog>
  )
}
