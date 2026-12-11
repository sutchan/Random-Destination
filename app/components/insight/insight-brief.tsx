// app/components/insight/insight-brief.tsx v3.6.0
"use client"

import * as React from "react"
import { cn } from "@/app/lib/utils"
import { ExternalLink, Loader2, RotateCcw, Sparkles } from "lucide-react"
import type { Translation } from "@/app/locales/en"

interface InsightBriefProps {
  t: Translation
  /** 是否正在生成 */
  isLoading: boolean
  /** 错误信息 */
  error: string | null
  /** AI 生成的简介与链接 */
  destinationDetails: { intro: string; link: string } | null
  /** 重试回调 */
  onRetry: () => void
}

/**
 * AI 洞察区：加载 / 错误 / 内容 三态。
 * 加载态用骨架屏（而非假进度条），避免误导用户进度。
 */
export function InsightBrief({
  t,
  isLoading,
  error,
  destinationDetails,
  onRetry,
}: InsightBriefProps) {
  return (
    <section id="insight-brief" aria-label={t.insightBriefLabel} className="px-6 py-6 sm:px-8">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-amber-accent" aria-hidden />
        <h3 className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          {t.insightBriefLabel}
        </h3>
      </div>

      {error ? (
        <div
          id="insight-brief-error"
          role="alert"
          className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 p-4"
        >
          <p className="text-sm leading-relaxed text-destructive">{error}</p>
          <button
            id="btn-retry-insight"
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-destructive/40 px-3 py-1.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            {t.retry}
          </button>
        </div>
      ) : isLoading ? (
        <div id="insight-brief-loading" className="mt-4 space-y-2.5" aria-live="polite">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-accent" aria-hidden />
            {t.aiThinking}
          </p>
          <div className="space-y-2 pt-1">
            <div className="h-3 w-full animate-pulse rounded-full bg-muted" />
            <div className="h-3 w-[85%] animate-pulse rounded-full bg-muted" />
            <div className="h-3 w-[62%] animate-pulse rounded-full bg-muted" />
          </div>
        </div>
      ) : destinationDetails ? (
        <div id="insight-brief-content" className="mt-4">
          <p className="text-sm leading-[1.75] text-foreground/85">{destinationDetails.intro}</p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <a
              id="btn-view-details"
              href={destinationDetails.link}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-ink-foreground",
                "transition-transform hover:scale-[1.02] active:scale-[0.98]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent focus-visible:ring-offset-2"
              )}
            >
              {t.viewDetails}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
            <span className="text-[0.6875rem] text-muted-foreground">{t.aiPowered}</span>
          </div>
        </div>
      ) : null}
    </section>
  )
}
