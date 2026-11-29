/**
 * 色带预设库：供 mars-color-ramp 下拉控件与示例面板共用。
 *
 * 约定（与各渲染器的色带语义对齐）：
 * - 每条预设的 colors 至少 2 个；通用预设 steps 由颜色数量等间距生成（从 0 到 1）；
 * - 传感器专用预设置于 {@link SENSOR_COLOR_RAMP_PRESETS}，可自带非等间距 steps（如 jamming），
 *   只在对应示例/属性面板的下拉中显式加入，不进入通用色带列表；
 * - 热力/传感器类按归一化值域 0~1 使用 steps，风场/剖面等按数据值域「重建」等距色带时只取 colors，
 *   因此同等距的预览与实际渲染颜色一致；
 * - 需要与既有分段（如等值线 breaks）配合时，用 {@link resampleColorRampColors} 把预设颜色重采样到区间数。
 *
 * @copyright mars2d.cn
 */

/** 一条色带预设 */
export interface ColorRampPreset {
  /** 预设唯一标识，也是控件的 v-model 值 */
  id: string
  /** 下拉展示名称 */
  label: string
  /** 颜色数组，至少 2 个 */
  colors: string[]
  /** 对应 steps，与 colors 等长且等间距、范围 0~1 */
  steps: number[]
}

/** 预设定义：steps 由颜色数量推导，避免手工维护两套数组 */
const PRESET_DEFINITIONS: ReadonlyArray<Omit<ColorRampPreset, "steps">> = [
  // Jet/Turbo/Viridis 与 SDK 传感器类内置色带（SensorColorRamp.js）保持同一配色
  { id: "jet", label: "Jet", colors: ["#0000ff", "#00c8ff", "#00ff80", "#80ff00", "#ffe000", "#ff2a00"] },
  { id: "turbo", label: "Turbo", colors: ["#30123b", "#466be3", "#1ae4b6", "#a4fc3c", "#f9ba38", "#f13a02"] },
  { id: "viridis", label: "Viridis", colors: ["#440154", "#3b528b", "#21918c", "#5ec962", "#fde725"] },
  { id: "rainbow", label: "彩虹", colors: ["#800080", "#0000ff", "#00ffff", "#00ff00", "#ffff00", "#ff0000"] },
  { id: "heat", label: "热力", colors: ["#0000ff", "#00ffff", "#00ff00", "#ffff00", "#ff8000", "#ff0000"] },
  { id: "ocean", label: "海洋", colors: ["#00ffff", "#00bfff", "#1e90ff", "#4169e1", "#6a5acd", "#800080"] },
  { id: "terrain", label: "地形", colors: ["#004d00", "#228b22", "#9acd32", "#ffd700", "#cd853f", "#8b4513", "#ffffff"] },
]

/** 默认色带 id（新建图形与控件默认选中项） */
export const DEFAULT_COLOR_RAMP_ID = "jet"

/**
 * 生成等间距 steps。
 * @param count 颜色数量
 * @returns 长度为 count、范围 0~1 的等间距数组；count<=0 返回空数组，count=1 返回 [0]
 */
export function buildEvenSteps(count: number): number[] {
  if (!Number.isFinite(count) || count <= 0) {
    return []
  }
  const size = Math.floor(count)
  if (size === 1) {
    return [0]
  }
  return Array.from({ length: size }, (_, index) => index / (size - 1))
}

/** 全部通用预设；只读用途，复制后修改不会影响其他示例 */
export const COLOR_RAMP_PRESETS: ReadonlyArray<ColorRampPreset> = PRESET_DEFINITIONS.map((definition) => ({
  ...definition,
  colors: [...definition.colors],
  steps: buildEvenSteps(definition.colors.length),
}))

/**
 * 传感器专用预设：只有传感器类图形与对应属性面板会显式加入下拉，不进入通用列表。
 *
 * jamming 还原干扰雷达旧版内置渐变（蓝紫核心→青→绿→黄→红外缘，alpha 向外递减）：
 * 旧公式色相随 v/0.7 从 255° 线性下降，取色相分段边界作色标，因此 steps 止于旧取值域 0.7，
 * 与 SDK `SensorColorRamp.js` 的 jamming 预设一致。SDK 侧固定 domain=[0,1]，
 * 0.7 以上保持末色红色；颜色 alpha 是相对值，渲染时再乘 ColorRamp 默认总透明度。
 */
export const SENSOR_COLOR_RAMP_PRESETS: ReadonlyArray<ColorRampPreset> = [
  {
    id: "jamming",
    label: "干扰雷达",
    steps: [0, 0.041176, 0.205882, 0.370588, 0.535294, 0.7],
    colors: [
      "rgba(64,0,255,1)",
      "rgba(0,0,255,0.9588)",
      "rgba(0,255,255,0.7941)",
      "rgba(0,255,0,0.6294)",
      "rgba(255,255,0,0.4647)",
      "rgba(255,0,0,0.3)",
    ],
  },
]

/** 可按 id 查询的全部预设：通用预设 + 传感器专用预设。 */
const LOOKUP_PRESETS: ReadonlyArray<ColorRampPreset> = [...COLOR_RAMP_PRESETS, ...SENSOR_COLOR_RAMP_PRESETS]

/**
 * 按 id 取预设。
 * @param id 预设 id；非字符串返回 undefined
 * @returns 预设；未命中返回 undefined
 */
export function getColorRampPreset(id: string | false | null | undefined): ColorRampPreset | undefined {
  if (typeof id !== "string") {
    return undefined
  }
  return LOOKUP_PRESETS.find((preset) => preset.id === id)
}

