/**
 * 示例：OGC WFS服务
 * 演示：用 mars2d.layer.WfsLayer 加载 Mars3D Server 的 WFS 服务，展示项目设施点和建筑物面，按格网分块请求数据
 * API：mars2d.layer.WfsLayer（requestMethod/typeName/geometryField）、map.addLayer
 * 要点：服务使用 WFS 2.0 GET，geometryField 取服务定义的 geom。建筑物层从 15 级开始加载。
 */
import * as mars2d from "mars2d"

let map // mars2d.Map二维地图对象
let wfsLayer // 项目设施点图层（onUnmounted 需移除）
let wfsLayer2 // 建筑物面图层（onUnmounted 需移除）

// ========== 1. 地图初始化 ==========
// 初始化地图业务，生命周期钩子函数（必须），框架在地图初始化完成后自动调用该函数
export function onMounted(mapInstance) {
  map = mapInstance // 记录首次创建的map

  wfsLayer = new mars2d.layer.WfsLayer({
    name: "项目设施点",
    url: `${window.server_origin}/mars3d-server/wfs/hefei/xiangmu?key=${window.server_token}`,
    requestMethod: "GET",
    version: "2.0.0",
    typeName: "xiangmu",
    // 服务里几何字段的名称，需与 GeoServer 图层的 schema 一致才能解析
    geometryField: "geom",
    symbol: {
      styleOptions: {
        image: "img/marker/mark1.png",
        width: 32,
        height: 44,
        horizontalOrigin: mars2d.HorizontalOrigin.CENTER,
        verticalOrigin: mars2d.VerticalOrigin.BOTTOM,
      },
    },
    popupOptions: {
      // 固定弹窗标题，不取要素字段
      title: "合肥市",
    },
    popup: [
      { field: "项目名称", name: "项目名称" },
      { field: "建设性质", name: "建设性质" },
      { field: "设施级别", name: "设施级别" },
      { field: "所在区县", name: "所在区县" },
      { field: "具体位置", name: "具体位置" },
      { field: "设施类型", name: "设施类型" },
      { field: "设施等级", name: "设施等级" },
      { field: "建设内容", name: "建设内容" },
      { field: "建筑内容", name: "建筑内容" },
      { field: "新增用地", name: "新增用地" },
      { field: "开工时间", name: "开工时间" },
      { field: "总投资额", name: "总投资额" },
      { field: "用地面积", name: "用地面积" },
      { field: "设施规模", name: "设施规模" },
      { field: "举办者类型", name: "举办者类型" },
      { field: "项目推进主", name: "项目推进主" },
      { field: "备注", name: "备注" },
    ],
  })
  map.addLayer(wfsLayer)

  wfsLayer2 = new mars2d.layer.WfsLayer({
    name: "建筑物面",
    url: `${window.server_origin}/mars3d-server/wfs/hefei/jianzhuwu?key=${window.server_token}`,
    requestMethod: "GET",
    version: "2.0.0",
    typeName: "jianzhuwu",
    // 限制低缩放级别的建筑物请求。
    minZoom: 15,
    geometryField: "geom",
    symbol: {
      type: "polygon",
      styleOptions: {
        fillOpacity: 0.6,
        fillColor: "#0000FF",
        outline: false,
      },
    },
    popup: "all",
  })
  map.addLayer(wfsLayer2)
}

// ========== 2. 清理（与 onMounted 对称）==========
/**
 * 释放当前地图业务的生命周期函数
 * 框架在切换示例 / 重新运行 map.js 时调用，必须判空且可重复执行
 * @returns {void} 无
 */
export function onUnmounted() {
  if (wfsLayer) {
    // onUnmounted 里 map 可能已被置空，移除图层前需判空
    if (map) {
      map.removeLayer(wfsLayer)
    }
    wfsLayer = null
  }
  if (wfsLayer2) {
    if (map) {
      map.removeLayer(wfsLayer2)
    }
    wfsLayer2 = null
  }
  map = null
}
