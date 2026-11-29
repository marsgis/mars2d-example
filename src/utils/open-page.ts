/**
 * 示例打开页配置
 *
 * 列表工具条下拉（components/mars-work/example-list.vue）负责展示选项，列表页跳转
 * （pages/index/App.vue）负责拼目标地址。两者必须共用同一份 value → 目标页映射：
 * 分散维护时容易改了一处漏一处，出现「下拉选了 A、实际打开 B」且界面看不出原因的问题。
 *
 * 本模块只管「打开哪个页面、固定带哪些参数」；示例的 id 与自身 params 由跳转方拼接。
 * query 用于页面固定状态参数，例如编辑页 panel=1 进入即展开代码区。
 *
 * @copyright mars2d.cn
 */

/** 示例打开页配置 */
export interface OpenPageOption {
  /** 下拉取值，同时写入 localStorage（mars2d-example-open-page）与列表 jump 事件，发布后应保持稳定 */
  value: string
  /** 下拉展示文案 */
  label: string
  /** 目标页面入口文件，相对部署基础路径 */
  file: string
  /** 打开时固定附带的查询参数；示例自身的 params 拼在它之前 */
  query?: string
}

/** 编辑页：默认打开页，也是保存值不可用时的兜底 */
const EDITOR_PAGE: OpenPageOption = { value: "editor", label: "编辑页", file: "example-editor.html" }

/** 默认打开页的 value */
export const DEFAULT_OPEN_PAGE = EDITOR_PAGE.value

/** 全部打开页，顺序即下拉顺序 */
export const OPEN_PAGE_OPTIONS: OpenPageOption[] = [
  { value: "read", label: "只读页", file: "example-read.html" },
  EDITOR_PAGE,
  // 编辑页代码区默认收起，panel=1 直接展开，省去进入后再点一次
  { value: "editor-code", label: "编辑页(打开代码)", file: "example-editor.html", query: "panel=1" },
]

/**
 * 按 value 取打开页配置，未传或未知 value（如旧版本保存的已下线入口）回退到默认页
 * @param value 下拉选中值
 * @returns 打开页配置
 */
export function getOpenPageOption(value?: string | null): OpenPageOption {
  return OPEN_PAGE_OPTIONS.find((item) => item.value === value) || EDITOR_PAGE
}
