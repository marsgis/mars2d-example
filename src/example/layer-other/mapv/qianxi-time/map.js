/**
 * 示例：航线飞线图
 * 演示：加载机场与航线数据（airports/airlines/routes），按机场经纬度绘制航线强度线，并叠加沿航线流动的光点动画
 * API：mars2d.layer.MapVLayer、mars2d.Util.sendAjax、map.addLayer
 * 要点：flights.json 中 airports 每项为 [机场名, 城市, 国家, 经度, 纬度]，routes 每项为 [航空公司索引, 起点机场索引, 终点机场索引]；数据是全球航线（约 1.7 万条），先用中国区经纬度矩形筛选，只绘制起终点都在区内的约 3400 条航线，再随机抽样少量航线插点做流动动画
 */
import * as mars2d from "mars2d"

let map // mars2d.Map二维地图对象
let mapVLayers = [] // 本示例创建的 MapV 图层（卸载时统一移除，动画随图层停止）

// 需要覆盖config.json中地图属性参数（当前示例框架中自动处理合并）
export const mapOptions = {}

// ========== 1. 地图初始化 ==========
// 初始化地图业务，生命周期钩子函数（必须），框架在地图初始化完成后自动调用该函数
export function onMounted(mapInstance) {
  map = mapInstance // 记录map

  map.container.style.backgroundColor = "#11243C" // 深色背景衬托发光航线
  map.basemap = 2017 // 2017 是 config.json 中内置"蓝色地图"的 id
  map.setView([36.64, 108.15], 4) // 只展示中国区范围内的航线；Leaflet 的坐标数组顺序是 [纬度, 经度]

  getJsonData()
}

// ========== 2. 清理（与 onMounted 对称）==========
/**
 * 释放当前地图业务的生命周期函数
 * @returns {void} 无
 */
export function onUnmounted() {
  // MapV 的动画在图层内部持续运行，必须移除图层才会停止
  if (map) {
    mapVLayers.forEach((layer) => map.removeLayer(layer))
  }
  // 置空引用：异步请求若在卸载后才返回，showMapVLayer 靠 map 判断示例已销毁
  mapVLayers = []
  map = null
}

// ========== 3. 数据加载 ==========
function getJsonData() {
  return mars2d.Util.sendAjax({ url: `${window.server_origin}/mars3d-server/file/vector/apidata/flights.json` })
    .then(function (rs) {
      if (!map) {
        return // 示例已卸载，丢弃晚到的请求结果
      }
      showMapVLayer(rs.data)
    })
    .catch(function (error) {
      console.log(error)
    })
}

// ========== 4. MapV 图层绘制 ==========
function showMapVLayer(rs) {
  if (!map) {
    return
  }

  const data = []
  const timeData = []

  // 按 n 等分在起终点之间插点，作为流动动画的 time 数据
  function curive(fromPoint, endPoint, n) {
    const delLng = (endPoint.lng - fromPoint.lng) / n
    const delLat = (endPoint.lat - fromPoint.lat) / n

    for (let i = 0; i < n; i++) {
      const pointNLng = fromPoint.lng + delLng * i
      const pointNLat = fromPoint.lat + delLat * i
      timeData.push({
        geometry: {
          type: "Point",
          coordinates: [pointNLng, pointNLat],
        },
        count: 1,
        time: i,
      })
    }
  }

  // sendAjax 未指定 responseType，拿到的是响应文本，这里统一解析为对象
  const flights = typeof rs === "string" ? JSON.parse(rs) : rs
  const airports = flights.airports
  const airlines = flights.airlines
  const routes = flights.routes

  // 只保留中国区矩形范围内的机场与航线（经度 73~135、纬度 18~54）
  const chinaRect = { minLng: 73, maxLng: 135, minLat: 18, maxLat: 54 }
  function inChinaRect(airport) {
    const lng = airport[3]
    const lat = airport[4]
    return lng >= chinaRect.minLng && lng <= chinaRect.maxLng && lat >= chinaRect.minLat && lat <= chinaRect.maxLat
  }

  // 筛选后约 3400 条航线，随机抽样约 5% 做流动动画，避免动画点数过多
  const maxAnimationRoute = 300
  let animationRouteCount = 0

  for (let i = 0; i < routes.length; i++) {
    // routes 每项为 [航空公司索引, 起点机场索引, 终点机场索引]
    const fromAirport = airports[routes[i][1]]
    const toAirport = airports[routes[i][2]]
    if (!fromAirport || !toAirport || !inChinaRect(fromAirport) || !inChinaRect(toAirport)) {
      continue
    }

    // airports 每项为 [机场名, 城市, 国家, 经度, 纬度]
    const fromPoint = { lng: fromAirport[3], lat: fromAirport[4] }
    const toPoint = { lng: toAirport[3], lat: toAirport[4] }

    if (animationRouteCount < maxAnimationRoute && Math.random() < 0.05) {
      animationRouteCount++
      curive(fromPoint, toPoint, 50)
    }

    data.push({
      geometry: {
        type: "LineString",
        coordinates: [
          [fromPoint.lng, fromPoint.lat],
          [toPoint.lng, toPoint.lat],
        ],
      },
      count: 100 * Math.random(),
      // airlines 每项为 [航空公司名, 国家]，点击航线时用于提示所属公司
      airline: airlines[routes[i][0]] ? airlines[routes[i][0]][0] : "",
      from: fromAirport[0],
      to: toAirport[0],
    })
  }
  const dataSet1 = new this.mapv.DataSet(data)
  const options1 = {
    strokeStyle: "rgba(55, 50, 250, 0.3)",
    globalCompositeOperation: "lighter",
    shadowColor: "rgba(55, 50, 250, 0.5)",
    methods: {
      click: function (item) {
        console.log("点击了航线", item)
      },
    },
    gradient: { 0: "rgba(55, 50, 250, 0)", 1: "rgba(55, 50, 250, 1)" },
    lineWidth: 0.2,
    draw: "intensity",
  }
  // 线图层
  const mapVLayer = new mars2d.layer.MapVLayer(options1, dataSet1)
  map.addLayer(mapVLayer)
  mapVLayers.push(mapVLayer)

  const dataSet2 = new this.mapv.DataSet(timeData)
  const options2 = {
    fillStyle: "rgba(255, 250, 250, 0.9)",
    size: 0.5,
    animation: {
      type: "time",
      stepsRange: {
        start: 0,
        end: 50,
      },
      trails: 1,
      duration: 5,
    },
    draw: "simple",
  }
  // 动画图层
  const mapVLayer2 = new mars2d.layer.MapVLayer(options2, dataSet2)
  map.addLayer(mapVLayer2)
  mapVLayers.push(mapVLayer2)
}
