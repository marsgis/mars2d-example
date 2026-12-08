/**
 * 示例：OGC WMTS服务
 * 演示：用 WmtsLayer 加载合肥影像，并用同一数据集的 WMS 查询单击位置的像素值。
 * API：mars2d.layer.WmtsLayer、pickFeaturesUrl、popup
 * 要点：GoogleMapsCompatible 瓦片矩阵使用 EPSG:3857，矩阵标识为缩放级别。
 */
import * as mars2d from "mars2d"
const L = mars2d.L

let map // mars2d.Map二维地图对象
let wmtsLayer // 叠加的WMTS图层

// ========== 1. 地图参数（合并/覆盖 config.json）==========
// 需要覆盖config.json中地图属性参数（当前示例框架中自动处理合并）
export const mapOptions = function (option) {
  option = {
    crs: L.CRS.EPSG3857,
    zoom: 10,
    center: { lng: 117.217028, lat: 31.861805 },
    control: option.control,

    // 方式1：在创建地球前的参数中配置
    basemaps: [
      {
        name: "国家天地图",
        type: "group",
        layers: [
          { type: "tdt", layer: "vec_d", key: mars2d.Token.tiandituArr },
          { type: "tdt", layer: "vec_z", key: mars2d.Token.tiandituArr },
        ],
        show: true,
      },
      {
        name: "中国地质图",
        icon: "img/basemaps/blackMarble.png",
        type: "wmts",
        url: "{server_origin}/mars3d-server/wmts/china/dizhi?key={server_token}",
        layer: "dizhi",
        style: "default",
        format: "image/png",
        tileMatrixSetID: "GoogleMapsCompatible",
        maxNativeZoom: 10,
        show: false,
      },
      {
        name: "单张图片",
        icon: "img/basemaps/offline.png",
        type: "image",
        url: "{server_origin}/mars3d-server/file/image/map/world/world.jpg",
        show: false,
      },
    ],
  }
  return option
}

// 事件对象，用于抛出事件给vue
export const eventTarget = new mars2d.BaseClass()

// ========== 2. 地图初始化 ==========
// 初始化地图业务，生命周期钩子函数（必须），框架在地图初始化完成后自动调用该函数
export function onMounted(mapInstance) {
  map = mapInstance // 记录首次创建的map

  // 方式2：在创建地图后调用addLayer添加图层(直接new对应type类型的图层类)
  wmtsLayer = new mars2d.layer.WmtsLayer({
    url: `${window.server_origin}/mars3d-server/wmts/hefei/img?key=${window.server_token}`,
    layer: "img",
    style: "default",
    format: "image/png",
    tileMatrixSetID: "GoogleMapsCompatible",
    maxNativeZoom: 12,
    alpha: 0.8,

    // 单击交互的参数
    pickFeaturesUrl: `${window.server_origin}/mars3d-server/wms/hefei/img?key=${window.server_token}`,
    popup: "all",
  })
  map.addLayer(wmtsLayer)
}

// ========== 3. 清理（与 onMounted 对称）==========
/**
 * 释放当前地图业务的生命周期函数
 * @returns {void} 无
 */
export function onUnmounted() {
  if (map && wmtsLayer) {
    map.removeLayer(wmtsLayer)
    wmtsLayer = null
  }
  map = null
}