/**
 * 把图形上已有的 colorRamp 值反解为预设 id，用于属性回填：
 * - 字符串：命中预设 id 时直接返回（如 SDK 的 "jet"）；
 * - 颜色数组：按颜色列表与预设匹配；
 * - 未命中（自定义色带/ColorRamp 实例）：返回 fallback。
 * @param value 图形 style.colorRamp 的当前值
 * @param fallback 未命中时的回退 id
 * @returns 预设 id
 */
export function resolveColorRampPresetId(value: unknown, fallback: string = DEFAULT_COLOR_RAMP_ID): string {
  if (typeof value === "string" && getColorRampPreset(value)) {
    return value
  }
  if (Array.isArray(value)) {
    const colors = value.map((color) => String(color).toLowerCase())
    const matched = LOOKUP_PRESETS.find(
      (preset) => preset.colors.length === colors.length && preset.colors.every((color, index) => color.toLowerCase() === colors[index])
    )
    if (matched) {
      return matched.id
    }
  }
  return fallback
}

/**
 * 取预设的 steps/colors 配置（复制数组，可直接传给 `new mars2d.ColorRamp(options)`）。
 * @param id 预设 id
 * @returns `{ steps, colors }`；未命中返回 undefined
 */
export function createColorRampOptions(id: string): { steps: number[]; colors: string[] } | undefined {
  const preset = getColorRampPreset(id)
  if (!preset) {
    return undefined
  }
  return { steps: [...preset.steps], colors: [...preset.colors] }
}

/**
 * 生成色带渐变 CSS，供下拉预览与选中项展示。
 * @param preset 色带预设
 * @returns `linear-gradient(...)` 字符串；colors 为空时返回 transparent
 */
export function getColorRampGradient(preset: ColorRampPreset | undefined): string {
  const colors = preset?.colors ?? []
  const steps = preset?.steps ?? []
  if (colors.length === 0) {
    return "transparent"
  }
  const stops = colors.map((color, index) => `${color} ${Number(((steps[index] ?? 0) * 100).toFixed(2))}%`)
  return `linear-gradient(90deg, ${stops.join(", ")})`
}

/* ========== 颜色解析与插值（重采样用，仅在内部使用） ========== */

interface Rgba {
  red: number
  green: number
  blue: number
}

/** 解析 #rrggbb / #rgb；其余格式（如 rgb()）不支持，返回 undefined 由调用方处理 */
function parseHexColor(color: string): Rgba | undefined {
  const matched = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim())
  if (!matched) {
    return undefined
  }
  const hex = matched[1]
  if (hex.length === 3) {
    return {
      red: parseInt(hex[0] + hex[0], 16),
      green: parseInt(hex[1] + hex[1], 16),
      blue: parseInt(hex[2] + hex[2], 16),
    }
  }
  return {
    red: parseInt(hex.slice(0, 2), 16),
    green: parseInt(hex.slice(2, 4), 16),
    blue: parseInt(hex.slice(4, 6), 16),
  }
}

function toHexColor(rgba: Rgba): string {
  const channel = (value: number) =>
    Math.max(0, Math.min(255, Math.round(value)))
      .toString(16)
      .padStart(2, "0")
  return `#${channel(rgba.red)}${channel(rgba.green)}${channel(rgba.blue)}`
}

/**
 * 按位置 t（0~1）取预设色带上的颜色，颜色按 RGB 线性插值。
 * 非 #rrggbb/#rgb 颜色无法插值时直接返回该颜色原文，保证可用性。
 * @param preset 色带预设
 * @param t 位置，0~1
 * @returns 十六进制颜色或原始颜色字符串
 */
function getColorAt(preset: ColorRampPreset, t: number): string {
  const size = Math.min(preset.colors.length, preset.steps.length)
  if (size === 0) {
    return "transparent"
  }
  const position = Math.max(0, Math.min(1, t))
  // 找到 position 所在区间，right 为左端点右侧的色标（末段取末色标）
  let left = 0
  while (left < size - 1 && preset.steps[left + 1] < position) {
    left++
  }
  const right = Math.min(size - 1, left + 1)
  const leftColor = parseHexColor(preset.colors[left])
  const rightColor = parseHexColor(preset.colors[right])
  if (!leftColor || !rightColor || right === left) {
    return preset.colors[left]
  }
  const span = preset.steps[right] - preset.steps[left]
  const ratio = span === 0 ? 0 : Math.max(0, Math.min(1, (position - preset.steps[left]) / span))
  return toHexColor({
    red: leftColor.red + (rightColor.red - leftColor.red) * ratio,
    green: leftColor.green + (rightColor.green - leftColor.green) * ratio,
    blue: leftColor.blue + (rightColor.blue - leftColor.blue) * ratio,
  })
}

/**
 * 把预设颜色重采样为指定数量，用于「保留既有分段/等值线数值、只替换颜色」的场景
 * （如 grid-data-contour 的 breaks、color-ramp 的分段填色）。
 * @param preset 色带预设
 * @param count 目标颜色数量
 * @returns 长度为 count 的颜色数组；count<=0 返回空数组，count=1 取起始色
 */
export function resampleColorRampColors(preset: ColorRampPreset, count: number): string[] {
  if (!Number.isFinite(count) || count <= 0) {
    return []
  }
  const size = Math.floor(count)
  if (size === 1) {
    return [getColorAt(preset, 0)]
  }
  return Array.from({ length: size }, (_, index) => getColorAt(preset, index / (size - 1)))
}
