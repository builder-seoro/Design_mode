import type { ReactNode } from "react"

export type Control =
  | { key: string; label?: string; kind: "seg"; options: [string, string][] }
  | { key: string; label?: string; kind: "slider"; min: number; max: number; step: number; unit?: string }
  | { key: string; label?: string; kind: "switch" }

export type Prop = { name: string; type: string; def: string; desc: string }

/** One documented part. The page is built from a list of these. */
export type Entry = {
  slug: string
  name: string
  category: "Components" | "Motion"
  description: string
  keywords: string
  defaults: Record<string, any>
  controls: Control[]
  props: Prop[]
  rules: string[]
  install: string
  deps: Record<string, string>
  files: { path: string; lang: string; code: string }[]
  usage: (s: Record<string, any>) => string
  Demo: (p: { s: Record<string, any> }) => ReactNode
  hint?: string
  promptTask: string
  promptAfter: string
  foot: string
}
