// app/components/insight/insight-panel.tsx v3.6.0
"use client"

import * as React from "react"
import { cn } from "@/app/lib/utils"
import { InsightHero } from "@/app/components/insight/insight-hero"
import { InsightRibbon } from "@/app/components/insight/insight-ribbon"
import { InsightBrief } from "@/app/components/insight/insight-brief"
import {
  buildSegmentRibbon,
  computePoolPosition,
  resolveInsightLevel,
} from "@/app/lib/insight"
import { SEGMENT_COLORS } from "@/app/lib/wheel-math"
import type { Translation } from "@/app/locales/en"

interface InsightPanelProps {
  t: Translation
  /** 本次抽中的目的地名称 */
  winner: string
  /** 当前层级候选列表（用于色带与位次计算） */
  candidates: string[]
  /** 命中项在 candidates 中的下标；-1 表示未命中 */
  hitIndex: number
  /** 层级路径（省 → 市 → 县） */
  path: string[]
  /** 是否为预设行政区划列表（决定层级语义） */
  isPreset: boolean
  /** 收藏列表 */
  favorites: string[]
  /** 切换收藏 */
  toggleFavorite: (item: string) => void
  /** 是否可继续下钻 */
  canDrillDown: boolean
  /** 是否正在生成 AI 简介 */
  isLoadingDetails: boolean
  /** AI 简介 */
  destinationDetails: { intro: string; link: string } | null
  /** 错误信息 */
  error: string | null
  /** 重试 AI 简介 */
  onRetry: () => void
  /** 关闭面板 */
  onClose: () => void
  /** 继续下钻 */
  onDrillDown: () => void
}

/**
 * 洞察面板：抽签结果的完整呈现。
 * 三段式层次 —— 主视觉（Hero）/ 数据带（Ribbon）/ AI 洞察（Brief）。
 * 桌面端左侧主视觉 + 右侧数据与洞察，移动端纵向堆叠。
 */
export const InsightPanel = React.memo(function InsightPanel({
  t,
  winner,
  candidates,
  hitIndex,
  path,
  isPreset,
  favorites,
  toggleFavorite,
  canDrillDown,
  isLoadingDetails,
  destinationDetails,
  error,
  onRetry,
  onClose,
  onDrillDown,
}: InsightPanelProps) {
  const level = React.useMemo(
    () => resolveInsightLevel(path, isPreset),
    [path, isPreset]
  )

  const cells = React.useMemo(
    () => buildSegmentRibbon(candidates.length, hitIndex, SEGMENT_COLORS),
    [candidates.length, hitIndex]
  )

  const position = React.useMemo(
    () => computePoolPosition(hitIndex, candidates.length),
    [hitIndex, candidates.length]
  )

  const handleToggleFavorite = React.useCallback(() => {
    toggleFavorite(winner)
  }, [toggleFavorite, winner])

  return (
    <article
      id="winner-card"
      aria-live="polite"
      className={cn(
        "w-full overflow-hidden rounded-2xl border border-hairline bg-card",
        "shadow-[0_24px_60px_-24px_hsl(var(--ink)/0.28)]"
      )}
    >
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <InsightHero
          t={t}
          winner={winner}
          favorites={favorites}
          path={path}
          level={level.depth}
          canDrillDown={canDrillDown}
          onClose={onClose}
          onToggleFavorite={handleToggleFavorite}
          onDrillDown={onDrillDown}
        />

        <div className="flex flex-col bg-card">
          <InsightRibbon t={t} cells={cells} position={position} level={level.key} />
          <div className="mt-auto">
            <InsightBrief
              t={t}
              isLoading={isLoadingDetails}
              error={error}
              destinationDetails={destinationDetails}
              onRetry={onRetry}
            />
          </div>
        </div>
      </div>
    </article>
  )
})
