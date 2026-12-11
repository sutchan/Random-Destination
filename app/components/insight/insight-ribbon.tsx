// app/components/insight/insight-ribbon.tsx v3.6.0
"use client"

import * as React from "react"
import { cn } from "@/app/lib/utils"
import type { Translation } from "@/app/locales/en"
import type { InsightLevelKey, PoolPosition, RibbonCell } from "@/app/lib/insight"

interface InsightRibbonProps {
  t: Translation
  /** 色带单元格（按转盘配色铺开，命中格 isHit=true） */
  cells: RibbonCell[]
  /** 命中位次信息 */
  position: PoolPosition
  /** 当前层级 */
  level: InsightLevelKey
}

const LEVEL_LABEL_KEY: Record<InsightLevelKey, "insightLevelProvince" | "insightLevelCity" | "insightLevelCounty" | "insightLevelCustom"> = {
  province: "insightLevelProvince",
  city: "insightLevelCity",
  county: "insightLevelCounty",
  custom: "insightLevelCustom",
}

/**
 * 洞察数据带：把候选池可视化为一条色带，命中项以琥珀金高亮抬起，
 * 下方位次标尺用指针标出命中位置，强化"数据可视化表现力"。
 */
export function InsightRibbon({ t, cells, position, level }: InsightRibbonProps) {
  const hitCellIndex = React.useMemo(
    () => cells.findIndex(c => c.isHit),
    [cells]
  )

  if (cells.length === 0) return null

  return (
    <section id="insight-ribbon" aria-label={t.insightRibbonLabel} className="border-b border-hairline px-6 py-6 sm:px-8">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          {t.insightRibbonLabel}
        </h3>
        <span className="text-xs tabular-nums text-muted-foreground">
          {t.insightCandidates} {position.total}
        </span>
      </div>

      {/* 色带：命中格抬升 + 琥珀金，其余按扇区配色降饱和 */}
      <div className="mt-4 flex h-14 items-end gap-[3px]" role="presentation">
        {cells.map((cell, index) => (
          <div
            key={cell.key}
            className={cn(
              "flex-1 rounded-t-[3px] transition-all duration-300",
              cell.isHit
                ? "h-full bg-amber-accent shadow-[0_0_16px_-2px_hsl(var(--amber-accent)/0.8)]"
                : "h-1/2 opacity-45 hover:opacity-75"
            )}
            style={cell.isHit ? undefined : { backgroundColor: cell.color }}
          >
            {index === hitCellIndex && (
              <span className="sr-only">{t.insightHitCellLabel}</span>
            )}
          </div>
        ))}
      </div>

      {/* 位次标尺：指针指向命中比例位置 */}
      <div className="mt-2">
        <div className="relative h-4">
          <div className="absolute inset-x-0 top-1.5 h-px bg-hairline" />
          {position.rank > 0 && (
            <div
              className="absolute top-0 -translate-x-1/2 transition-all duration-500"
              style={{ left: `${position.ratio * 100}%` }}
            >
              <span className="block h-3 w-[2px] rounded-full bg-amber-accent" />
            </div>
          )}
        </div>
        <div className="flex items-baseline justify-between text-[0.6875rem] tabular-nums text-muted-foreground">
          <span>01</span>
          <span className="font-semibold text-foreground">
            {position.rank > 0
              ? `${t.insightRank} ${String(position.rank).padStart(2, "0")} / ${String(position.total).padStart(2, "0")}`
              : t.insightRankUnknown}
          </span>
          <span>{String(position.total).padStart(2, "0")}</span>
        </div>
      </div>

      {/* 指标网格：三个关键数据点 */}
      <dl className="mt-6 grid grid-cols-3 divide-x divide-hairline">
        <div className="pr-4">
          <dt className="text-[0.625rem] uppercase tracking-[0.16em] text-muted-foreground">
            {t.insightMetricCandidates}
          </dt>
          <dd className="mt-1 text-xl font-semibold tabular-nums text-foreground">
            {position.total}
          </dd>
        </div>
        <div className="px-4">
          <dt className="text-[0.625rem] uppercase tracking-[0.16em] text-muted-foreground">
            {t.insightMetricRank}
          </dt>
          <dd className="mt-1 text-xl font-semibold tabular-nums text-foreground">
            {position.rank > 0 ? `#${position.rank}` : "—"}
          </dd>
        </div>
        <div className="pl-4">
          <dt className="text-[0.625rem] uppercase tracking-[0.16em] text-muted-foreground">
            {t.insightMetricLevel}
          </dt>
          <dd className="mt-1 truncate text-xl font-semibold text-foreground">
            {t[LEVEL_LABEL_KEY[level]]}
          </dd>
        </div>
      </dl>
    </section>
  )
}
