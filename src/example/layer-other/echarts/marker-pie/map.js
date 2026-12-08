/**
 * 示例：饼形图标记
 * 演示：使用示例内置的点位数据，每个点位用 L.marker + divIcon 挂一个 div，再在 div 上用 echarts.init 渲染饼图（道路长度分类占比）
 * API：L.marker/L.divIcon（Leaflet 原生）、echarts.init、mars2d.Map#fitBounds
 * 要点：divIcon 的 div 必须等 marker 加入图层（DOM 挂到地图 pane）后，document.getElementById 才取得到，否则 echarts.init 传 null；每个点一个 echarts 实例，切换示例时必须逐个 dispose，否则 DOM 移除后实例仍驻留内存
 */
import * as mars2d from "mars2d"
const L = mars2d.L

// 点位数据（原 echarspoint.json 在线数据，内联到示例中，避免依赖外网数据服务）
const arrPointData = [
  {
    PortName: "南通市",
    TotalLength: 233991,
    DeepUsedLength: 51077,
    DeepUnUsedLength: 131008,
    UnDeepUsedLength: 28579,
    UnDeepUnUsedLength: 23327,
    X: 120.83720389900009,
    Y: 32.00030006500003,
    id: 8,
  },
  {
    PortName: "南京市",
    TotalLength: 91025,
    DeepUsedLength: 36909,
    DeepUnUsedLength: 12551,
    UnDeepUsedLength: 28251,
    UnDeepUnUsedLength: 13313,
    X: 118.73599633300012,
    Y: 32.08923823900005,
    id: 9,
  },
  {
    PortName: "镇江市",
    TotalLength: 147431,
    DeepUsedLength: 35499,
    DeepUnUsedLength: 52026,
    UnDeepUsedLength: 18359,
    UnDeepUnUsedLength: 41547,
    X: 119.61540071200011,
    Y: 32.18204232800008,
    id: 10,
  },
  {
    PortName: "扬州市",
    TotalLength: 49649,
    DeepUsedLength: 30245,
    DeepUnUsedLength: 9140,
    UnDeepUsedLength: 8164,
    UnDeepUnUsedLength: 2101,
    X: 119.3991518150001,
    Y: 32.271322643000076,
    id: 36,
  },
  {
    PortName: "常州市",
    TotalLength: 9849,
    DeepUsedLength: 3484,
    DeepUnUsedLength: 836,
    UnDeepUsedLength: 4115,
    UnDeepUnUsedLength: 1415,
    X: 119.98426756200001,
    Y: 31.971521771000027,
    id: 37,
  },
  {
    PortName: "江阴市",
    TotalLength: 23570,
    DeepUsedLength: 22365,
    DeepUnUsedLength: 1205,
    UnDeepUsedLength: 0,
    UnDeepUnUsedLength: 0,
    X: 120.32921593100002,
    Y: 31.927882063000027,
    id: 38,
  },
]

let map // mars2d.Map二维地图对象
let layerWork // 装载所有点位 marker 的图层组
let echartsArr = [] // 已创建的 echarts 实例，卸载时统一 dispose

// ========== 1. 地图参数（合并/覆盖 config.json）==========
// 需要覆盖config.json中地图属性参数（当前示例框架中自动处理合并）
export const mapOptions = {
  zoom: 10,
  center: { lng: 119.771576, lat: 32.208153 },
}

// ========== 2. 地图初始化 ==========
// 初始化地图业务，生命周期钩子函数（必须），框架在地图初始化完成后自动调用该函数
export function onMounted(mapInstance) {
  map = mapInstance // 记录map
  layerWork = L.featureGroup()
  map.addLayer(layerWork)

  showData(arrPointData)
}

// ========== 3. 清理（与 onMounted 对称）==========
/**
 * 释放当前地图业务的生命周期函数
 * @returns {void} 无
 */
