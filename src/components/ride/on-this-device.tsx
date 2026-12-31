"use client"

import dynamic from "next/dynamic"
import { Loading } from "@/components/web/parts"

// It reads what this tab and its address know, so there's nothing to draw on the server
export const RidePage = dynamic(() => import("./ride-page"), { ssr: false, loading: () => <Loading label="Getting your friend's rental" /> })
