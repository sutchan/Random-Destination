// app/components/insight/insight-placeholder.tsx v3.6.0
"use client"

import * as React from "react"
import { Compass } from "lucide-react"
import type { Translation } from "@/app/locales/en"

interface InsightPlaceholderProps {
  t: Translation
  /** 当前层级的候选项数量 */
  candidateCount: number
}

/**
 * 洞察区空闲态：抽签前占据右栏，保持版式平衡并说明下一步动作。
 * 与洞察面板共用深墨视觉语言，避免出现"空洞"。
 */
export function InsightPlaceholder({ t, candidateCount }: InsightPlaceholderProps) {
  return (
    <div
      id="insight-placeholder"
      className="relative flex h-full min-h-[16rem] flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-hairline bg-ink px-8 py-12 text-center text-ink-foreground"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "36px 36px",
          maskImage: "radial-gradient(90% 70% at 50% 50%, black 0%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(90% 70% at 50% 50%, black 0%, transparent 75%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-accent/10 blur-3xl"
      />

      <div className="relative">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-ink-foreground/15 bg-ink-foreground/5">
          <Compass className="h-6 w-6 text-amber-accent" aria-hidden />
        </span>
        <h2 className="mt-5 text-lg font-semibold tracking-tight">{t.insightIdleTitle}</h2>
        <p className="mx-auto mt-2 max-w-[26ch] text-sm leading-relaxed text-ink-foreground/60">
          {t.insightIdleDesc}
        </p>
        <p className="mt-5 text-[0.6875rem] uppercase tracking-[0.18em] text-ink-foreground/40">
          {t.insightIdleCandidates} {candidateCount}
        </p>
      </div>
    </div>
  )
}
