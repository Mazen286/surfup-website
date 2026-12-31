"use client"

import dynamic from "next/dynamic"
import { Loading } from "@/components/web/parts"

// It reads what its address knows, so there's nothing to draw on the server
export const WaiverPage = dynamic(() => import("./waiver-page"), { ssr: false, loading: () => <Loading label="Getting the waiver" /> })
