/**
 * Monaco Editor 原生 ESM worker 接入（Vite `?worker`）
 * 替代停更的 vite-plugin-monaco-editor：@marsgis/editor 内部加载 monaco-editor，
 * worker 通过全局 self.MonacoEnvironment.getWorker 获取，必须在编辑器首次渲染前执行本模块。
 * D001：实测编辑器仅请求 editorWorkerService 与 typescript 两类 worker，按实际语言子集接入。
 */
// monaco-editor 0.57 起 package.json exports 把深层模块统一映射到 esm/vs 下，路径需去掉 esm/vs 前缀
import type { Environment } from "monaco-editor/editor/editor.api"
import EditorWorker from "monaco-editor/editor/editor.worker?worker"
import TsWorker from "monaco-editor/language/typescript/ts.worker?worker"

const monacoEnvironment: Environment = {
  getWorker(_workerId: string, label: string) {
    if (label === "typescript" || label === "javascript") {
      return new TsWorker()
    }
    return new EditorWorker()
  },
}

self.MonacoEnvironment = monacoEnvironment
