"use client"

import * as React from "react"
import { motion, useMotionValue, useTransform, animate } from "motion/react"
import { cn } from "@/app/lib/utils"
import { Play } from "lucide-react"
import { playTick, playWin } from "@/app/lib/sounds"

interface WheelProps {
  items: string[]
  onSpinEnd: (result: string) => void
  spinText: string
  spinningText: string
  /** 空列表时的提示文案（走 i18n） */
  emptyText: string
}

// 落点数学与段生成已提取至纯函数模块（便于测试，且不依赖 React）
import { generateWheelSegments, computeTargetRotation } from "@/app/lib/wheel-math"

// rerender-memo: Wrap with React.memo
export const Wheel = React.memo(function Wheel({ items, onSpinEnd, spinText, spinningText, emptyText }: WheelProps) {
  const [isSpinning, setIsSpinning] = React.useState(false)
  const rotation = useMotionValue(0)
  const rotated = useTransform(rotation, (v) => `${v}deg`)
  const animationRef = React.useRef<ReturnType<typeof animate> | null>(null)
  const tickIntervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null)

  // rerender-simple-expression-in-memo: Memoize only when computation is non-trivial
  const segments = React.useMemo(
    () => generateWheelSegments(items),
    [items]
  )

  const segmentAngle = items.length > 0 ? 360 / items.length : 0

  // rerender-move-effect-to-event: Spin logic in event handler, not effect
  const handleSpin = React.useCallback(() => {
    if (isSpinning || items.length === 0) return
    setIsSpinning(true)

    const randomIndex = Math.floor(Math.random() * items.length)
    // FIX-落点: 以当前旋转为基准归一化，保证最终落点命中 randomIndex（解决重复抽奖偏移）
    const currentRotation = rotation.get()
    const targetRotation = computeTargetRotation(currentRotation, randomIndex, segmentAngle)

    // Sound: tick every ~150ms during spin
    tickIntervalRef.current = setInterval(() => {
      playTick()
    }, 150)

    animationRef.current = animate(rotation, targetRotation, {
      duration: 4,
      ease: [0.22, 1, 0.36, 1],
      onComplete: () => {
        if (tickIntervalRef.current) {
          clearInterval(tickIntervalRef.current)
          tickIntervalRef.current = null
        }
        setIsSpinning(false)
        playWin()
        onSpinEnd(items[randomIndex])
      },
    })
  }, [isSpinning, items, onSpinEnd, rotation, segmentAngle])

  React.useEffect(() => {
    return () => {
      animationRef.current?.stop()
      if (tickIntervalRef.current) {
        clearInterval(tickIntervalRef.current)
      }
    }
  }, [])

  // rendering-conditional-render: Use ternary, not && for conditionals
  if (items.length === 0) {
    return (
      <div className="relative flex h-72 w-72 items-center justify-center rounded-full border-2 border-dashed border-muted-foreground/30 bg-muted/20 md:h-96 md:w-96">
        <p className="px-8 text-center text-sm text-muted-foreground">
          {emptyText}
        </p>
      </div>
    )
  }

  return (
    <div id="wheel-container" className="relative flex items-center justify-center w-72 h-72 md:w-96 md:h-96">
      <div id="wheel-pointer" className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-20">
        <div
          className="w-0 h-0"
          style={{
            borderLeft: "12px solid transparent",
            borderRight: "12px solid transparent",
            borderTop: "20px solid hsl(var(--primary))",
          }}
        />
      </div>

      {/* rendering-animate-svg-wrapper: Animate div wrapper, not SVG element */}
      <motion.div
        id="wheel-outer"
        style={{ rotate: rotated }}
        className="w-full h-full rounded-full border-8 border-primary/80 shadow-2xl overflow-hidden"
      >
        <svg id="wheel-spinning-part" viewBox="0 0 100 100" className="w-full h-full">
          {segments.map((segment, index) => (
            <g key={index} id={`wheel-segment-${index}`}>
              <path
                d={segment.path}
                fill={segment.color}
                stroke="hsl(var(--background))"
                strokeWidth="0.5"
              />
              <text
                x={segment.textX}
                y={segment.textY}
                fill="white"
                fontSize={items.length > 8 ? "3" : "3.8"}
                fontWeight="600"
                textAnchor="middle"
                dominantBaseline="middle"
                transform={`rotate(${segment.textRotation} ${segment.textX} ${segment.textY})`}
                className="select-none drop-shadow-sm"
              >
                {segment.text}
              </text>
            </g>
          ))}
        </svg>
      </motion.div>

      <button
        id="btn-spin"
        onClick={handleSpin}
        disabled={isSpinning}
        className={cn(
          "absolute z-10 w-20 h-20 md:w-24 md:h-24 rounded-full bg-primary text-primary-foreground font-bold shadow-lg flex flex-col items-center justify-center gap-1 transition-all",
          "hover:scale-105 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed",
          "border-4 border-background"
        )}
      >
        <Play className="w-6 h-6" />
        <span className="text-xs">
          {isSpinning ? spinningText : spinText}
        </span>
      </button>
    </div>
  )
})
