// app/page.tsx v3.7.0
"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { Wheel } from "@/app/components/wheel"
import { AppHeader } from "@/app/components/app-header"
import { useDestination } from "@/app/hooks/use-destination"
import { CHINA_REGIONS } from "@/app/lib/china-data"
import { VERSION_LABEL } from "@/app/lib/version"
import { Button } from "@/app/components/ui/button"
import { ChevronRight, RotateCcw } from "lucide-react"
import en from "@/app/locales/en"
import zhCN from "@/app/locales/zh-CN"

// bundle-dynamic-imports: Lazy load heavy components to reduce initial bundle size
const SettingsSheet = dynamic(() => import("@/app/components/settings-sheet").then(m => ({ default: m.SettingsSheet })), {
  ssr: false,
})
const InsightPanel = dynamic(() => import("@/app/components/insight/insight-panel").then(m => ({ default: m.InsightPanel })), {
  ssr: false,
  loading: () => (
    <div className="h-64 w-full animate-pulse rounded-2xl border border-hairline bg-muted/30" />
  ),
})
const InsightPlaceholder = dynamic(() => import("@/app/components/insight/insight-placeholder").then(m => ({ default: m.InsightPlaceholder })), {
  ssr: false,
})

// PERF-001: Move locales outside component to prevent recreation on each render
const locales = {
  en,
  "zh-CN": zhCN
} as const

// js-index-maps: Build Map for repeated province/city lookups (O(1) vs O(n))
const provinceMap = new Map(CHINA_REGIONS.map(r => [r.name, r]))

// 稳定的空路径引用，保证 useMemo 依赖稳定
const EMPTY_PATH: string[] = []

