import fs from "node:fs"
import path from "node:path"
import type { Plugin, ResolvedConfig } from "vite"
import { loadBuildRuntimeManifest } from "./example-manifest-core.mjs"

/**
 * 示例工程 Vite 插件统一入口。
 *
 * - 源码转换：dev 下把示例 map.js 转成浏览器可直接执行的脚本；.vue 与 widgets 的 map.ts
 *   改为读取 window 上的全局对象，避免把 SDK 打进这些模块。
 * - 构建产物（closeBundle 内按顺序）：拷贝发布清单内的示例目录 → 写入过滤后的
 *   example.json / example-config.json → 清理第三方 package.json 与失效的 sourceMappingURL。
 *
 * @copyright mars2d.cn
 */
export interface ExamplePluginsOptions {
  command: "build" | "serve"
  mode: string
}

export interface ExamplePlugins {
  beforeVue: Plugin[]
  afterVue: Plugin[]
}

export function createExamplePlugins({ command, mode }: ExamplePluginsOptions): ExamplePlugins {
  return {
    beforeVue: [],
    afterVue: command === "build" ? [createTransformPlugin(mode), createBuildPlugin()] : [createTransformPlugin(mode)],
  }
}

/** 示例源码转换（serve / build 共用） */
function createTransformPlugin(mode: string): Plugin {
  return {
    name: "transform-example",
    load(id: string) {
      if (id.endsWith(".vue") || /widgets\/.*\/map.ts/.test(id)) {
        const data = fs.readFileSync(id)
        let source = data.toString()

        if (source.indexOf(`from "./map.js"`) !== -1) {
          source = source.replace(/import \* as (\S*) from "\.\/map\.js"/g, "const $1 = window.mapWork")
        }
        if (source.indexOf(`from "mars2d"`) !== -1) {
          source = source.replace(/import \* as (\S*) from "mars2d"/g, "const $1 = window.mars2d")
        }
        return source
      }
    },
    transform(source: string, id: string) {
      let code = source
      // 示例目录下的 map.js 在 dev 模式下转成可直接在浏览器运行的脚本
      if (/example\/.*\/map.js/.test(id) && mode === "development") {
        code = code.replace(new RegExp("export let ", "gm"), "var ")
        code = code.replace(new RegExp("export const ", "gm"), "var ")
        code = code.replace(new RegExp("export ", "gm"), "")
        code = code.replace(new RegExp("import ", "gm"), "// import ")
        code = code.replace("const L = mars2d.L", "")
      }
      return { code }
    },
  }
}

/** 构建期产物：拷贝示例 → 写清单 → 清理 */
function createBuildPlugin(): Plugin {
  let config: ResolvedConfig

  return {
    name: "mars2d:build-export",
    apply: "build",
    configResolved(resolved) {
      config = resolved
    },
    closeBundle() {
      const root = config.root
      const outDir = path.resolve(root, config.build.outDir)
      const { release, config: configMap } = loadBuildRuntimeManifest(root)
      copyExamples(root, outDir, release)
      writeManifest(outDir, release, configMap)
      pruneOutDir(outDir)
    },
  }
}

/**
 * 按发布清单拷贝示例目录：
 * - 只复制过滤后的功能清单中的 main，devOnly/未登记示例不会进产物；
 * - meta.json 是构建期元数据，不复制到运行目录。
 */
