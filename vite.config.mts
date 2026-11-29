import path from "path"
import type { ConfigEnv } from "vite"
import { defineConfig, loadEnv } from "vite" // 帮手函数，这样不用 jsdoc 注解也可以获取类型提示
import vue from "@vitejs/plugin-vue"
import { createExamplePlugins } from "./build/vite-plugins.mts"

export default ({ mode, command }: ConfigEnv) => {
  const root = process.cwd()
  // 获取 .env 文件里定义的环境变量
  const ENV = loadEnv(mode, root)
  // 缩略图默认随示例目录（default 构建），部署到 CDN 时用 VITE_THUMBNAIL_PUBLIC_PATH 显式指定前缀。
  const thumbnailPublicPath = ENV.VITE_THUMBNAIL_PUBLIC_PATH || ""
  // 插件加载哪些、顺序如何由 build/vite-plugins.mts 统一维护
  const examplePlugins = createExamplePlugins({ command, mode })

  console.log(`当前环境信息：`, mode)
  console.log(`ENV：`, ENV)
  console.log(`缩略图前缀：`, thumbnailPublicPath || "跟随示例目录")

  return defineConfig({
    base: ENV.VITE_BASE_URL,
    server: {
      host: "localhost",
      port: 2001,
      // 依赖预构建产物用固定 ?v= 哈希 + immutable 缓存：覆盖 @marsgis/editor 产物后，
      // 浏览器会长期复用旧 bundle（表现为"改了没效果"）。dev 下统一改为协商缓存，靠 ETag 复用。
      headers: {
        "Cache-Control": "no-cache",
      },
    },
    define: {
      "process.env": {
        mode,
        BASE_URL: ENV.VITE_BASE_URL,
        EXAMPLE_SOURCE_PATH: ENV.VITE_EXAMPLE_SOURCE_PATH,
        MARS2D_HOST: ENV.VITE_MARS2D_HOST,
        THUMBNAIL_PUBLIC_PATH: thumbnailPublicPath,
      },
    },
    resolve: {
      alias: {
        "@": path.resolve(root, "src"),
        "@mars": path.join(root, "src"),
      },
      extensions: [".js", ".ts", ".jsx", ".tsx", ".json"],
    },
    optimizeDeps: {
      // 显式 include 参与依赖哈希计算：本地覆盖 @marsgis/editor 产物后可借此让旧 ?v= 缓存失效
      include: ["@marsgis/editor"],
    },
    json: {
      // 支持从 .json 文件中进行按名导入
      namedExports: true,
      stringify: false,
    },
    css: {
      // 限并发：大量 .vue 内联 less 与全量注入 base.less 时，worker 池并发过高会触发 [vite:css] [less] timed-out（I001 / D001）
      preprocessorMaxWorkers: 4,
      preprocessorOptions: {
        less: {
          javascriptEnabled: true,
          additionalData: `@import "${path.resolve(root, "src/components/mars-ui/base.less")}";`,
        },
      },
    },
    build: {
      // 输出路径
      outDir: path.join("./dist", ENV.VITE_BASE_URL),
      // 小于此阈值的导入或引用资源将内联为 base64 编码， 以避免额外的http请求， 设置为 0, 可以完全禁用此项，
      assetsInlineLimit: 4096,
      // 启动 / 禁用 CSS 代码拆分
      cssCodeSplit: true,
      // 构建后是否生成 soutrce map 文件
      sourcemap: false,
      // 自定义rollup-commonjs插件选项
      commonjsOptions: {
        include: /node_modules|packages/,
      },
      // 静态资源文件生成的目录
      assetsDir: "example/assets-vue",
      // mars2d/echarts/monaco 单库均超过 1MB，放宽阈值，避免预期内的体积告警淹没真实告警
      chunkSizeWarningLimit: 6000,
      // 自定义底层的 Rollup 打包配置
      rollupOptions: {
        input: {
          index: path.resolve(root, "index.html"),
          editor: path.resolve(root, "example-editor.html"),
          read: path.resolve(root, "example-read.html"),
        },
        output: {
          chunkFileNames: "example/assets-vue/js/[name]-[hash].js",
          entryFileNames: "example/assets-vue/js/[name]-[hash].js",
          assetFileNames: "example/assets-vue/[ext]/[name]-[hash].[ext]",
          // 按依赖大类分包：避免 monaco/echarts 等大库与业务代码挤在同一个 common chunk
          manualChunks(id: string) {
            if (!id.includes("node_modules")) {
              return undefined
            }
            if (/[\\/](echarts|zrender|echarts-gl)[\\/]/.test(id)) {
              return "echarts"
            }
            if (/[\\/]monaco-editor[\\/]|[\\/]@marsgis[\\/]editor[\\/]/.test(id)) {
              return "monaco"
            }
            if (/[\\/]ant-design-vue[\\/]|[\\/]@ant-design[\\/]/.test(id)) {
              return "antd"
            }
            if (/[\\/]leaflet[\\/]|[\\/]mars2d(-[a-z]+)*[\\/]/.test(id)) {
              return "mars2d"
            }
            return "vendor"
          },
        },
      },
      // 当设置为 true, 构建后将会生成 manifest.json 文件
      manifest: false,
      // minify 使用 Vite 默认的 esbuild，无需额外依赖
      // 设置为false 来禁用将构建好的文件写入磁盘
      write: true,
      // 默认情况下 若 outDir 在 root 目录下， 则 Vite 会在构建时清空该目录。
      emptyOutDir: true,
    },
    plugins: [
      // 面板 glob 收敛必须在 Vue 编译前；其余插件的顺序由 build/vite-plugins.mts 维护
      ...examplePlugins.beforeVue,
      vue(),
      ...examplePlugins.afterVue,
    ],
  })
}
