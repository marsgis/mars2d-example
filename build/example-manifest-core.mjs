/**
 * 示例清单核心：手写 example.json 分组树 + meta.json 配置 + 生成 example-config.json。
 *
 * 职责边界：
 * - meta.json：只描述示例配置（含 variants），不再包含 catalogs/order/thumbnail；
 * - 缩略图：扫描示例目录 thumbnail.jpg，变体为 thumbnail-<key>.jpg，写入配置 map 的 thumbnail；
 * - public/config/example.json：手写功能分组树，数组顺序即展示顺序；
 * - public/config/example-config.json：本模块从 meta 自动生成，只含被分组树引用的配置；
 * - public/config/example-pinyin.json：本模块从分组树的显示名自动生成，供列表面板做拼音搜索；
 * - 构建产物中的 example.json/example-config.json/example-pinyin.json 由 Vite 插件按配置里的
 *   devOnly 过滤后写入 dist，手写源文件本身不改写。
 */
import fs from "node:fs"
import path from "node:path"
import { pinyin } from "pinyin-pro"

export const MANUAL_MANIFEST_FILE = "public/config/example.json"
export const CONFIG_MAP_FILE = "public/config/example-config.json"
export const PINYIN_INDEX_FILE = "public/config/example-pinyin.json"

export const CONFIG_FIELD_ORDER = ["name", "thumbnail", "hasPannel", "api", "tags", "libs", "resources", "params", "hidden", "pannelFiles", "devOnly"]

const CATEGORY_FIELD_ORDER = ["name", "icon", "details"]
const GROUP_FIELD_ORDER = ["name", "details"]
const LEAF_FIELD_ORDER = ["main", "key", "label"]

/** meta 顶层不进入配置 map 的字段；退役字段保留兼容时直接丢弃 */
const RESERVED_META_FIELDS = new Set([
  "variants",
  "thumbnail",
  "catalogs",
  "unlisted",
  "main",
  "hasPannel",
  "pannelFiles",
  "labels",
  "previewListIn",
  "details",
  "dev",
  "order",
])

/** meta.variants[key] 可覆盖的基础配置字段；label 属于分组树，不进入配置 */
const VARIANT_CONFIG_FIELDS = new Set(["api", "libs", "resources", "params", "hidden"])

const BOOLEAN_META_FIELDS = ["hidden", "devOnly"]
const STRING_META_FIELDS = ["name", "api", "params"]
const ARRAY_META_FIELDS = ["libs", "resources"]

const CATEGORY_FIELDS = new Set(["name", "icon", "details", "children"])
const GROUP_FIELDS = new Set(["name", "details", "children"])
const LEAF_FIELDS = new Set(["main", "key", "label"])

const KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]*$/
const KEBAB_SEGMENT_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/
const LEAF_NAME_PATTERN = /^[a-z][A-Za-z0-9]*(-[a-z0-9][A-Za-z0-9]*)*$/

/** 命名空间/分类保持小写 kebab-case；叶子允许 API 名用 camelCase（如 thickWall、fixedRoute-flight） */
function isValidExampleMainName(main) {
  const segments = main.split("/")
  if (segments.length < 2 || segments.length > 3) {
    return false
  }
  return segments.slice(0, -1).every((segment) => KEBAB_SEGMENT_PATTERN.test(segment)) && LEAF_NAME_PATTERN.test(segments[segments.length - 1])
}

const THUMBNAIL_EXTENSIONS = new Set([".jpg"])
const THUMBNAIL_NAME_PATTERN = /^thumbnail(?:-([A-Za-z0-9][A-Za-z0-9_-]*))?\.([A-Za-z0-9]+)$/

const DEFAULT_CONFIG = {
  ignore: ["a-test"],
}

export function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""))
}

export function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + "\n", "utf8")
}

export function collectLeaves(manifest) {
  if (!Array.isArray(manifest)) {
    return []
  }
  const leaves = []
  for (const category of manifest) {
    if (!category || !Array.isArray(category.children)) {
      continue
    }
    for (const group of category.children) {
      if (!group || !Array.isArray(group.children)) {
        continue
      }
      for (const leaf of group.children) {
        if (leaf && typeof leaf === "object") {
          leaves.push(leaf)
        }
      }
    }
  }
  return leaves
}

