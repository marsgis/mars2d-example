/**
 * 示例：时序轨迹路线
 * 演示：用 leaflet.trackplayback 插件回放上海港船舶 AIS 轨迹（时钟驱动轨迹点/轨迹线绘制），并用 eventTarget 把当前时间、速度等信息逐帧抛给面板，面板可播放/暂停、快慢放、拖动时间轴
 * API：L.trackplayback（lib 插件）、trackplayback.clock（start/stop/rePlaying/slowSpeed/quickSpeed/getCurTime）、trackplayback.draw（showTrackPoint/showTrackLine）
 * 要点：时钟用 requestAnimFrame 循环推进，onUnmounted 必须先 stop 再 dispose，否则切走示例后动画仍在跑；clock 的 tick 每帧触发一次，所以面板只需被动接收 dataLoad，不要自己起定时器
 */
import * as mars2d from "mars2d"

export let map // mars2d.Map二维地图对象
const L = mars2d.L

let trackplayback // 轨迹回放对象（由第三方 L.trackplayback 创建）
// 事件对象，用于抛出事件给vue
export const eventTarget = new mars2d.BaseClass()

// 数据覆盖长江口—洋山港；右侧 330px 是控制面板，fitBounds 时留出，避免航线被面板压住
const DATA_BOUNDS = [
  [30.58, 121.42],
  [31.44, 122.72],
]

// ========== 1. 地图初始化 ==========
// 初始化地图业务，生命周期钩子函数（必须），框架在地图初始化完成后自动调用该函数
export function onMounted(mapInstance) {
  map = mapInstance // 记录首次创建的map

  map.fitBounds(DATA_BOUNDS, { paddingTopLeft: [40, 40], paddingBottomRight: [400, 40], maxZoom: 11 })

  const url = `${window.server_origin}/mars3d-server/file/vector/apidata/ship-shanghai.json`
  mars2d.Util.fetchJson({ url: url })
    .then((dataset) => {
      // 请求返回时示例可能已被切走、map 已置空，直接丢弃结果
      if (!map) {
        return
      }
      console.log("数据加载完成", dataset)

      const tracks = toTrackplaybackData(dataset)
      if (!tracks.length) {
        console.warn(`${url} 中没有可回放的轨迹`)
        return
      }
      initTtrackplayback(tracks)
    })
    .catch((error) => {
      console.log("请求出错了", error)
    })
}

// ========== 2. 清理（与 onMounted 对称）==========
/**
 * 释放当前地图业务的生命周期函数
 * 框架在切换示例 / 重新运行 map.js 时调用，必须判空且可重复执行
 * @returns {void} 无
 */
export function onUnmounted() {
  // tick 每帧都会 fire dataLoad，先解绑面板事件，避免回调到已销毁的面板
  eventTarget.off()
  if (trackplayback) {
    // 顺序要求：先停时钟（停止 requestAnimFrame 循环）、解绑自定义 tick 监听，再 dispose 释放 canvas 与轨迹图层
    if (trackplayback.clock) {
      trackplayback.clock.off("tick", onClockTick)
    }
    trackplayback.stop()
    trackplayback.dispose()
    trackplayback = null
  }
  map = null
}

// ========== 3. 数据转换、轨迹回放与事件 ==========
/**
 * 把上海港 AIS 数据转成 Leaflet.TrackPlayBack 需要的轨迹格式
 * 字段对应：utc→time（秒级时间戳，插件按它排序、插值和计算时间轴）、longitude/latitude→lng/lat、
 * cog→dir（船头朝向角），sog 与 MMSI 放进 info，点击轨迹点时以表格显示
 * @param {{vessels: Array<{mmsi: string, points: Array<{utc: string, longitude: number, latitude: number, sog: number, cog: number}>}>}} dataset AIS 轨迹数据
 * @returns {Array<Array<{lng: number, lat: number, time: number, dir: number, info: Array<{key: string, value: string|number}>}>>} 每条船一条轨迹
 */
function toTrackplaybackData(dataset) {
  return (
    dataset.vessels
      .map(({ mmsi, points }) =>
        points
          .map((point) => ({
            lng: point.longitude,
            lat: point.latitude,
            time: Date.parse(point.utc) / 1000,
            dir: point.cog,
            info: [
              { key: "MMSI", value: mmsi },
              { key: "航速(节)", value: point.sog },
            ],
          }))
          // utc 解析失败的脏点直接丢弃，否则 time=NaN 会污染时钟起止时间
          .filter((point) => Number.isFinite(point.time))
          .sort((prev, next) => prev.time - next.time)
      )
      // 插件用首尾点算时间轴，少于两个点无法画线和插值
      .filter((track) => track.length > 1)
  )
}

