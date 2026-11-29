#!/usr/bin/env node
/**
 * 示例配置 map 生成器（只写 public/config/example-config.json）。
 *
 * 真源：
 * - src/example/<main>/meta.json：示例配置 + variants；
 * - public/config/example.json：手写功能分组树。
 *
 * 生成：
 * - public/config/example-config.json：被分组树引用的配置，id 为 main 或 main#key。
 *
 * 注意：
 * - 不再生成 example.json；它由人维护，数组顺序即展示顺序；
 * - 构建产物中的 example.json/example-config.json 由 Vite 插件按 devOnly 过滤后写入 dist。
 *
 * 用法：
 *   node build/generate-example-manifest.mjs --mode dev
 *   node build/generate-example-manifest.mjs --mode build
 *   node build/generate-example-manifest.mjs --mode build --check
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { CONFIG_MAP_FILE, generateManifests, readJson, writeJson } from "./example-manifest-core.mjs"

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
    "）"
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
  if (args.check) {
    if (fs.existsSync(configFile) && JSON.stringify(readJson(configFile)) !== JSON.stringify(result.config)) {
      console.error("[examples] 配置 map 与源不一致：" + CONFIG_MAP_FILE)
      console.error("           请运行 npm run generate:examples -- --mode " + args.mode)
      return 1
    }
    reportWarnings(result.warnings)
    console.log("[examples] 校验通过（" + args.mode + "）：" + summary(result))
    return 0
  }

  writeJson(configFile, result.config)
  reportWarnings(result.warnings)
  console.log("[examples] 已生成配置 map（" + args.mode + "）：" + summary(result))
  return 0
}

function isCli() {
  const entry = process.argv[1]
  return Boolean(entry) && path.resolve(entry) === fileURLToPath(import.meta.url)
}

if (isCli()) {
  process.exitCode = runManifestCommand(process.argv.slice(2))
}
