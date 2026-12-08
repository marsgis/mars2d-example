/**
 * 示例站第三方 Token 的本地存储与表单转换。
 *
 * SDK 不再提供全局 Token 模块：面板把 Token 分别保存在 localStorage（每类一个键），
 * 各示例的 map.js 读取后直接传给对应类的 key/token 参数。
 *
 * map.js 在示例 iframe 中作为独立脚本执行，读取统一走 `public/temp/js/example-token.js`；
 * 该封装与本文件共用 `TOKEN_STORAGE_PREFIX` 与值的格式（多值字段用逗号分隔字符串）。
 *
 * @copyright mars2d.cn
 */

/** localStorage 键前缀；完整键为 `mars2d-example-token-<tokenKey>` */
export const TOKEN_STORAGE_PREFIX = "mars2d-example-token-"

/** Token 字段名，与 SDK 各服务类的 key/token 参数对应 */
export type TokenKey = "tianditu" | "gaode" | "baidu" | "mapbox" | "geovisearth"

type MultiTokenKey = "tianditu" | "gaode" | "baidu"
type SingleTokenKey = "mapbox" | "geovisearth"

/** 面板与 map.js 共用的 Token 数据结构 */
export interface TokenConfig {
  tianditu?: string[]
  gaode?: string[]
  baidu?: string[]
  mapbox?: string
  geovisearth?: string
}

/** 表单中所有字段都是字符串；多值字段用逗号/空白分隔 */
export type TokenForm = Record<TokenKey, string>

/** 面板字段描述 */
export interface TokenField {
  key: TokenKey
  label: string
  multiple: boolean
  placeholder: string
  applyUrl: string
}

/** Token 类型的展示顺序与申请地址 */
export const TOKEN_FIELDS: TokenField[] = [
  {
    key: "tianditu",
    label: "天地图",
    multiple: true,
    placeholder: "多个 key 用逗号分隔",
    applyUrl: "https://console.tianditu.gov.cn/api/key",
  },
  {
    key: "gaode",
    label: "高德",
    multiple: true,
    placeholder: "多个 key 用逗号分隔",
    applyUrl: "https://console.amap.com/dev/key/app",
  },
  {
    key: "baidu",
    label: "百度",
    multiple: true,
    placeholder: "多个 key 用逗号分隔",
    applyUrl: "https://lbsyun.baidu.com/apiconsole/key",
  },
  {
    key: "mapbox",
    label: "Mapbox",
    multiple: false,
    placeholder: "pk. 开头的 access token",
    applyUrl: "https://account.mapbox.com",
  },
  {
    key: "geovisearth",
    label: "星图地球",
    multiple: false,
    placeholder: "星图地球 token",
    applyUrl: "https://datacloud.geovisearth.com/support/map/summary",
  },
]

const MULTI_KEYS: MultiTokenKey[] = ["tianditu", "gaode", "baidu"]
const SINGLE_KEYS: SingleTokenKey[] = ["mapbox", "geovisearth"]
const ALL_KEYS: TokenKey[] = [...MULTI_KEYS, ...SINGLE_KEYS]

/** 某类 Token 的 localStorage 完整键名（map.js 内使用同一规则） */
export function getTokenStorageKey(key: TokenKey): string {
  return TOKEN_STORAGE_PREFIX + key
}

/** 空表单 */
export function createEmptyTokenForm(): TokenForm {
  return {
    tianditu: "",
    gaode: "",
    baidu: "",
    mapbox: "",
    geovisearth: "",
  }
}

/**
 * 安全获取 localStorage。
 * 隐私模式、禁用存储或非浏览器环境下返回 null，调用方按“无配置”处理。
 */
export function getTokenStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null
  }
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/**
 * 归一化已解析的 Token 配置。
 * 只保留已知字段；多值字段兼容字符串（按逗号/空白拆分）和字符串数组。
 */
function normalizeTokenConfig(value: unknown): TokenConfig {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {}
  }
  const source = value as Record<string, unknown>
  const result: TokenConfig = {}

  for (const key of MULTI_KEYS) {
    const tokens = normalizeTokenList(source[key])
    if (tokens.length > 0) {
      result[key] = tokens
    }
  }
  for (const key of SINGLE_KEYS) {
    const token = normalizeTokenValue(source[key])
    if (token) {
      result[key] = token
    }
  }
  return result
}

