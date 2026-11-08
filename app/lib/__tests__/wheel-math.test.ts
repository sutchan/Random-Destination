// app/lib/__tests__/wheel-math.test.ts v3.5.0
import { describe, it, expect } from "vitest"
import { computeTargetRotation, generateWheelSegments } from "../wheel-math"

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