export function onUnmounted() {
  // 先 dispose 每个点的 echarts 实例并清空 marker，再移除图层，避免 DOM 已删除但实例仍存活
  clearLayers()
  if (map && layerWork) {
    map.removeLayer(layerWork)
  }
  layerWork = null
  if (map) {
    map.destroy() // 释放地图 DOM、底图与事件监听
    map = null
  }
}

// ========== 4. 图表点位 ==========
// 数据显示
function showData(arrdata) {
  // 重复加载前先清掉旧点位与旧图表实例
  clearLayers()
  for (let i = 0; i < arrdata.length; i++) {
    const item = arrdata[i]
    // _index 用于拼每个 div 的唯一 id，保证 echarts.init 能按 id 取到对应 DOM
    item._index = i
    if (item.TotalLength === 0) {
      continue
    }

    addmarker(item)
  }

  map.stop()
  map.fitBounds(layerWork.getBounds())
}

/**
 * 添加饼状图
 *
 * @param {Array} item  数据
 * @returns {void} 无
 */
function addmarker(item) {
  const divid = "port_" + item._index

  const minval = 60 // 最小值
  const maxval = 200 // 最大值

  // 长度跨度大，用对数缩放控制图标直径，再夹到 minval~maxval 像素之间，避免饼图过大/过小
  let size = Math.log(item.TotalLength) * 9
  if (size > maxval) {
    size = maxval
  }
  if (size < minval) {
    size = minval
  }

  // 背景白色
  L.marker([item.Y, item.X], {
    icon: L.divIcon({
      className: "",
      iconSize: [size * 0.6, size * 0.6],
      html:
        '<div  style="width: ' +
        size * 0.6 +
        "px; height: " +
        size * 0.6 +
        'px; position: relative; background-color: #ffffff;border-radius: 50%;">1</div>',
    }),
  }).addTo(layerWork)

  const pictures = L.marker([item.Y, item.X], {
    icon: L.divIcon({
      className: "leaflet-echart-icon",
      iconSize: [size, size],
      // 先渲染占位 div，marker addTo 之后该 div 才会被插入文档
      html:
        '<div id="' + divid + '" style="width: ' + size + "px; height: " + size + 'px; position: relative; background-color: transparent;"></div>',
    }),
  }).addTo(layerWork)

  const fontsize = (size * 0.7) / String(item.TotalLength).length - 1

  // 基于准备好的dom，初始化echarts实例（marker 已 addTo，上一步的 div 已在文档中）
  const myChart = echarts.init(document.getElementById(divid))
  echartsArr.push(myChart)

  // 指定图表的配置项和数据
  const option = {
    tooltip: {
      trigger: "item",
      formatter: function (param) {
        return param.seriesName + "<br/>" + param.name + "<br/>长度" + param.value + "km<br/>占比" + param.percent.toFixed(0) + "%"
      },
    },
    series: [
      {
        name: item.PortName,
        type: "pie",
        radius: ["50%", "70%"],
        avoidLabelOverlap: false,
        label: {
          normal: {
            show: true,
            position: "center",
            formatter: function (param) {
              return item.TotalLength + "\nkm"
            },
            textStyle: {
              fontSize: fontsize,
              color: "#000000",
            },
          },
          emphasis: {
            show: false,
          },
        },
        labelLine: {
          normal: {
            show: false,
          },
        },
        data: [
          { value: item.DeepUsedLength, name: "县道" },
          { value: item.DeepUnUsedLength, name: "国道" },
          { value: item.UnDeepUsedLength, name: "高速" },
          { value: item.UnDeepUnUsedLength, name: "铁路" },
        ],
      },
    ],
  }

  // 使用刚指定的配置项和数据显示图表。
  myChart.setOption(option)
}

// 清除图层
function clearLayers() {
  for (let i = 0; i < echartsArr.length; i++) {
    const myChart = echartsArr[i]
    myChart.dispose() // dispose 后该实例不再占用 canvas 与全局实例表
  }
  echartsArr = []
  if (layerWork) {
    layerWork.clearLayers()
  }
}