export function configIdOfLeaf(leaf) {
  return leaf && leaf.key ? leaf.main + "#" + leaf.key : leaf && leaf.main
}

export function isSafeMain(main) {
  return (
    typeof main === "string" &&
    main.length > 0 &&
    !main.startsWith("/") &&
    !main.includes("\\") &&
    main.split("/").every((segment) => segment !== "" && segment !== "." && segment !== "..")
  )
}

function exists(file) {
  return fs.existsSync(file)
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

function isEmptyValue(value) {
  if (value === undefined || value === null) {
    return true
  }
  if (typeof value === "string" && value.length === 0) {
    return true
  }
  return Array.isArray(value) && value.length === 0
}

function pickFields(source, order) {
  const result = {}
  for (const key of order) {
    if (source[key] !== undefined) {
      result[key] = source[key]
    }
  }
  return result
}

function orderConfigFields(config) {
  const result = {}
  for (const key of CONFIG_FIELD_ORDER) {
    if (config[key] !== undefined) {
      result[key] = config[key]
    }
  }
  for (const key of Object.keys(config).sort()) {
    if (result[key] === undefined && config[key] !== undefined) {
      result[key] = config[key]
    }
  }
  return result
}

function orderLeafFields(leaf) {
  const result = {}
  for (const key of LEAF_FIELD_ORDER) {
    if (leaf[key] !== undefined) {
      result[key] = leaf[key]
    }
  }
  return result
}

function isIgnored(relativePath, ignore) {
  const segments = relativePath.split("/")
  return ignore.some((item) => segments.includes(item) || relativePath.startsWith(item + "/"))
}

/** 扫描含 map.js 的示例目录；找到示例根后不再向下递归 */
export function scanExampleDirs(root, ignore, errors) {
  const exampleRoot = path.join(root, "src", "example")
  const result = new Map()
  if (!exists(exampleRoot)) {
    errors.push("示例根目录不存在：" + exampleRoot)
    return result
  }

  function walk(dir, relativeDir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
    for (const entry of entries) {
      if (!entry.isDirectory()) {
        continue
      }
      const childRelative = relativeDir ? relativeDir + "/" + entry.name : entry.name
      if (isIgnored(childRelative, ignore)) {
        continue
      }
      const childDir = path.join(dir, entry.name)
      const hasMap = exists(path.join(childDir, "map.js"))
      const metaPath = path.join(childDir, "meta.json")
      if (!hasMap && exists(metaPath)) {
        errors.push("meta.json 无对应 map.js：" + childRelative)
        continue
      }
      if (hasMap) {
        if (!exists(metaPath)) {
          errors.push("缺少 meta.json：" + childRelative)
          continue
        }
        try {
          result.set(childRelative, {
            main: childRelative,
            dir: childDir,
            meta: readJson(metaPath),
            metaPath,
          })
        } catch (error) {
          errors.push("meta.json 解析失败：" + childRelative + "（" + (error && error.message) + "）")
        }
        continue
      }
      walk(childDir, childRelative)
    }
  }

  walk(exampleRoot, "")
  return result
}

/** 递归收集示例目录内除根 index.vue 外的 .vue；用于派生 pannelFiles.vue */
function collectPanelFiles(dir, main) {
  const files = []
  function walk(current, relativeDir) {
    const entries = fs.readdirSync(current, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
    for (const entry of entries) {
      const relative = relativeDir ? relativeDir + "/" + entry.name : entry.name
      if (entry.isDirectory()) {
        if (entry.name === "node_modules" || entry.name === ".git") {
          continue
        }
        walk(path.join(current, entry.name), relative)
        continue
      }
      if (entry.name.endsWith(".vue") && relative !== "index.vue") {
        files.push(relative)
      }
    }
  }
  walk(dir, "")
  if (files.length === 0) {
    return undefined
  }
  files.sort()
  return {
    vue: files.map((relative) => ({
      name: relative.slice(0, -".vue".length),
      url: "{main}/" + relative,
    })),
  }
}

function collectThumbnailInfo(example, errors) {
  const { main, dir, meta } = example
  const info = { base: undefined, variants: new Map() }
  const entries = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.startsWith("thumbnail"))
    .sort((a, b) => a.name.localeCompare(b.name))

  for (const entry of entries) {
    const match = THUMBNAIL_NAME_PATTERN.exec(entry.name)
    if (!match) {
      errors.push("缩略图文件名不符合 thumbnail.jpg / thumbnail-<key>.jpg：" + main + "（" + entry.name + "）")
      continue
    }
    const key = match[1]
    const ext = "." + match[2].toLowerCase()
    if (!THUMBNAIL_EXTENSIONS.has(ext)) {
      errors.push("缩略图只支持 .jpg：" + main + "（" + entry.name + "）")
      continue
    }
    if (key) {
      const variants = isPlainObject(meta.variants) ? meta.variants : {}
      if (!Object.prototype.hasOwnProperty.call(variants, key)) {
        errors.push("缩略图对应 variants key 不存在：" + main + "（" + entry.name + "）")
        continue
      }
      if (info.variants.has(key)) {
        errors.push("同一变体存在多张缩略图：" + main + "（" + key + "）")
        continue
      }
      info.variants.set(key, entry.name)
    } else if (info.base) {
      errors.push("同一示例存在多张基础缩略图：" + main)
    } else {
      info.base = entry.name
    }
  }
  return info
}

function validateVariant(main, key, value, errors) {
  if (!KEY_PATTERN.test(key)) {
    errors.push("variants 的 key 必须是 URL 安全字符串（字母/数字/下划线/连字符）：" + main + "（" + key + "）")
    return
  }
  if (!isPlainObject(value)) {
    errors.push("variants." + key + " 必须是对象：" + main)
    return
  }
  for (const field of Object.keys(value)) {
    if (!VARIANT_CONFIG_FIELDS.has(field)) {
      errors.push("variants." + key + " 不支持字段 " + field + "（label 请写在 example.json）：" + main)
      continue
    }
    const fieldValue = value[field]
    if (isEmptyValue(fieldValue)) {
      errors.push("variants." + key + "." + field + " 不能为空：" + main)
    }
    if (BOOLEAN_META_FIELDS.includes(field) && typeof fieldValue !== "boolean") {
      errors.push("variants." + key + "." + field + " 必须是布尔值：" + main)
    }
    if (STRING_META_FIELDS.includes(field) && typeof fieldValue !== "string") {
      errors.push("variants." + key + "." + field + " 必须是字符串：" + main)
    }
    if (ARRAY_META_FIELDS.includes(field) && !Array.isArray(fieldValue)) {
      errors.push("variants." + key + "." + field + " 必须是数组：" + main)
    }
  }
}

export function validateMeta(main, example, errors) {
  const meta = example.meta
  if (!isPlainObject(meta)) {
    errors.push("meta.json 必须是对象：" + main)
    return
  }
  if (meta.main !== undefined) {
    errors.push("meta.json 不允许手写 main（由目录自动生成）：" + main)
  }
  if (meta.hasPannel !== undefined) {
    errors.push("meta.json 不允许手写 hasPannel（由 index.vue 自动派生）：" + main)
  }
  if (meta.pannelFiles !== undefined) {
    errors.push("meta.json 不允许手写 pannelFiles（由示例目录中的 .vue 自动派生）：" + main)
  }
  if (meta.catalogs !== undefined) {
    errors.push("meta.json 不再支持 catalogs；分组/排序请写 public/config/example.json：" + main)
  }
  if (meta.order !== undefined) {
    errors.push("meta.json 不再支持 order；顺序由 example.json 数组决定：" + main)
  }
  for (const field of STRING_META_FIELDS) {
    if (meta[field] !== undefined && typeof meta[field] !== "string") {
      errors.push("字段 " + field + " 必须是字符串：" + main)
    }
  }
  if (typeof meta.name !== "string" || meta.name.trim().length === 0) {
    errors.push("缺少 name：" + main)
  }
  if (meta.thumbnail !== undefined) {
    errors.push("meta.thumbnail 已退役，请把图片放到示例目录并使用 thumbnail.jpg：" + main)
  }
  if (meta.tags !== undefined) {
    if (!Array.isArray(meta.tags)) {
      errors.push("tags 必须是字符串数组：" + main)
    } else {
      if (meta.tags.length < 1 || meta.tags.length > 3) {
        errors.push("tags 必须是 1–3 个：" + main)
      }
      const seen = new Set()
      for (const tag of meta.tags) {
        if (typeof tag !== "string" || tag.trim().length === 0) {
          errors.push("tags 不能包含空值：" + main)
          continue
        }
        if (seen.has(tag)) {
          errors.push("tags 不能重复：" + main + "（" + tag + "）")
        }
        seen.add(tag)
      }
    }
  }
  for (const field of BOOLEAN_META_FIELDS) {
    if (meta[field] !== undefined && typeof meta[field] !== "boolean") {
      errors.push("字段 " + field + " 必须是布尔值：" + main)
    }
  }
  for (const field of ARRAY_META_FIELDS) {
    if (meta[field] !== undefined && !Array.isArray(meta[field])) {
      errors.push("字段 " + field + " 必须是数组：" + main)
    }
  }
  if (meta.variants !== undefined) {
    if (!isPlainObject(meta.variants)) {
      errors.push("variants 必须是对象：" + main)
    } else {
      for (const key of Object.keys(meta.variants).sort()) {
        validateVariant(main, key, meta.variants[key], errors)
      }
    }
  }
}

export function buildBaseConfig(example) {
  const { main, dir, meta } = example
  const config = {}
  for (const key of CONFIG_FIELD_ORDER) {
    if (key === "hasPannel" || key === "pannelFiles" || key === "devOnly") {
      continue
    }
    if (meta[key] !== undefined) {
      config[key] = meta[key]
    }
  }
  for (const key of Object.keys(meta).sort()) {
    if (RESERVED_META_FIELDS.has(key) || config[key] !== undefined) {
      continue
    }
    config[key] = meta[key]
  }
  if (exists(path.join(dir, "index.vue"))) {
    config.hasPannel = true
  }
  const panelFiles = collectPanelFiles(dir, main)
  if (panelFiles) {
    config.pannelFiles = panelFiles
  }
  if (meta.devOnly === true) {
    config.devOnly = true
  }
  if (example.thumbnailInfo && example.thumbnailInfo.base) {
    config.thumbnail = example.main + "/" + example.thumbnailInfo.base
  }
  for (const key of Object.keys(config)) {
    if (isEmptyValue(config[key])) {
      delete config[key]
    }
  }
  return orderConfigFields(config)
}

export function buildConfigForRef(example, key, errors) {
  const base = buildBaseConfig(example)
  if (!key) {
    return base
  }
  const variants = isPlainObject(example.meta.variants) ? example.meta.variants : {}
  if (!Object.prototype.hasOwnProperty.call(variants, key)) {
    errors.push("分组树引用了不存在的配置变体：" + example.main + "#" + key)
    return base
  }
  const overrides = {}
  for (const field of VARIANT_CONFIG_FIELDS) {
    if (variants[key][field] !== undefined) {
      overrides[field] = variants[key][field]
    }
  }
  const variantThumbnail = example.thumbnailInfo && example.thumbnailInfo.variants.get(key)
  if (variantThumbnail) {
    overrides.thumbnail = example.main + "/" + variantThumbnail
  }
  const merged = { ...base, ...overrides }
  for (const field of Object.keys(merged)) {
    if (isEmptyValue(merged[field])) {
      delete merged[field]
    }
  }
  if (typeof merged.name !== "string" || merged.name.trim().length === 0) {
    errors.push("变体覆盖后缺少 name：" + example.main + "#" + key)
    return base
  }
  return orderConfigFields(merged)
}

function validateManifestNode(node, level, label, errors, seenNames) {
  if (!isPlainObject(node)) {
    errors.push(label + " 必须是对象")
    return
  }
  const allowed = level === "category" ? CATEGORY_FIELDS : GROUP_FIELDS
  for (const field of Object.keys(node)) {
    if (!allowed.has(field)) {
      // devOnly 是示例自身的发布状态，只写 meta.json；分类/分组不承载状态
      errors.push(field === "devOnly" ? label + " 不支持字段 devOnly；请写在该示例的 meta.json" : label + " 不支持字段 " + field)
    }
  }
  if (typeof node.name !== "string" || node.name.trim().length === 0) {
    errors.push(label + " 缺少 name")
  } else {
    if (seenNames.has(node.name)) {
      errors.push(label + " 名称重复：" + node.name)
    }
    seenNames.add(node.name)
  }
  for (const field of ["icon", "details"]) {
    if (node[field] !== undefined && typeof node[field] !== "string") {
      errors.push(label + "." + field + " 必须是字符串")
    }
  }
  if (!Array.isArray(node.children)) {
    errors.push(label + " 缺少 children 数组")
  }
}

function validateManifestTree(manifest, label, errors) {
  if (!Array.isArray(manifest)) {
    errors.push(label + " 必须是数组")
    return
  }
  const categoryNames = new Set()
  for (const [categoryIndex, category] of manifest.entries()) {
    validateManifestNode(category, "category", label + "[" + categoryIndex + "]", errors, categoryNames)
    if (!category || !Array.isArray(category.children)) {
      continue
    }
    const groupNames = new Set()
    for (const [groupIndex, group] of category.children.entries()) {
      validateManifestNode(group, "group", label + "[" + categoryIndex + "].children[" + groupIndex + "]", errors, groupNames)
      if (!group || !Array.isArray(group.children)) {
        continue
      }
      for (const [leafIndex, leaf] of group.children.entries()) {
        const leafLabel = label + "[" + categoryIndex + "].children[" + groupIndex + "].children[" + leafIndex + "]"
        if (!isPlainObject(leaf)) {
          errors.push(leafLabel + " 必须是对象")
          continue
        }
        for (const field of Object.keys(leaf)) {
          if (!LEAF_FIELDS.has(field)) {
            errors.push(leafLabel + " 只允许 main/key/label，发现：" + field)
          }
        }
        if (!isSafeMain(leaf.main)) {
          errors.push(leafLabel + " 的 main 非法：" + String(leaf.main))
        }
        if (leaf.key !== undefined && (typeof leaf.key !== "string" || !KEY_PATTERN.test(leaf.key))) {
          errors.push(leafLabel + " 的 key 非法：" + String(leaf.key))
        }
        if (leaf.label !== undefined && (typeof leaf.label !== "string" || leaf.label.trim().length === 0)) {
          errors.push(leafLabel + " 的 label 非法：" + String(leaf.label))
        }
      }
    }
  }
}

export function loadManualManifest(root, relativeFile, errors) {
  const file = path.join(root, relativeFile)
  if (!exists(file)) {
    errors.push("缺少手写分组清单：" + relativeFile)
    return []
  }
  try {
    const value = readJson(file)
    validateManifestTree(value, relativeFile, errors)
    return Array.isArray(value) ? value : []
  } catch (error) {
    errors.push(relativeFile + " 解析失败：" + (error && error.message))
    return []
  }
}

export function validateManifestRefs(manifest, examples, label, errors) {
  for (const leaf of collectLeaves(manifest)) {
    if (!isSafeMain(leaf.main)) {
      continue
    }
    const example = examples.get(leaf.main)
    if (!example) {
      errors.push(label + " 引用的示例不存在：" + leaf.main)
      continue
    }
    if (leaf.key !== undefined) {
      const variants = isPlainObject(example.meta.variants) ? example.meta.variants : {}
      if (!Object.prototype.hasOwnProperty.call(variants, leaf.key)) {
        errors.push(label + " 引用了不存在的配置变体：" + leaf.main + "#" + leaf.key)
      }
    }
  }
}

function collectRefs(manifest) {
  const seen = new Set()
  const refs = []
  for (const leaf of collectLeaves(manifest)) {
    const id = configIdOfLeaf(leaf)
    if (!id || seen.has(id)) {
      continue
    }
    seen.add(id)
    refs.push({ main: leaf.main, key: leaf.key })
  }
  return refs
}

function buildAllConfigs(refs, examples, errors) {
  const config = {}
  for (const ref of refs) {
    const example = examples.get(ref.main)
    if (!example) {
      continue
    }
    const id = ref.key ? ref.main + "#" + ref.key : ref.main
    const value = buildConfigForRef(example, ref.key, errors)
    if (config[id] && JSON.stringify(config[id]) !== JSON.stringify(value)) {
      errors.push("同一配置 id 生成了不同配置：" + id)
      continue
    }
    config[id] = value
  }
  return config
}

/** 构建用：去掉配置里 devOnly 的叶子，并清掉过滤后为空的分类/分组 */
export function filterManifestForBuild(manifest, configMap, errors = []) {
  const output = []
  for (const category of manifest) {
    if (!isPlainObject(category)) {
      continue
    }
    const groups = []
    for (const group of category.children || []) {
      if (!isPlainObject(group)) {
        continue
      }
      const leaves = []
      for (const leaf of group.children || []) {
        const id = configIdOfLeaf(leaf)
        const config = id ? configMap[id] : undefined
        if (!config) {
          errors.push("构建清单引用缺少配置：" + String(id))
          continue
        }
        if (config.devOnly === true) {
          continue
        }
        leaves.push(orderLeafFields(leaf))
      }
      if (leaves.length > 0) {
        groups.push({ ...pickFields(group, GROUP_FIELD_ORDER), children: leaves })
      }
    }
    if (groups.length > 0) {
      output.push({ ...pickFields(category, CATEGORY_FIELD_ORDER), children: groups })
    }
  }
  return output
}

function pickConfigMap(refs, allConfigs) {
  const result = {}
  for (const ref of refs) {
    const id = ref.key ? ref.main + "#" + ref.key : ref.main
    if (allConfigs[id]) {
      result[id] = allConfigs[id]
    }
  }
  return result
}

/**
 * 列表页拼音搜索索引：显示名 → 无声调拼音音节（空格分隔，ü 归一为 v）。
 *
 * - 显示名取分组树 label 覆盖后的名称，即列表页实际展示的文本；同一显示名只写一条。
 * - 只收录中文音节：英文/数字部分由运行时按名称直接匹配覆盖，首字母缩写也只取中文字。
 * - 键名按码点排序，保证生成物与 `--check` 比较不受遍历顺序影响。
 *
 * @param {Array<Array<object>>} manifests 分组树数组
 * @param {Record<string, object>} configMap 完整配置 map（id → 配置）
 * @returns {Record<string, string>} 显示名 → 拼音音节
 */
export function buildPinyinIndex(manifests, configMap) {
  const index = {}
  for (const manifest of manifests) {
    for (const leaf of collectLeaves(manifest)) {
      const name = resolveLeafDisplayName(leaf, configMap)
      if (!name || index[name] !== undefined) {
        continue
      }
      const syllables = toPinyinSyllables(name)
      if (syllables) {
        index[name] = syllables
      }
    }
  }
  return Object.fromEntries(
    Object.keys(index)
      .sort()
      .map((name) => [name, index[name]])
  )
}

/**
 * 分组树叶子的实际显示名：label 覆盖优先，否则取配置 map 的 name。
 * @param {object} leaf 分组树叶子
 * @param {Record<string, object>} configMap 配置 map（id → 配置）
 * @returns {string} 显示名；无法确定时返回空串
 */
export function resolveLeafDisplayName(leaf, configMap) {
  const label = leaf && typeof leaf.label === "string" ? leaf.label.trim() : ""
  if (label) {
    return label
  }
  const configId = configIdOfLeaf(leaf)
  const config = configId && configMap ? configMap[configId] : undefined
  return config && typeof config.name === "string" ? config.name.trim() : ""
}

/** 取文本中文字符的无声调拼音音节（空格分隔，ü→v）；无中文时返回空串 */
function toPinyinSyllables(text) {
  const hanOnly = text.replace(/[^\u4e00-\u9fa5]/g, "")
  if (!hanOnly) {
    return ""
  }
  return pinyin(hanOnly, { toneType: "none" }).split(/\s+/).filter(Boolean).join(" ").replace(/ü/g, "v").toLowerCase()
}

export function generateManifests(options = {}) {
  const root = options.root || process.cwd()
  const mode = options.mode || "build"
  const config = DEFAULT_CONFIG
  const errors = []
  const warnings = []
  const examples = scanExampleDirs(root, config.ignore, errors)
  const functional = loadManualManifest(root, MANUAL_MANIFEST_FILE, errors)

  for (const example of examples.values()) {
    validateMeta(example.main, example, errors)
    example.thumbnailInfo = collectThumbnailInfo(example, errors)
  }
  validateManifestRefs(functional, examples, MANUAL_MANIFEST_FILE, errors)

  const allRefs = collectRefs(functional)
  const allConfigs = buildAllConfigs(allRefs, examples, errors)
  const buildRelease = filterManifestForBuild(functional, allConfigs)
  const buildConfig = pickConfigMap(collectRefs(buildRelease), allConfigs)
  const searchIndex = buildPinyinIndex([functional], allConfigs)
  const release = mode === "build" ? buildRelease : functional

  const referencedMains = new Set(allRefs.map((ref) => ref.main))
  let devOnly = 0
  for (const leaf of collectLeaves(functional)) {
    const id = configIdOfLeaf(leaf)
    if (id && allConfigs[id] && allConfigs[id].devOnly === true) {
      devOnly++
    }
  }

  const invalidDepthMains = [...examples.keys()].filter((main) => {
    const depth = main.split("/").length
    return depth < 2 || depth > 3
  })
  if (invalidDepthMains.length > 0) {
    warnings.push("目录深度不在 2–3 层的示例 " + invalidDepthMains.length + " 个（P1.7 规范后消除）")
  }
  const invalidNameMains = [...examples.keys()].filter((main) => !isValidExampleMainName(main))
  if (invalidNameMains.length > 0) {
    warnings.push("目录名不符合命名规范（API 名 camelCase / 限定词 kebab-case）的示例 " + invalidNameMains.length + " 个")
  }

  return {
    mode,
    source: functional,
    release,
    config: allConfigs,
    buildRelease,
    buildConfig,
    searchIndex,
    errors,
    warnings,
    stats: {
      examples: examples.size,
      sourceEntries: collectLeaves(functional).length,
      releaseEntries: collectLeaves(release).length,
      configEntries: Object.keys(allConfigs).length,
      buildEntries: collectLeaves(buildRelease).length,
      buildConfigEntries: Object.keys(buildConfig).length,
      pinyinEntries: Object.keys(searchIndex).length,
      devOnly,
      notPublished: examples.size - referencedMains.size,
    },
  }
}

/** 供 Vite 构建插件使用：手写源 + 完整配置 map → dist 运行清单 */
export function loadBuildRuntimeManifest(root) {
  const errors = []
  const source = loadManualManifest(root, MANUAL_MANIFEST_FILE, errors)
  const configFile = path.join(root, CONFIG_MAP_FILE)
  let config = {}
  if (!exists(configFile)) {
    errors.push("缺少 " + CONFIG_MAP_FILE + "；请先运行 npm run generate:examples -- --mode build")
  } else {
    try {
      config = readJson(configFile)
      if (!isPlainObject(config)) {
        errors.push(CONFIG_MAP_FILE + " 必须是对象")
        config = {}
      }
    } catch (error) {
      errors.push(CONFIG_MAP_FILE + " 解析失败：" + (error && error.message))
    }
  }
  const release = filterManifestForBuild(source, config, errors)
  if (errors.length > 0) {
    throw new Error("[example-manifest] " + errors.join("；"))
  }
  const configMap = pickConfigMap(collectRefs(release), config)
  return {
    release,
    config: configMap,
    // 拼音索引只收录发布清单用到的显示名，开发中示例的名称不进入产物
    searchIndex: buildPinyinIndex([release], configMap),
  }
}