export default function Page() {
  const {
    lists, setLists, activeListId, setActiveListId, activeList,
    favorites, toggleFavorite, history, setHistory, addHistory,
    lang, setLang, updateActiveListItems
  } = useDestination()

  const t = locales[lang]

  // i18n: 让 <html lang> 跟随界面语言，提升无障碍与 SEO（SSR 默认 zh-CN，客户端校正）
  React.useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const [winner, setWinner] = React.useState<string | null>(null)
  const [destinationDetails, setDestinationDetails] = React.useState<{ intro: string; link: string } | null>(null)
  const [isLoadingDetails, setIsLoadingDetails] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const [drillDownPath, setDrillDownPath] = React.useState<string[]>([])

  // rerender-derived-state-no-effect: Derive currentLevelItems during render, not effects
  // 非预设列表不参与下钻，故其有效路径恒为空（无需 effect 重置，避免级联渲染）。
  const effectiveDrillPath = activeListId === "preset-provinces" ? drillDownPath : EMPTY_PATH

  const currentLevelItems = React.useMemo(() => {
    if (activeListId === "preset-provinces") {
      if (effectiveDrillPath.length === 0) {
        return CHINA_REGIONS.map(r => r.name)
      } else if (effectiveDrillPath.length === 1) {
        const province = provinceMap.get(effectiveDrillPath[0])
        return province?.children?.map(c => c.name) || []
      } else if (effectiveDrillPath.length === 2) {
        const province = provinceMap.get(effectiveDrillPath[0])
        const cityMap = new Map(province?.children?.map(c => [c.name, c]) || [])
        const city = cityMap.get(effectiveDrillPath[1])
        return city?.children?.map(co => co.name) || []
      }
      return []
    } else {
      return activeList.items
    }
  }, [activeListId, activeList.items, effectiveDrillPath])

  // rerender-functional-setstate: Memoize lang toggle
  const toggleLang = React.useCallback(() => {
    setLang(prev => prev === "zh-CN" ? "en" : "zh-CN")
  }, [setLang])

  // PERF-002: useCallback for fetch function
  const fetchDestinationDetails = React.useCallback(async (winnerName: string) => {
    setDestinationDetails(null)
    setIsLoadingDetails(true)
    setError(null)

    try {
      // SEC-001: Use API route instead of direct Gemini API call
      const response = await fetch("/api/destination", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          location: [...effectiveDrillPath, winnerName].join(" "),
          language: lang,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Failed to fetch details")
      }

      const data = await response.json()
      setDestinationDetails(data)
    } catch (e) {
      // SEC-004: Conditional logging for production safety
      if (process.env.NODE_ENV === "development") {
        console.error("Failed to fetch destination details", e)
      }
      setError(lang === "zh-CN" ? "获取目的地详情失败。" : "Failed to fetch details.")
    } finally {
      setIsLoadingDetails(false)
    }
  }, [effectiveDrillPath, lang])

  // PERF-002: useCallback for spin handler
  const handleSpinEnd = React.useCallback(async (winnerName: string) => {
    setWinner(winnerName)
    addHistory(winnerName)

    // PERF-004: Dynamic import confetti to reduce initial bundle size
    const confetti = (await import("canvas-confetti")).default
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    })

    fetchDestinationDetails(winnerName).catch(() => {
      // Error already handled in fetchDestinationDetails
    })
  }, [addHistory, fetchDestinationDetails])

  // PERF-002: useCallback for drill down handler
  const handleDrillDown = React.useCallback(() => {
    if (winner) {
      setDrillDownPath(prev => [...prev, winner])
      setWinner(null)
      setDestinationDetails(null)
    }
  }, [winner])

  // PERF-002: useCallback for reset handler
  const resetDrillDown = React.useCallback(() => {
    setDrillDownPath([])
    setWinner(null)
    setDestinationDetails(null)
  }, [])

  const canDrillDown = activeListId === "preset-provinces" && effectiveDrillPath.length < 2 && currentLevelItems.length > 0

  return (
    <div id="app-container" className="min-h-screen bg-background text-foreground flex flex-col">
      <AppHeader
        title={t.title}
        shortTitle={t.shortTitle}
        lang={lang}
        onLangToggle={toggleLang}
      >
        <SettingsSheet
          t={t}
          lists={lists}
          activeListId={activeListId}
          setActiveListId={setActiveListId}
          activeList={activeList}
          favorites={favorites}
          toggleFavorite={toggleFavorite}
          history={history}
          setHistory={setHistory}
          onAdd={(item) => !activeList.items.includes(item) && updateActiveListItems([...activeList.items, item])}
          onRemove={(item) => updateActiveListItems(activeList.items.filter(i => i !== item))}
          onCreateList={(name) => {
            const newList = { id: `custom-${Date.now()}`, name, items: [], isPreset: false }
            setLists([...lists, newList])
            setActiveListId(newList.id)
          }}
          onDeleteList={() => {
            if (!activeList.isPreset) {
              const newLists = lists.filter(l => l.id !== activeListId)
              setLists(newLists)
              setActiveListId(newLists[0].id)
            }
          }}
          onUpdateListName={(name) => setLists(lists.map(l => l.id === activeListId ? { ...l, name } : l))}
          chinaRegions={CHINA_REGIONS}
          triggerId="btn-settings"
        />
      </AppHeader>

      <main id="main-content" className="flex-1 container mx-auto px-4 py-6 md:py-10">
        {/* 桌面双栏：左转盘 / 右洞察；移动端纵向堆叠 */}
        <div className="grid w-full grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-10 xl:gap-14">
          {/* 左栏：转盘舞台 */}
          <div id="wheel-wrapper" className="flex flex-col items-center gap-6">
            {effectiveDrillPath.length > 0 && (
              <div id="drill-down-nav" className="flex flex-wrap items-center gap-1.5 rounded-full border border-hairline bg-muted/50 px-3 py-1.5 text-sm font-medium text-muted-foreground">
                <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={resetDrillDown}>
                  <RotateCcw className="mr-1 h-3 w-3" />
                  {t.insightReset}
                </Button>
{effectiveDrillPath.map((name, i) => (
                <React.Fragment key={i}>
                  <ChevronRight className="h-3 w-3 opacity-50" />
                  <span className={i === effectiveDrillPath.length - 1 ? "text-foreground" : ""}>{name}</span>
                </React.Fragment>
              ))}
              </div>
            )}

            <Wheel
              key={`${activeListId}-${effectiveDrillPath.join("-")}`}
              items={currentLevelItems}
              onSpinEnd={handleSpinEnd}
              spinText={t.startSpin}
              spinningText={t.spinning}
              emptyText={t.insightEmptyWheel}
            />
          </div>

          {/* 右栏：洞察面板 */}
          <div id="insight-stage" className="w-full">
            {winner ? (
              <InsightPanel
                t={t}
                winner={winner}
                candidates={currentLevelItems}
                hitIndex={currentLevelItems.indexOf(winner)}
                path={effectiveDrillPath}
                isPreset={activeListId === "preset-provinces"}
                favorites={favorites}
                toggleFavorite={toggleFavorite}
                canDrillDown={canDrillDown}
                isLoadingDetails={isLoadingDetails}
                destinationDetails={destinationDetails}
                error={error}
                onRetry={() => winner && fetchDestinationDetails(winner)}
                onClose={() => setWinner(null)}
                onDrillDown={handleDrillDown}
              />
            ) : (
              <InsightPlaceholder t={t} candidateCount={currentLevelItems.length} />
            )}
          </div>
        </div>
      </main>

      <footer id="app-footer" className="border-t py-6 text-center text-xs text-muted-foreground">
        <div className="container mx-auto px-4">
          <p>© 2026 Random Destination Wheel {VERSION_LABEL} | Data v1.4.0. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
