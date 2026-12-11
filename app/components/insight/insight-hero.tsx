// app/components/insight/insight-hero.tsx v3.6.0
"use client"

import * as React from "react"
import { cn } from "@/app/lib/utils"
import { Heart, Sparkles, X } from "lucide-react"
import type { Translation } from "@/app/locales/en"

interface InsightHeroProps {
  t: Translation
  /** 本次抽中的目的地名称 */
  winner: string
  /** 已收藏列表 */
  favorites: string[]
  /** 层级路径（省 → 市 → 县），为空表示顶层 */
  path: string[]
  /** 当前层级在路径中的下标（0 = 顶层） */
  level: number
  /** 是否可继续下钻 */
  canDrillDown: boolean
  /** 关闭洞察面板 */
  onClose: () => void
  /** 切换收藏 */
  onToggleFavorite: () => void
  /** 继续下钻 */
  onDrillDown: () => void
}

/**
 * 洞察主视觉区：以超大字号承载结果名称，层级路径以「面包屑 + 进度刻度」呈现。
 * 视觉层次：结果名（最重）→ 层级路径 → 副标签（最轻）。
 */
export function InsightHero({
  t,
  winner,
  favorites,
  path,
  level,
  canDrillDown,
  onClose,
  onToggleFavorite,
  onDrillDown,
}: InsightHeroProps) {
  const isFavorited = React.useMemo(
    () => favorites.some(f => f === winner),
    [favorites, winner]
  )

  // 三级刻度：省级 / 市级 / 县级，已抵达层级以琥珀金实心标记
  const steps = React.useMemo(() => {
    const labels = [t.insightLevelProvince, t.insightLevelCity, t.insightLevelCounty]
    return labels.map((label, index) => ({
      label,
      state: index < level ? "done" : index === level ? "current" : "pending",
    }))
  }, [level, t])

  return (
    <header className="relative overflow-hidden bg-ink px-6 pb-8 pt-7 text-ink-foreground sm:px-8">
      {/* 背景装饰：琥珀金径向光晕 + 细网格，营造"仪表盘"质感 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "36px 36px",
          maskImage: "radial-gradient(120% 80% at 78% 0%, black 0%, transparent 72%)",
          WebkitMaskImage: "radial-gradient(120% 80% at 78% 0%, black 0%, transparent 72%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-amber-accent/25 blur-3xl"
      />

      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          {/* 眉标：结果标签 */}
          <div className="inline-flex items-center gap-2 rounded-full border border-ink-foreground/15 bg-ink-foreground/5 px-3 py-1">
            <Sparkles className="h-3.5 w-3.5 text-amber-accent" aria-hidden />
            <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em]">
              {t.spinResult}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              id="btn-favorite-winner"
              type="button"
              onClick={onToggleFavorite}
              aria-pressed={isFavorited}
              aria-label={isFavorited ? t.insightRemoveFavorite : t.insightAddFavorite}
              className={cn(
                "rounded-full p-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent",
                isFavorited
                  ? "text-amber-accent hover:bg-ink-foreground/10"
                  : "text-ink-foreground/55 hover:bg-ink-foreground/10 hover:text-ink-foreground"
              )}
            >
              <Heart
                className={cn("h-5 w-5 transition-transform", isFavorited && "scale-110 fill-current")}
                aria-hidden
              />
            </button>
            <button
              id="btn-close-winner"
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="rounded-full p-2 text-ink-foreground/55 transition-colors hover:bg-ink-foreground/10 hover:text-ink-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>

        {/* 目的地名称：视觉重心 */}
        <p className="mt-6 text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-ink-foreground/55">
          {t.destinySays}
        </p>
        <h2
          id="insight-result-name"
          className="mt-2 break-words text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl"
        >
          {winner}
        </h2>

        {/* 层级进度：面包屑 + 三级刻度 */}
        <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-3">
          <nav id="insight-breadcrumb" aria-label={t.insightHierarchyLabel} className="flex items-center gap-1.5">
            {path.length === 0 ? (
              <span className="text-sm text-ink-foreground/70">{t.insightLevelProvince}</span>
            ) : (
              path.map((name, index) => (
                <React.Fragment key={`${name}-${index}`}>
                  {index > 0 && (
                    <span aria-hidden className="text-ink-foreground/30">/</span>
                  )}
                  <span
                    className={cn(
                      "text-sm",
                      index === path.length - 1
                        ? "font-semibold text-ink-foreground"
                        : "text-ink-foreground/60"
                    )}
                  >
                    {name}
                  </span>
                </React.Fragment>
              ))
            )}
          </nav>

          {/* 三级刻度条 */}
          <ol className="flex items-center gap-1.5" aria-hidden>
            {steps.map((step, index) => (
              <li key={step.label} className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "block h-1.5 rounded-full transition-all duration-300",
                    step.state === "done" && "w-5 bg-amber-accent/70",
                    step.state === "current" && "w-8 bg-amber-accent",
                    step.state === "pending" && "w-4 bg-ink-foreground/20"
                  )}
                />
                {index < steps.length - 1 && (
                  <span className="block h-px w-3 bg-ink-foreground/15" />
                )}
              </li>
            ))}
          </ol>
        </div>

        {canDrillDown && (
          <button
            id="insight-drill-down"
            type="button"
            onClick={onDrillDown}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-accent px-5 py-2.5 text-sm font-semibold text-amber-accent-foreground transition-transform hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
          >
            {level === 0 ? t.insightDrillCity : t.insightDrillCounty}
          </button>
        )}
      </div>
    </header>
  )
}
