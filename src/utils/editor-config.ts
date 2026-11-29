/**
 * 示例运行页 / 编辑页共用的 @marsgis/editor 初始化配置。
 *
 * BASE_URL 是部署根路径的唯一真源：baseUrl、lib、缩略图、示例清单都从它派生，
 * 站点整体部署到子路径（如 /mars2d/）时不必逐页改路径；页面只覆盖差异项
 * （fullScreen / code / alwaysUseOrigin 等），配置含义见编辑器 Config 类型。
 *
 * @copyright mars2d.cn
 */
import type { Config } from "@marsgis/editor"
import { getExampleConfigMapUrl, getFunctionManifestUrl } from "./example-source"

/**
 * 过滤值为 undefined 的覆盖项。
 *
 * 编辑器用 { ...默认值, ...配置 } 合并配置，显式传入的 undefined 会覆盖默认值
 * （例如 code 会因此被归一化为 "0"），所以“未传”必须是“键不存在”而不是“值为 undefined”。
 */
function omitUndefined(overrides: Partial<Config>): Partial<Config> {
  return Object.fromEntries(Object.entries(overrides).filter(([, value]) => value !== undefined)) as Partial<Config>
}

/**
 * 生成编辑器初始化配置。
 * @param overrides 页面差异项，值为 undefined 时不生效
 */
export function createEditorConfig(overrides: Partial<Config> = {}): Config {
  const baseUrl = process.env.BASE_URL || "/"
  // dev 下示例源码在 src/example，生产构建在 example；缩略图必须跟示例源目录一致
  const exampleSourcePath = (process.env.EXAMPLE_SOURCE_PATH || "example").replace(/^\/+|\/+$/g, "")
  // 缩略图随示例目录发布（dev 跟 EXAMPLE_SOURCE_PATH）；需要 CDN 时由 VITE_THUMBNAIL_PUBLIC_PATH 指定前缀。
  // 编辑器直接拼接 `前缀 + thumbnail`，外部配置漏写结尾 / 时在此补齐，避免整站缩略图 404。
  const thumbnailPublicPath = process.env.THUMBNAIL_PUBLIC_PATH || `${baseUrl}${exampleSourcePath}/`
  // @marsgis/editor 取 lib 地址时会先拼 libPublicPath，再给 “/” 开头的结果补一次 baseUrl：
  // 子路径部署下 libPublicPath=/developer/lib/ 会被拼成 /developer//developer/lib/… 而 404。
  // 这里改用带当前站点 origin 的绝对地址绕开二次拼接（内核只拼相对地址、原样放行 http(s) 地址）；
  // 站点根部署保持 /lib/，与编辑器默认路径一致。
  const libPublicPath = baseUrl === "/" ? "/lib/" : `${window.location.origin}${baseUrl}lib/`

  return {
    baseUrl,
    // public/lib 由 Vite 原样复制到 base 目录下
    libPublicPath,
    thumbnailPublicPath: thumbnailPublicPath.endsWith("/") ? thumbnailPublicPath : `${thumbnailPublicPath}/`,
    // 列表页不加载 includeLibs.js，此时保持空对象，与编辑器默认值一致
    configLibs: window.configLibs ?? {},
    // 2D 站点固定 mars2d；不传时编辑器默认按 mars3d 组装 lib 路径
    packageName: "mars2d",
    resourcePublicPath: process.env.EXAMPLE_SOURCE_PATH,
    framework: "vue",
    // 顶栏只保留 API / 教程：隐藏源码下载与技术栈切换入口
    hiddenLinks: ["btn-jump-github", "btn-jump-stack"],
    configSourceUrl: getFunctionManifestUrl(),
    configMapUrl: getExampleConfigMapUrl(),
    // 面板文件固定为示例目录下的 index.vue（构建按该文件是否存在判定 hasPannel）
    UIFile: "{main}/index.vue",
    ...omitUndefined(overrides),
  }
}
