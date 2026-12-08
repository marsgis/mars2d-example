// 示例面板 Token 读取：面板按类型存入 localStorage；天地图/高德/百度支持多个 key，返回数组。
// 写入由面板 src/utils/token-store.ts 负责；本文件在 <head> 加载，必须早于 common.js 与 map.js（见 temp/template.html）。
;(function (global) {
  const prefix = "mars2d-example-token-"
  const multiKeys = ["tianditu", "gaode", "baidu"]

  global.readExampleTokens = function (key) {
    const isMulti = multiKeys.includes(key)
    try {
      const text = (global.localStorage.getItem(prefix + key) || "").trim()
      return isMulti ? text.split(/[,，\s]+/).filter(Boolean) : text
    } catch {
      return isMulti ? [] : "" // 存储被禁用时按未配置处理，不阻断示例
    }
  }
})(window)