/**
 * 读取已保存的 Token 配置。
 * 每个 Token 一个键：多值字段存 `key1, key2`，单值字段存原字符串。
 * 存储不可用或读取异常时返回空对象，示例按未配置处理。
 */
export function readTokenConfig(storage: Storage | null = getTokenStorage()): TokenConfig {
  if (!storage) {
    return {}
  }

  try {
    const result: TokenConfig = {}
    for (const key of MULTI_KEYS) {
      const tokens = splitTokenList(storage.getItem(getTokenStorageKey(key)) || "")
      if (tokens.length > 0) {
        result[key] = tokens
      }
    }
    for (const key of SINGLE_KEYS) {
      const token = (storage.getItem(getTokenStorageKey(key)) || "").trim()
      if (token) {
        result[key] = token
      }
    }
    return result
  } catch {
    return {}
  }
}

/**
 * 保存 Token 配置。
 * 按 Token 类型写入独立键；某类型为空时删除对应键。存储不可用时抛出可读异常，由面板提示用户。
 */
export function saveTokenConfig(config: TokenConfig, storage: Storage | null = getTokenStorage()): void {
  if (!storage) {
    throw new Error("浏览器本地存储不可用，无法保存 Token")
  }
  const normalized = normalizeTokenConfig(config)
  for (const key of ALL_KEYS) {
    const value = normalized[key]
    const text = Array.isArray(value) ? value.join(", ") : (value || "").trim()
    if (text) {
      storage.setItem(getTokenStorageKey(key), text)
    } else {
      storage.removeItem(getTokenStorageKey(key))
    }
  }
}

/** 指定 Token 类型中是否至少配置了一个（用于按当前示例判断是否已配置） */
export function hasTokenConfigForKeys(config: TokenConfig, keys: TokenKey[]): boolean {
  return keys.some((key) => {
    const value = config[key]
    return Array.isArray(value) ? value.length > 0 : Boolean(value)
  })
}

/**
 * 只合并指定 Token 类型的值，保留其他示例已保存的 Token。
 * 指定类型的新值为空时删除该键，用于面板“清空当前示例 Token”和保存时的字段级更新。
 */
export function mergeTokenConfig(base: TokenConfig, updates: TokenConfig, keys: TokenKey[]): TokenConfig {
  const result: Record<string, unknown> = { ...base }
  for (const key of keys) {
    const value = updates[key]
    const isEmpty = value === undefined || value === "" || (Array.isArray(value) && value.length === 0)
    if (isEmpty) {
      delete result[key]
    } else {
      result[key] = value
    }
  }
  return result as TokenConfig
}

/** TokenConfig -> 表单值；多值字段用逗号空格连接，便于阅读和编辑 */
export function toTokenForm(config: TokenConfig): TokenForm {
  const form = createEmptyTokenForm()
  for (const key of MULTI_KEYS) {
    form[key] = (config[key] ?? []).join(", ")
  }
  for (const key of SINGLE_KEYS) {
    form[key] = config[key] ?? ""
  }
  return form
}

/** 表单值 -> TokenConfig；多值字段按中英文逗号或空白拆分 */
export function fromTokenForm(form: TokenForm): TokenConfig {
  const config: TokenConfig = {}
  for (const key of MULTI_KEYS) {
    const tokens = splitTokenList(form[key])
    if (tokens.length > 0) {
      config[key] = tokens
    }
  }
  for (const key of SINGLE_KEYS) {
    const token = form[key].trim()
    if (token) {
      config[key] = token
    }
  }
  return config
}

function normalizeTokenValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : ""
}

function normalizeTokenList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(normalizeTokenValue).filter(Boolean)
  }
  if (typeof value === "string") {
    return splitTokenList(value)
  }
  return []
}

function splitTokenList(value: string): string[] {
  return value
    .split(/[,，\s]+/)
    .map((item) => item.trim())
    .filter(Boolean)
}