function initTtrackplayback(data) {
  // L.trackplayback代码见 lib/leaflet/thirdParty/trackplayback/leaflet.trackplayback.js
  trackplayback = L.trackplayback(data, map, {
    targetOptions: {
      useImg: true,
      imgUrl: "img/marker/ship.png",
    },
  })
  // 先推一次首帧信息，让面板拿到开始/结束时间后显示出来
  const info = getInfo()
  eventTarget.fire("dataLoad", { info })

  trackplayback.clock.on("tick", onClockTick)
}

// 时钟每帧触发：把当前回放状态推给面板
function onClockTick() {
  const info = getInfo()
  eventTarget.fire("dataLoad", { info })
}

// ========== 4. 面板交互方法 ==========
export function controlPlaying(isPlay) {
  if (!trackplayback) {
    return
  }
  if (isPlay) {
    trackplayback.clock.start()
  } else {
    trackplayback.clock.stop()
  }
}

export function rePlaying() {
  if (!trackplayback) {
    return
  }
  trackplayback.clock.rePlaying()
}

export function slowSpeed() {
  if (!trackplayback) {
    return
  }
  trackplayback.clock.slowSpeed()

  const info = getInfo()
  eventTarget.fire("dataLoad", { info })
}

export function quickSpeed() {
  if (!trackplayback) {
    return
  }
  trackplayback.clock.quickSpeed()

  const info = getInfo()
  eventTarget.fire("dataLoad", { info })
}

export function setSpeed() {
  if (!trackplayback) {
    return
  }
  trackplayback.clock.setSpeed()
}

export function showTrackPoint(show) {
  if (!trackplayback) {
    return
  }
  if (show) {
    trackplayback.draw.showTrackPoint()
  } else {
    trackplayback.draw.hideTrackPoint()
  }
}

export function showTrackLine(show) {
  if (!trackplayback) {
    return
  }
  if (show) {
    trackplayback.draw.showTrackLine()
  } else {
    trackplayback.draw.hideTrackLine()
  }
}

export function setCursor(val) {
  if (!trackplayback) {
    return
  }
  trackplayback.setCursor(val)
}

// ========== 5. 辅助方法 ==========
function getInfo() {
  const simpleCurTime = trackplayback.clock.getCurTime()
  const simpleStartTime = trackplayback.clock.getStartTime()
  const simpleEndTime = trackplayback.clock.getEndTime()

  return {
    curTime: getShowTime(simpleCurTime),
    startTime: getShowTime(simpleStartTime),
    endTime: getShowTime(simpleEndTime),
    speed: trackplayback.clock.getSpeed(),
    simpleCurTime,
    simpleStartTime,
    simpleEndTime,
  }
}

// 把插件内部的秒级时间戳格式化为 yyyy-MM-dd HH:mm:ss（accuracy 可传 d/h/m 取更粗的精度）
function getShowTime(time, accuracy = "s") {
  time = parseInt(time * 1000)
  const newDate = new Date(time)
  const year = newDate.getFullYear()
  const month = newDate.getMonth() + 1 < 10 ? "0" + (newDate.getMonth() + 1) : newDate.getMonth() + 1
  const day = newDate.getDate() < 10 ? "0" + newDate.getDate() : newDate.getDate()
  const hours = newDate.getHours() < 10 ? "0" + newDate.getHours() : newDate.getHours()
  const minuts = newDate.getMinutes() < 10 ? "0" + newDate.getMinutes() : newDate.getMinutes()
  const seconds = newDate.getSeconds() < 10 ? "0" + newDate.getSeconds() : newDate.getSeconds()
  let ret
  if (accuracy === "d") {
    ret = year + "-" + month + "-" + day
  } else if (accuracy === "h") {
    ret = year + "-" + month + "-" + day + " " + hours
  } else if (accuracy === "m") {
    ret = year + "-" + month + "-" + day + " " + hours + ":" + minuts
  } else {
    ret = year + "-" + month + "-" + day + " " + hours + ":" + minuts + ":" + seconds
  }
  return ret
}
