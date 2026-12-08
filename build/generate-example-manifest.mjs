#!/usr/bin/env node
/**
 * 示例配置 map + 列表页拼音索引生成器（只写 public/config/ 下的生成物）。
 *
 * 真源：
 * - src/example/<main>/meta.json：示例配置 + variants；
 * - public/config/example.json：手写功能分组树。
 *
 * 生成：
 * - public/config/example-config.json：被分组树引用的配置，id 为 main 或 main#key；
 * - public/config/example-pinyin.json：分组树显示名 → 拼音音节，供列表面板做拼音搜索。
 *
 * 注意：
 * - 不再生成 example.json；它由人维护，数组顺序即展示顺序；
 * - 构建产物中的 example.json / example-config.json / example-pinyin.json 由 Vite 插件
 *   按 devOnly 过滤后写入 dist。
 *
 * 用法：
 *   node build/generate-example-manifest.mjs --mode dev
 *   node build/generate-example-manifest.mjs --mode build
 *   node build/generate-example-manifest.mjs --mode build --check
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { CONFIG_MAP_FILE, PINYIN_INDEX_FILE, generateManifests, readJson, writeJson } from "./example-manifest-core.mjs"

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url))
const PROJECT_ROOT = path.resolve(SCRIPT_DIR, "..")

export { generateManifests }

/**
 * 运行清单生成/校验，供 CLI 和其他脚本调用。
 * @param {string[]} argv `--mode dev|build`、`--check`
 * @returns {number} 退出码（0 成功）
 */
export function runManifestCommand(argv = process.argv.slice(2)) {
  try {
    return runManifest(argv)
  } catch (error) {
    console.error("[examples] 生成失败：", error instanceof Error ? error.stack || error.message : error)
    return 1
  }
}

function parseArgs(argv) {
  const args = { mode: "build", check: false, help: false }
  for (let index = 0; index < argv.length; index++) {
    const item = argv[index]
    if (item === "--mode" || item === "-m") {
      args.mode = argv[++index]
    } else if (item.startsWith("--mode=")) {
      args.mode = item.slice("--mode=".length)
    } else if (item === "--check") {
      args.check = true
    } else if (item === "--help" || item === "-h") {
      args.help = true
    } else {
      throw new Error("未知参数：" + item)
    }
  }
  if (args.mode !== "dev" && args.mode !== "build") {
    throw new Error("--mode 只能是 dev 或 build：" + args.mode)
  }
  return args
}

function reportWarnings(warnings) {
  if (!warnings || warnings.length === 0) {
    return
  }
  console.warn("[examples] 警告 " + warnings.length + " 项：")
  warnings.forEach((item, index) => console.warn("  " + (index + 1) + ". " + item))
}

function summary(result) {
  return (
    "示例 " +
    result.stats.examples +
    "，手写功能条目 " +
    result.stats.sourceEntries +
    "，build 功能 " +
    result.stats.buildEntries +
    "，配置 " +
    result.stats.configEntries +
    "（build 引用 " +
    result.stats.buildConfigEntries +
    "），拼音索引 " +
    result.stats.pinyinEntries
  )
}

function runManifest(argv) {
  let args
  try {
    args = parseArgs(argv)
  } catch (error) {
    console.error("[examples] " + error.message)
    return 1
  }
  if (args.help) {
    console.log("用法：node build/generate-example-manifest.mjs [--mode dev|build] [--check]")
    return 0
  }

  const result = generateManifests({ root: PROJECT_ROOT, mode: args.mode })
  if (result.errors.length > 0) {
    console.error("[examples] 校验失败，共 " + result.errors.length + " 项：")
    result.errors.forEach((item) => console.error("  - " + item))
    reportWarnings(result.warnings)
    return 1
  }

  const configFile = path.join(PROJECT_ROOT, CONFIG_MAP_FILE)
  const pinyinFile = path.join(PROJECT_ROOT, PINYIN_INDEX_FILE)
  const outputs = [
    { file: configFile, value: result.config, label: "配置 map" },
    { file: pinyinFile, value: result.searchIndex, label: "拼音索引" },
  ]
  if (args.check) {
    const stale = outputs.find((item) => fs.existsSync(item.file) && JSON.stringify(readJson(item.file)) !== JSON.stringify(item.value))
    if (stale) {
      console.error("[examples] " + stale.label + "与源不一致：" + path.relative(PROJECT_ROOT, stale.file).replace(/\\/g, "/"))
      console.error("           请运行 npm run generate:examples -- --mode " + args.mode)
      return 1
    }
    reportWarnings(result.warnings)
    console.log("[examples] 校验通过（" + args.mode + "）：" + summary(result))
    return 0
  }

  outputs.forEach((item) => writeJson(item.file, item.value))
  reportWarnings(result.warnings)
  console.log("[examples] 已生成清单生成物（" + args.mode + "）：" + summary(result))
  return 0
}

function isCli() {
  const entry = process.argv[1]
  return Boolean(entry) && path.resolve(entry) === fileURLToPath(import.meta.url)
}

if (isCli()) {
  process.exitCode = runManifestCommand(process.argv.slice(2))
}
