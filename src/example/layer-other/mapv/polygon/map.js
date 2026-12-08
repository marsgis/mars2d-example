/**
 * 示例：合肥建筑物
 * 演示：加载合肥建筑物面的 GeoJSON，把要素摊平成 MapV DataSet 数据后绘制面
 * API：mars2d.layer.MapVLayer、mars2d.Util.fetchJson、map.addLayer
 * 要点：mapv 的 DataSet 只接收 [{ geometry }] 数组，GeoJSON FeatureCollection 必须先按 features 摊平，否则整个 FeatureCollection 会被当成一条没有 geometry 的数据、页面什么都不画；strokeStyle 是面边界线颜色，size 与 lineWidth 控制边界粗细
 */
import * as mars2d from "mars2d"

let map // mars2d.Map二维地图对象
let mapVLayer // 北京村庄 MapV 图层

// 需要覆盖config.json中地图属性参数（当前示例框架中自动处理合并）
export const mapOptions = {
  zoom: 15,
  center: { lng: 117.234445, lat: 31.832959 },
}

// ========== 1. 地图初始化 ==========
// 初始化地图业务，生命周期钩子函数（必须），框架在地图初始化完成后自动调用该函数
export function onMounted(mapInstance) {
  map = mapInstance // 记录map
  map.basemap = 2017 // 切换为 config.json 中 id=2017 的蓝色底图

  getJsonData()
}

// ========== 2. 清理（与 onMounted 对称）==========
/**
 * 释放当前地图业务的生命周期函数
 * @returns {void} 无
 */
export function onUnmounted() {
  // MapV 图层挂在地图上，卸载时移除，避免下次运行示例时残留
  if (map && mapVLayer) {
    map.removeLayer(mapVLayer)
  }
  mapVLayer = null
  map = null
}

// ========== 3. 数据加载 ==========
function getJsonData() {
  const url = `${window.server_origin}/mars3d-server/file/vector/geojson/buildings-hf.json` // 合肥建筑物面数据

  mars2d.Util.fetchJson({ url: url })
    .then((data) => {
      if (!map) {
        return // 示例已卸载，丢弃晚到的请求结果
      }
      showMapVLayer(data)
    })
    .catch((error) => {
      console.log("请求出错了", error)
    })
}

// ========== 4. MapV 图层绘制 ==========
function showMapVLayer(geojson) {
  if (!map) {
    return
  }

  // DataSet 只认 [{ geometry }] 数组：GeoJSON 先取 features，已是数组的数据保持原样
  const features = geojson.features || geojson
  const data = features.map((feature) => ({ geometry: feature.geometry }))
  const dataSet = new this.mapv.DataSet(data)

  const options = {
    fillStyle: "rgba(255, 80, 53, 0.8)",
    strokeStyle: "rgba(250, 255, 53, 0.8)",
    size: 3,
    lineWidth: 1,
    draw: "simple",
  }
  mapVLayer = new mars2d.layer.MapVLayer(options, dataSet)
  map.addLayer(mapVLayer)
}
