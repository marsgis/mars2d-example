/**
 * 示例：自定义crs(基于proj4)
 * 演示：用 resolutions/origin/rectangle 自定义瓦片矩阵 + EPSG:4490 投影（proj4 定义 SDK 已内置），加载四川省 ArcGIS 切片缓存底图
 * API：mars2d.CRS、mapOptions.crs、L.CRS#unproject
 * 要点：自定义 crs 的分辨率表/原点/范围必须与服务端切片方案完全一致，否则瓦片错位；resolutions 的长度决定最高层级（maxZoom = length - 1）；EPSG:4490 的 proj4 定义无需再写 proj 字段
 */
import * as mars2d from "mars2d"
const L = mars2d.L

let map // mars2d.Map二维地图对象

// ========== 1. 自定义瓦片信息 ==========
// 非标准本地切片方案：原点取合肥西北角，覆盖 0.64°；0 级 0.0025 度/像素（约 1:100 万），逐级减半到 7 级
const LOCAL_BASE_RESOLUTION = 0.0025
const tileInfo = {
  // 0 级瓦片左上角（度），非全球标准原点
  origin: [116.9, 32.0],
  // 每级分辨率（度/像素），下标即切片层级；服务只发布 0~7 级
  resolutions: Array.from({ length: 8 }, (_, z) => LOCAL_BASE_RESOLUTION / 2 ** z),
  // 数据范围（度）：合肥规划用地（guihua）
  rectangle: { xmin: 116.991323, ymin: 31.678776, xmax: 117.4081114, ymax: 31.9356136 },
}
// ========== 2. 地图参数（合并/覆盖 config.json）==========
// 需要覆盖config.json中地图属性参数（当前示例框架中自动处理合并）
export const mapOptions = {
  crs: {
    code: "EPSG:4490", // http://epsg.io/4490
    // EPSG:4490 的 proj4 定义（+proj=longlat +ellps=GRS80 +no_defs）SDK 已内置；
    // 换成其他未内置的 EPSG 时才需要放开 proj 并写完整定义字符串
    // proj: "+proj=longlat +ellps=GRS80 +no_defs +type=crs",
    resolutions: tileInfo.resolutions,
    origin: tileInfo.origin,
    bounds: L.bounds([tileInfo.rectangle.xmin, tileInfo.rectangle.ymin], [tileInfo.rectangle.xmax, tileInfo.rectangle.ymax]),
  },
  minZoom: 0,
  maxZoom: tileInfo.resolutions.length - 1, // 分辨率表有几级，maxZoom 就是几减一
  zoom: 1,
  center: [31.8071948, 117.1997172], // 取F12打印的 地图center 值后按需调整（数组写法是 [lat, lng]）
  basemaps: [
    {
      name: "合肥规划用地（自定义切片）",
      type: "xyz",
      url: `https://server.mars3d.cn/mars3d-server/xyz/crs/guihua-custom/{z}/{x}/{y}.png?key=mk_zYKA6rEBEgSYmZLbo3GAce3BFvHujckd`,
      show: true,
    },
  ],
  operationallayers: [],
  control: {
    scale: true,
    locationBar: {
      template: "<div>经度:{lng}</div> <div>纬度:{lat}</div> <div>层级:{level}</div>",
    },
    zoom: { position: "bottomleft" },
    toolBar: { position: "bottomleft" },
  },
}

// ========== 3. 事件对象 ==========
// 事件对象，用于抛出事件给vue
export const eventTarget = new mars2d.BaseClass()

// ========== 4. 生命周期钩子 ==========
// 初始化地图业务，生命周期钩子函数（必须），框架在地图初始化完成后自动调用该函数
export function onMounted(mapInstance) {
  map = mapInstance // 记录首次创建的map

  // bounds 是投影后的平面坐标，取中心点反投影回经纬度给标记用；
  // map.options.crs 是 Leaflet 公开的 CRS 实例（等价 SDK 的私有 getter map._crs），unproject 即反投影
  const center = map.options.crs.unproject(
    L.point((tileInfo.rectangle.xmin + tileInfo.rectangle.xmax) / 2, (tileInfo.rectangle.ymin + tileInfo.rectangle.ymax) / 2)
  )
  console.log("地图center", center)

  // 加矢量数据
  const graphic = new mars2d.graphic.Marker({
    latlng: center,
    style: {
      image: "img/marker/mark1.png",
      width: 32,
      height: 44,
      horizontalOrigin: mars2d.HorizontalOrigin.CENTER,
      verticalOrigin: mars2d.VerticalOrigin.BOTTOM,
      label: {
        text: "我是测试中心点",
        color: "#0000ff",
        font_size: 15,
        offsetY: -10,
      },
    },
  })
  map.graphicLayer.addGraphic(graphic)
}

// ========== 5. 清理（与 onMounted 对称）==========
/**
 * 释放当前地图业务的生命周期函数
 * @returns {void} 无
 */
export function onUnmounted() {
  // 矢量对象加在 map.graphicLayer 上，随地图一起销毁，这里只断开示例对地图的引用
  map = null
}
