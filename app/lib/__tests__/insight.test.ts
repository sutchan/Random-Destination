// app/lib/__tests__/insight.test.ts v3.6.0
import { describe, it, expect } from "vitest"
import {
  resolveInsightLevel,
  buildSegmentRibbon,
  computePoolPosition,
  RIBBON_MAX_CELLS,
} from "../insight"

const PALETTE = ["a", "b", "c", "d"]

describe("resolveInsightLevel", () => {
  it("预设列表按深度映射省/市/县", () => {
    expect(resolveInsightLevel([], true)).toEqual({ key: "province", depth: 0 })
    expect(resolveInsightLevel(["江苏"], true)).toEqual({ key: "city", depth: 1 })
    expect(resolveInsightLevel(["江苏", "南京"], true)).toEqual({ key: "county", depth: 2 })
    expect(resolveInsightLevel(["江苏", "南京", "玄武"], true)).toEqual({ key: "county", depth: 3 })
  })

  it("自定义列表统一为 custom", () => {
    expect(resolveInsightLevel([], false)).toEqual({ key: "custom", depth: 0 })
    expect(resolveInsightLevel(["x"], false)).toEqual({ key: "custom", depth: 1 })
  })
})

describe("buildSegmentRibbon", () => {
  it("候选为空或调色板为空时返回空数组", () => {
    expect(buildSegmentRibbon(0, -1, PALETTE)).toEqual([])
    expect(buildSegmentRibbon(5, 0, [])).toEqual([])
  })

  it("候选数不超过上限时逐项成格并高亮命中项", () => {
    const cells = buildSegmentRibbon(4, 2, PALETTE)
    expect(cells).toHaveLength(4)
    expect(cells.map(c => c.isHit)).toEqual([false, false, true, false])
    expect(cells.every(c => c.coverage === 1)).toBe(true)
    expect(cells.map(c => c.color)).toEqual(["a", "b", "c", "d"])
  })

  it("命中索引越界时不高亮任何格子", () => {
    const cells = buildSegmentRibbon(3, 9, PALETTE)
    expect(cells.every(c => !c.isHit)).toBe(true)
  })

  it("候选数超过上限时聚合为上限格数且命中格唯一", () => {
    const cells = buildSegmentRibbon(100, 55, PALETTE)
    expect(cells).toHaveLength(RIBBON_MAX_CELLS)
    const hits = cells.filter(c => c.isHit)
    expect(hits).toHaveLength(1)
    expect(cells.reduce((sum, c) => sum + c.coverage, 0)).toBe(100)
  })

  it("聚合模式下每个格子覆盖数均为正", () => {
    const cells = buildSegmentRibbon(77, 0, PALETTE)
    expect(cells.every(c => c.coverage >= 1)).toBe(true)
    expect(cells[0].isHit).toBe(true)
  })
})

describe("computePoolPosition", () => {
  it("返回 1 起的序号与命中比例", () => {
    expect(computePoolPosition(0, 4)).toEqual({ rank: 1, total: 4, ratio: 0.25 })
    expect(computePoolPosition(3, 4)).toEqual({ rank: 4, total: 4, ratio: 1 })
  })

  it("未命中或候选为空时序号与比例归零", () => {
    expect(computePoolPosition(-1, 4)).toEqual({ rank: 0, total: 4, ratio: 0 })
    expect(computePoolPosition(0, 0)).toEqual({ rank: 0, total: 0, ratio: 0 })
  })
})
