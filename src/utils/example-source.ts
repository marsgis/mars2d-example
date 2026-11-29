/**
 * 示例清单配置
 *
 * 功能示例的分组树写在 public/config/example.json，叶子只写 { main, key?, label? }；
 * 具体配置统一在 public/config/example-config.json（由 src/example 各目录的 meta.json 自动生成），
 * 由 @marsgis/editor 的 configMapUrl 合并。
 *
 * @copyright mars2d.cn
 */

/** 功能示例的分组树文件名 */
export const FUNCTION_MANIFEST_FILE = "example.json"

/** 配置 map 文件名 */
export const EXAMPLE_CONFIG_MAP_FILE = "example-config.json"

/**
 * 获取功能示例分组树地址（public/config/example.json）
 * @returns 清单地址，如 /config/example.json
 */
export function getFunctionManifestUrl(): string {
  return `${getBaseUrl()}config/${FUNCTION_MANIFEST_FILE}`
}

/**
 * 获取示例配置 map 地址（public/config/example-config.json）
 * @returns 配置 map 地址，如 /config/example-config.json
 */
export function getExampleConfigMapUrl(): string {
  return `${getBaseUrl()}config/${EXAMPLE_CONFIG_MAP_FILE}`
}

/** BASE_URL 归一化：保证以 / 结尾，避免子路径部署时拼出 /subconfig/... */
function getBaseUrl(): string {
  const base = process.env.BASE_URL || "/"
  return base.endsWith("/") ? base : `${base}/`
}