function copyExamples(root: string, outDir: string, release: unknown[]): void {
  const exampleRoot = path.join(root, "src", "example")
  const targetRoot = path.join(outDir, "example")
  const mains = [
    ...new Set(
      collectLeaves(release)
        .map((leaf) => leaf.main)
        .filter((main): main is string => typeof main === "string")
    ),
  ]
  if (mains.length === 0) {
    throw new Error("[copy-examples] 发布清单中没有可拷贝的 main，终止构建")
  }

  let fileCount = 0
  for (const main of mains.sort()) {
    if (!isSafeMain(main)) {
      throw new Error("[copy-examples] 非法的示例 main：" + main)
    }
    const source = path.join(exampleRoot, ...main.split("/"))
    if (!fs.existsSync(path.join(source, "map.js"))) {
      throw new Error("[copy-examples] 清单中的示例目录或 map.js 不存在：" + main)
    }
    fs.rmSync(path.join(targetRoot, ...main.split("/")), { recursive: true, force: true })
    fs.cpSync(source, path.join(targetRoot, ...main.split("/")), {
      recursive: true,
      filter: (sourcePath) => path.basename(sourcePath) !== "meta.json",
    })
    fileCount += countFiles(source)
  }
  console.log("[copy-examples] 已按发布清单拷贝 " + mains.length + " 个示例目录（" + fileCount + " 个文件）")
}

/** 写入过滤后的运行清单：去掉 devOnly 叶子，并把配置 map 收敛到清单实际引用的 id */
function writeManifest(outDir: string, release: unknown[], configMap: Record<string, unknown>): void {
  const targetDir = path.join(outDir, "config")
  fs.mkdirSync(targetDir, { recursive: true })
  fs.writeFileSync(path.join(targetDir, "example.json"), JSON.stringify(release, null, 2) + "\n", "utf8")
  fs.writeFileSync(path.join(targetDir, "example-config.json"), JSON.stringify(configMap, null, 2) + "\n", "utf8")
  console.log("[build-example-manifest] 已写入发布清单：功能 " + collectLeaves(release).length + " 条，配置 " + Object.keys(configMap).length + " 条")
}

/** 清理产物：vite 会把 public/ 整体复制进 outDir，删掉第三方 package.json 并去掉失效的 sourceMappingURL */
function pruneOutDir(dir: string): void {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      pruneOutDir(fullPath)
    } else if (entry.name === "package.json") {
      fs.rmSync(fullPath, { force: true })
    } else if (entry.name.endsWith(".js")) {
      stripSourceMappingUrl(fullPath)
    }
  }
}

const SOURCE_MAPPING_URL = /(?:\/\/[#@][ \t]*sourceMappingURL=[^\r\n]*\s*|\/\*[#@][ \t]*sourceMappingURL=[\s\S]*?\*\/\s*)$/

function stripSourceMappingUrl(file: string): void {
  const source = fs.readFileSync(file, "utf8")
  const stripped = source.replace(SOURCE_MAPPING_URL, "")
  if (stripped !== source) {
    fs.writeFileSync(file, stripped)
  }
}

interface ManifestLeaf {
  main?: string
}

function collectLeaves(value: unknown): ManifestLeaf[] {
  if (!Array.isArray(value)) {
    return []
  }
  const leaves: ManifestLeaf[] = []
  for (const category of value) {
    const children = category && typeof category === "object" ? (category as { children?: unknown[] }).children : undefined
    if (!Array.isArray(children)) {
      continue
    }
    for (const group of children) {
      const groupChildren = group && typeof group === "object" ? (group as { children?: unknown[] }).children : undefined
      if (!Array.isArray(groupChildren)) {
        continue
      }
      for (const leaf of groupChildren) {
        if (leaf && typeof leaf === "object") {
          leaves.push(leaf as ManifestLeaf)
        }
      }
    }
  }
  return leaves
}

function isSafeMain(main: string): boolean {
  if (!main || main.startsWith("/") || main.includes("\\") || main.includes("..")) {
    return false
  }
  return /^[A-Za-z0-9._/-]+$/.test(main)
}

function countFiles(dir: string): number {
  return fs.readdirSync(dir, { withFileTypes: true }).reduce((sum, entry) => {
    if (entry.isDirectory()) {
      return sum + countFiles(path.join(dir, entry.name))
    }
    return sum + (entry.name === "meta.json" ? 0 : 1)
  }, 0)
}
