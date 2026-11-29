/// <reference types="vite/client" />
/**
 * 统一定义ts模块类型
 * @copyright mars2d.cn
 * @author 木遥 2022-01-01
 */

declare module "*.vue" {
  import { DefineComponent } from "vue"
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-empty-object-type
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare module "nprogress" {
  const nprogress: any
  export default nprogress
}

// lodash-es 未随包提供类型声明，且本步不改依赖（不新增 @types/lodash-es）；只声明项目实际使用的方法
declare module "lodash-es" {
  const lodash: {
    camelCase: (value: string) => string
    upperFirst: (value: string) => string
  }
  export default lodash
  export function clamp(value: number, lower: number, upper: number): number
  export function cloneDeep<T>(value: T): T
}
