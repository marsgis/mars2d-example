/**
 * 示例列表搜索匹配（列表页搜索框使用）。
 *
 * 匹配字段与规则（均不区分大小写）：
 * - name：显示名直接包含关键字，中文与英文都适用；
 * - api：接口名直接包含，如 `tilelayer` 命中 `TileLayer.html`；
 * - main：示例目录直接包含，如 `tileset`；
 * - 拼音：按显示名查构建期索引 `config/example-pinyin.json`（生成逻辑见
 *   `build/example-manifest-core.mjs` 的 `buildPinyinIndex`），全拼与首字母都按子串命中，
 *   关键字中的空格忽略，如 `yingxiang`、`yingxiangditu`、`yx`、`yxdt` 都能命中「影像底图」。
 *
 * 拼音索引只覆盖构建期分组树里的显示名（含 label 覆盖名）；部署侧运行时提供的业务演示
 * 配置若用 label 改了显示名，索引里没有该名称，只能按中文/API/目录直接匹配。
 * 索引加载失败时同样降级为直接匹配，不影响列表展示。
 *
 * @copyright mars2d.cn
 */

/** 列表页可搜索的示例信息（分组树与配置 map 合并后的必要字段） */
export interface SearchableExample {
  /** 显示名（分组树 label 覆盖后的名称） */
  name?: string
  /** 关联 API，如 TileLayer.html */
  api?: string
  /** 示例目录，如 layer/tile/online */
  main?: string
}

/** 归一化后的搜索关键字 */
export interface SearchKeyword {
  /** 去首尾空白并小写，用于名称/API/目录的直接包含匹配 */
  text: string
  /** 再去掉所有空白，用于拼音全拼/首字母匹配（索引按音节连续存储） */
  compact: string
}

/** 单个显示名的拼音匹配项 */
export interface PinyinEntry {
  /** 无声调全拼，如 "yingxiangditu" */
  full: string
  /** 首字母缩写，如 "yxdt" */
  abbr: string
}

/**
 * 归一化搜索框输入。
 * @param value 搜索框原始值
 * @returns 直接匹配用的 text 与拼音匹配用的 compact（忽略输入中的空格）
 */
export function normalizeSearchKeyword(value: string): SearchKeyword {
  const text = (value || "").trim().toLowerCase()
  return { text, compact: text.replace(/\s+/g, "") }
}

/**
 * 把拼音索引 JSON（显示名 → 空格分隔的拼音音节）转成运行时匹配表。
 *
 * 全拼与首字母在加载时派生一次，避免每次输入都重新拆音节；脏数据（非字符串值、
 * 空值、非对象）直接跳过，返回空表时调用方降级为直接匹配。
 *
 * @param raw config/example-pinyin.json 的解析结果
 * @returns 显示名 → 拼音匹配项
 */
export function createPinyinIndex(raw: unknown): Map<string, PinyinEntry> {
  const index = new Map<string, PinyinEntry>()
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return index
  }
  for (const [name, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value !== "string") {
      continue
    }
    const syllables = value.trim().split(/\s+/).filter(Boolean)
    if (!name.trim() || syllables.length === 0) {
      continue
    }
    index.set(name.trim(), {
      full: syllables.join("").toLowerCase(),
      abbr: syllables
        .map((syllable) => syllable.charAt(0))
        .join("")
        .toLowerCase(),
    })
  }
  return index
}

/**
 * 判断示例是否命中关键字。
 *
 * 调用方需先处理空关键字（展示全量），本函数按非空关键字比较。
 *
 * @param item 示例（名称/API/目录）
 * @param keyword 归一化后的关键字
 * @param pinyinIndex 拼音索引；为空表时只做名称/API/目录直接匹配
 * @returns 是否命中
 */
export function matchesExample(item: SearchableExample, keyword: SearchKeyword, pinyinIndex: Map<string, PinyinEntry>): boolean {
  const fields = [item.name, item.api, item.main]
  if (fields.some((field) => typeof field === "string" && field.toLowerCase().includes(keyword.text))) {
    return true
  }

  const entry = pinyinIndex.get((item.name || "").trim())
  return Boolean(entry && keyword.compact && (entry.full.includes(keyword.compact) || entry.abbr.includes(keyword.compact)))
}
