// app/lib/wheel-math.ts v3.5.0
// 转盘落点纯函数，便于单元测试且不依赖 React/DOM。

export interface WheelSegment {
  path: string
  text: string
  color: string
  textX: number
  textY: number
  textRotation: number
}

export const SEGMENT_COLORS = [
  "hsl(var(--primary))",
  "hsl(142, 71%, 45%)",
  "hsl(38, 92%, 50%)",
  "hsl(280, 80%, 55%)",
  "hsl(0, 84%, 60%)",
  "hsl(199, 89%, 48%)",
  "hsl(340, 82%, 52%)",
  "hsl(160, 70%, 45%)",
] as const

// js-cache-function-results: 段生成结果缓存
const segmentCache = new Map<string, WheelSegment[]>()

export function generateWheelSegments(items: string[]): WheelSegment[] {
  if (items.length === 0) return []
  const cacheKey = items.join("|")
  const cached = segmentCache.get(cacheKey)
  if (cached) return cached

  const segmentAngle = 360 / items.length
  const result = items.map((item, index) => {
    const startAngle = index * segmentAngle - 90
    const endAngle = startAngle + segmentAngle
    const startRad = (startAngle * Math.PI) / 180
    const endRad = (endAngle * Math.PI) / 180
    const x1 = 50 + 48 * Math.cos(startRad)
    const y1 = 50 + 48 * Math.sin(startRad)
    const x2 = 50 + 48 * Math.cos(endRad)
    const y2 = 50 + 48 * Math.sin(endRad)
    const largeArc = segmentAngle > 180 ? 1 : 0
    const pathD = `M 50 50 L ${x1} ${y1} A 48 48 0 ${largeArc} 1 ${x2} ${y2} Z`
    const midAngle = ((startAngle + endAngle) / 2) * (Math.PI / 180)
    const textX = 50 + 32 * Math.cos(midAngle)
    const textY = 50 + 32 * Math.sin(midAngle)
    const textRotation = (startAngle + endAngle) / 2 + 90

    return {
      path: pathD,
      text: item.length > 6 ? item.slice(0, 6) + "…" : item,
      color: SEGMENT_COLORS[index % SEGMENT_COLORS.length],
      textX,
      textY,
      textRotation,
    }
  })

  if (segmentCache.size > 50) {
    segmentCache.clear()
  }
  segmentCache.set(cacheKey, result)
  return result
}

/**
 * 计算转盘最终旋转角度，保证落点命中 randomIndex。
 * 以当前旋转为基准归一化，避免重复抽奖（同挂载第二次起）落点偏移。
 * 返回的绝对角度，其 mod 360 应等于 360 - (randomIndex*segmentAngle + segmentAngle/2)。
 */
export function computeTargetRotation(
  currentRotation: number,
  randomIndex: number,
  segmentAngle: number
): number {
  const norm = ((currentRotation % 360) + 360) % 360
  const desired = 360 - (randomIndex * segmentAngle + segmentAngle / 2)
  const fullSpins = 5
  const delta = fullSpins * 360 + ((desired - norm + 360) % 360)
  return currentRotation + delta
}
