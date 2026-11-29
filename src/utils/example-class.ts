/**
 * 示例类视图的数据口径：meta.api → SDK 类名 / 命名空间，以及按类分块。
 *
 * 2D 例子的 api 多指向 mars2d 的 Layer / Graphic / Control；没有 api 的示例不参与分块。
 *
 * api 源值已去掉 .html（如 FullscreenButton），但历史值可能仍带 .html / #anchor /
 * global. / mars2d. 前缀，所以这里统一归一化；归一化失败返回空串，不参与分组。
 */

export interface ClassifiedExample {
  main: string
  api?: string
  apiClass: string
  className: string
  classNamespace: string
  classLabel: string
}

export interface ClassBlock<T> {
  key: string
  className: string
  namespace: string
  label: string
  items: T[]
}

export interface ClassLayout<T> {
  blocks: ClassBlock<T>[]
  singles: T[]
  hasBlocks: boolean
}

const NAMESPACE_BY_TOP: Record<string, string> = {
  graphic: "mars2d.graphic",
  layer: "mars2d.layer",
  "layer-graphic": "mars2d.layer",
  "layer-tile": "mars2d.layer",
  "layer-other": "mars2d.layer",
  control: "mars2d.control",
  query: "mars2d.query",
}

/** 这些类属于 mars2d 根命名空间，不能按示例目录推断 */
const ROOT_CLASSES = new Set([
  "Map",
  "CRS",
  "ChinaCRS",
  "EventType",
  "Token",
  "Util",
  "BaseClass",
  "LayerUtil",
  "LatLng",
  "Point",
  "Bounds",
  "Layer",
  "Graphic",
])

/** 2D 图形/标注类：按示例目录推断为 mars2d.graphic */
const GRAPHIC_CLASS_PATTERN = /(Graphic|Marker|Polyline|Polygon|Circle|Rectangle|ImageOverlay|DivOverlay|DivIcon|Icon|Label|Tooltip|Popup|Canvas)$/

const CLASS_NAME_PATTERN = /^[A-Za-z][A-Za-z0-9_]*$/

/**
 * 归一化 API 类名：
 * - 去 .html（保留 #anchor 仅用于切分类名）
 * - 去 global. / mars2d. 前缀
 * - 去 #... 锚点；global#CRS 特判为 CRS
 * - 只接受字母开头的标识符
 */
export function normalizeApiClass(api?: string): string {
  let value = String(api || "").trim()
  if (!value) {
    return ""
  }
  value = value.replace(/\.html(?=#|$)/gi, "").replace(/\.html/gi, "")
  const hashIndex = value.indexOf("#")
  const namePart = (hashIndex >= 0 ? value.slice(0, hashIndex) : value).replace(/^global\./, "").replace(/^mars2d\./, "")
  if (namePart === "global") {
    const anchor = (hashIndex >= 0 ? value.slice(hashIndex + 1) : "").replace(/^\./, "")
    return CLASS_NAME_PATTERN.test(anchor) ? anchor : ""
  }
  const className = namePart.split(".").pop() || ""
  return CLASS_NAME_PATTERN.test(className) ? className : ""
}

/** 按示例命名空间推断类前缀；根类使用 mars2d，turf 等第三方不猜前缀 */
export function apiNamespace(main: string, className: string): string {
  if (!className) {
    return ""
  }
  if (ROOT_CLASSES.has(className)) {
    return "mars2d"
  }
  if (className.endsWith("Layer")) {
    return "mars2d.layer"
  }
  if (GRAPHIC_CLASS_PATTERN.test(className)) {
    return "mars2d.graphic"
  }
  const top = String(main || "").split("/")[0]
  if (NAMESPACE_BY_TOP[top]) {
    return NAMESPACE_BY_TOP[top]
  }
  if (top === "map" || top === "util") {
    return "mars2d"
  }
  return ""
}

export function classLabel(namespace: string, className: string): string {
  return namespace ? namespace + "." + className : className
}

export function decorateExample<T extends { main: string; api?: string }>(item: T): T & ClassifiedExample {
  const apiClass = normalizeApiClass(item.api)
  const namespace = apiNamespace(item.main, apiClass)
  return {
    ...item,
    api: item.api,
    apiClass,
    className: apiClass,
    classNamespace: namespace,
    classLabel: classLabel(namespace, apiClass),
  }
}

/**
 * 按类分块：
 * - 只有出现 ≥2 次的类才成块；
 * - 单卡类与无类名项按原顺序放在 singles；
 * - 块顺序按类首次出现，块内保持原顺序。
 */
export function groupByClass<T extends { main: string; api?: string }>(items: T[]): ClassLayout<T & ClassifiedExample> {
  const decorated = items.map((item) => decorateExample(item))
  const groups = new Map<string, Array<T & ClassifiedExample>>()
  for (const item of decorated) {
    if (!item.apiClass) {
      continue
    }
    const list = groups.get(item.apiClass) || []
    list.push(item)
    groups.set(item.apiClass, list)
  }

  const blocks: ClassBlock<T & ClassifiedExample>[] = []
  for (const [key, list] of groups) {
    if (list.length >= 2) {
      const first = list[0]
      blocks.push({
        key,
        className: key,
        namespace: first.classNamespace,
        label: first.classLabel,
        items: list,
      })
    }
  }

  const singles = decorated.filter((item) => {
    if (!item.apiClass) {
      return true
    }
    return (groups.get(item.apiClass) || []).length < 2
  })

  return { blocks, singles, hasBlocks: blocks.length > 0 }
}
