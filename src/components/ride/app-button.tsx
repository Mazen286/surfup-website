"use client"

import { useEffect, useState } from "react"
import { ButtonLink } from "@/components/web/parts"
import { appLinkOf } from "@/lib/ride"

/** For a friend who's signed in to the app already. Only on phones and tablets. */
export function AppButton({ link }: { link: string }) {
  const [isPressed, setIsPressed] = useState(false)
  const [isStillHere, setIsStillHere] = useState(false)

  useEffect(() => {
    if (!isPressed) return
    const timer = setTimeout(() => setIsStillHere(true), 1500)
    return () => clearTimeout(timer)
  }, [isPressed])

  return (
    <div className="mt-3 hidden pointer-coarse:block">
      <ButtonLink kind="quiet" href={appLinkOf(link)} onClick={() => setIsPressed(true)} className="w-full">
        I have the SurfUp app
      </ButtonLink>
      <p role="status" className="mt-3 text-center text-sm text-balance text-ocean-700">
        {isStillHere && "Nothing in the app? Update it, or go on here with your email."}
      </p>
    </div>
  )
}
