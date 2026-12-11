// app/lib/__tests__/wheel-math.test.ts v3.7.0
import { describe, it, expect } from "vitest"
import { computeTargetRotation, generateWheelSegments, computeTextLayout } from "../wheel-math"

// 由最终旋转角度反推指针（顶部，-90°）下方命中的扇区索引
function selectedIndexFromRotation(rotation: number, segmentAngle: number): number {
  const pointerLocal = ((-rotation % 360) + 360) % 360
  return Math.floor(pointerLocal / segmentAngle)
}

describe("computeTargetRotation", () => {
  const cases: Array<[number, number, number]> = [
    // [currentRotation, randomIndex, segmentCount]
    [0, 0, 8],
    [0, 5, 8],
    [0, 3, 12],
    // 关键回归：重复抽奖（同挂载第二次起）起始旋转非 0
    [1800 + (360 - (2 * 45 + 22.5)), 4, 8],
    [1234.5, 1, 8],
    [987.6, 7, 10],
    [0, 0, 1],
    [500, 3, 6],
  ]

  it.each(cases)(
    "落点命中 randomIndex (current=%i, idx=%i, count=%i)",
    (current, randomIndex, count) => {
      const segmentAngle = 360 / count
      const target = computeTargetRotation(current, randomIndex, segmentAngle)
      expect(selectedIndexFromRotation(target, segmentAngle)).toBe(randomIndex)
    }
  )

  it("每次旋转都至少包含 5 整圈", () => {
    for (let i = 0; i < 20; i++) {
      const count = 8
      const seg = 360 / count
      const current = i * 137.3
      const target = computeTargetRotation(current, i % count, seg)
      expect(target - current).toBeGreaterThanOrEqual(5 * 360)
    }
  })
})

describe("generateWheelSegments", () => {
  it("空数组返回空", () => {
    expect(generateWheelSegments([])).toEqual([])
  })

  it("生成与项数一致的扇区且超长文本截断", () => {
    const items = ["北京", "abcdefghij"]
    const segs = generateWheelSegments(items)
    expect(segs).toHaveLength(2)
    expect(segs[1].text).toBe("abcdef…")
  })

  it("相同输入命中缓存返回同一引用", () => {
    const items = ["a", "b", "c"]
    const first = generateWheelSegments(items)
    const second = generateWheelSegments(items)
    expect(second).toBe(first) // 引用相等 = 命中缓存
  })
})

describe("computeTextLayout", () => {
  it("扇区越多字号越小、截断越短、半径越靠外", () => {
    const few = computeTextLayout(4)
    const mid = computeTextLayout(15)
    const many = computeTextLayout(34)
    expect(few.fontSize).toBeGreaterThan(mid.fontSize)
    expect(mid.fontSize).toBeGreaterThan(many.fontSize)
    expect(few.maxChars).toBeGreaterThan(mid.maxChars)
    expect(mid.maxChars).toBeGreaterThan(many.maxChars)
    expect(few.textRadius).toBeLessThan(many.textRadius)
  })

  it("34 个扇区时字号收敛到可读下限", () => {
    const layout = computeTextLayout(34)
    expect(layout.fontSize).toBeGreaterThanOrEqual(1.5)
    expect(layout.maxChars).toBeLessThanOrEqual(2)
  })
})

describe("generateWheelSegments 文字排版", () => {
  it("按扇区数自适应字号与截断", () => {
    const segs = generateWheelSegments(["北京", "天津", "河北", "山西", "内蒙古", "辽宁"])
    expect(segs[0].fontSize).toBe(3.8)

    const many = generateWheelSegments(
      Array.from({ length: 34 }, (_, i) => `省名称${i}`)
    )
    expect(many[0].fontSize).toBe(1.9)
    // 超长名称被截断
    expect(many[0].text.length).toBeLessThanOrEqual(3)
  })

  it("文字半径随扇区数外移，避免压盖", () => {
    const sparse = generateWheelSegments(["a", "b", "c"])
    const dense = generateWheelSegments(Array.from({ length: 30 }, (_, i) => `x${i}`))
    const sparseRadius = Math.hypot(sparse[0].textX - 50, sparse[0].textY - 50)
    const denseRadius = Math.hypot(dense[0].textX - 50, dense[0].textY - 50)
    expect(denseRadius).toBeGreaterThan(sparseRadius)
  })
})
