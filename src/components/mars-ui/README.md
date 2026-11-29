
## mars-ui介绍

## 依赖库
- [Ant Design Vue](https://next.antdv.com/components/overview-cn/)：UI 控件库
- [IconPark](https://iconpark.oceanengine.com/official)：UI 图标库


## 将mars-ui集成到自己的项目中

> 前提条件：需要 2 个项目的技术栈基本是一致的，比如`vue3+ts+ant-design-vue`等


### 流程概览：

需要拷贝的目录和文件：

- `/src/components/mars-ui` 拷贝到 `/src/components/mars-ui`

需要修改自己项目的文件：

- `package.json`
- `vite.config.mts` 或 `vue.config.js`
- `src/main.ts`
- 需要加地图的`vue文件`

![image](http://mars2d.cn/dev/img/guide/project-vue-hebing.jpg)

### 1. 拷贝src/components/mars-ui文件夹
### 2. 在 main.ts 文件中进行集成

```js
import "./components/mars-ui/common";
import MarsUIInstall from "./components/mars-ui";


MarsUIInstall(app);
```
### 3. 安装相关依赖
```json
  "dependencies": {
    "@icon-park/svg": "^1.4.2",
    "ant-design-vue": "^4.2.6",
    "lodash-es": "^4.18.1",
    "nprogress": "^0.2.0",
    "vue": "^3.5.46",
    "vue-color-kit": "^1.0.6"
  },
```

### 4. 配置 vite 文件

mars-ui 的 less 变量需要在构建时注入，配置 `css.preprocessorOptions.less.additionalData` 即可（本仓库完整配置见 `vite.config.mts`）：

```js
export default defineConfig({
  css: {
    preprocessorOptions: {
      less: {
        javascriptEnabled: true,
        additionalData: `@import "${path.resolve(__dirname, "src/components/mars-ui/base.less")}";`,
      },
    },
  },
})
```

ant-design-vue 4 使用 CSS-in-JS，组件样式随组件引入，无需额外的样式导入插件。

### 5. 使用
参考实例，使用对应的标签

mars-ui 的样式已收敛在组件作用域内；接入后请检查项目全局样式对 UI 的影响，必要时调整覆盖样式以保证显示正常。
