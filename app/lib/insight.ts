// app/lib/insight.ts v3.6.0
// 洞察界面纯计算逻辑：层级解析、落点色带、候选池位次。
// 与 React 解耦，便于单元测试与复用。

/** 洞察层级：省 / 市 / 县 / 自定义列表 */
export type InsightLevelKey = "province" | "city" | "county" | "custom";

export interface InsightLevel {
  key: InsightLevelKey;
  /** 下钻深度：0 = 顶层，1 = 市级，2 = 县级 */
  depth: number;
}

/** 落点色带单元格 */
export interface RibbonCell {
  key: string;
  /** 对应扇区配色 */
  color: string;
  /** 是否为本次命中的单元格 */
  isHit: boolean;
  /** 该单元格覆盖的候选项数量 */
  coverage: number;
}

/** 候选池位次 */
export interface PoolPosition {
  /** 命中项在候选池中的序号（1 起）；未命中为 0 */
  rank: number;
  /** 候选池总数 */
  total: number;
  /** 命中位置比例 0~1；未命中为 0 */
  ratio: number;
}

/** 色带最大单元数，超出则按区间聚合 */
export const RIBBON_MAX_CELLS = 40;

/**
 * 解析当前洞察层级。
 * 自定义列表不参与下钻，统一视为 custom；预设列表按深度映射省/市/县。
 */
export function resolveInsightLevel(drillDownPath: string[], isPreset: boolean): InsightLevel {
  if (!isPreset) {
    return { key: "custom", depth: drillDownPath.length };
  }
  const depth = drillDownPath.length;
  if (depth === 0) return { key: "province", depth };
  if (depth === 1) return { key: "city", depth };
  return { key: "county", depth };
}

/**
 * 构建落点色带：把候选池按转盘配色铺成一条色带，命中项高亮。
 * 候选数超过 RIBBON_MAX_CELLS 时按区间聚合，保证命中格仍可定位。
 */
export function buildSegmentRibbon(
  itemCount: number,
  hitIndex: number,
  palette: readonly string[],
  maxCells: number = RIBBON_MAX_CELLS
): RibbonCell[] {
  if (itemCount <= 0 || palette.length === 0) return [];

  const safeHit = hitIndex >= 0 && hitIndex < itemCount ? hitIndex : -1;

  if (itemCount <= maxCells) {
    return Array.from({ length: itemCount }, (_, i) => ({
      key: `single-${i}`,
      color: palette[i % palette.length],
      isHit: i === safeHit,
      coverage: 1,
    }));
  }

  const cellSize = itemCount / maxCells;
  return Array.from({ length: maxCells }, (_, i) => {
    const start = Math.floor(i * cellSize);
    const end = Math.max(start + 1, Math.min(itemCount, Math.floor((i + 1) * cellSize)));
    return {
      key: `group-${i}`,
      color: palette[i % palette.length],
      isHit: safeHit >= start && safeHit < end,
      coverage: end - start,
    };
  });
}

/** 计算命中项在候选池中的位次与比例 */
export function computePoolPosition(hitIndex: number, total: number): PoolPosition {
  const safeTotal = Math.max(total, 0);
  if (safeTotal === 0 || hitIndex < 0 || hitIndex >= safeTotal) {
    return { rank: 0, total: safeTotal, ratio: 0 };
  }
  return { rank: hitIndex + 1, total: safeTotal, ratio: (hitIndex + 1) / safeTotal };
}
