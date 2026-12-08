/**
 * Mars2D平台插件,结合echarts可视化功能插件  mars2d-echarts 免费公开版
 * 版本信息：v3.5.4
 * 编译日期：2026-12-08 01:33:36
 * 版权所有：Copyright by http://mars2d.cn
 *
 * Apache-2.0 WITH Mars2D Additional Terms | https://mars2d.cn
 * Runtime logo and F12 console notice must be retained.
 * Commercial license: http://mars2d.cn/buy.html
 */
;((function (t, e) {
  const s = _0x226b,
    n = t()
  while (!![]) {
    try {
      const t =
        parseInt(s(417)) / 1 +
        -parseInt(s(466)) / 2 +
        -parseInt(s(403)) / 3 +
        (parseInt(s(456)) / 4) * (parseInt(s(496)) / 5) +
        (parseInt(s(426)) / 6) * (-parseInt(s(400)) / 7) +
        parseInt(s(481)) / 8 +
        -parseInt(s(482)) / 9
      if (t === e) break
      else n["push"](n["shift"]())
    } catch (t) {
      n["push"](n["shift"]())
    }
  }
})(_0x1b73, 601374),
  !(function (t, e) {
    const s = _0x226b
    "object" == typeof exports && "undefine" + "d" != typeof module
      ? e(exports, window["mars2d"] || require("mars2d"), window[s(462)] || require("echarts"))
      : "function" == typeof define && define["amd"]
        ? define([s(480), "mars2d", "echarts"], e)
        : e(((t = s(465) + "d" != typeof globalThis ? globalThis : t || self)["mars2d-e" + s(457)] = {}), t[s(441)], t[s(462)])
  })(this, function (t, e, s) {
    "use strict"
    const n = _0x226b
    function i(t) {
      const e = _0x226b
      if (t && t["__esModu" + "le"]) return t
      var s = Object["create"](null)
      return (
        t &&
          Object[e(437)](t)["forEach"](function (n) {
            const i = e
            if ("default" !== n) {
              var o = Object[i(448) + "opertyDe" + i(476)](t, n)
              Object[i(506) + "operty"](
                s,
                n,
                o["get"]
                  ? o
                  : {
                      enumerable: !0,
                      get: function () {
                        return t[n]
                      },
                    }
              )
            }
          }),
        (s[e(404)] = t),
        s
      )
    }
    var o = i(e),
      r = i(s)
    const h = o["L"]
    class a {
      constructor(t, e) {
        const s = _0x226b
        ;((this["$_1v0k0e" + "u"] = t),
          (this["dimensio" + "ns"] = [s(442), "lat"]),
          (this["$_11dilt" + "t"] = [0, 0]),
          (this["$_1ikr7w" + "g"] = e),
          (this[s(491) + "ion"] = h["Projecti" + "on"]["Mercator"]))
      }
      ["setMapOf" + "fset"](t) {
        this["$_11dilt" + "t"] = t
      }
      ["getBMap"]() {
        return this["$_1v0k0e" + "u"]
      }
      ["prepareC" + "ustoms"]() {
        const t = _0x226b,
          e = r[t(433)],
          s = this[t(399) + t(463)]()
        return {
          coordSys: { type: t(508) + "p", x: s["x"], y: s["y"], width: s[t(502)], height: s["height"] },
          api: {
            coord: e[t(504)](this["dataToPo" + t(432)], this),
            size: e["bind"](function (s, n) {
              const i = t
              return (
                (n = n || [0, 0]),
                e[i(443)](
                  [0, 1],
                  function (t) {
                    const e = i,
                      o = n[t],
                      r = s[t] / 2,
                      h = [],
                      a = []
                    return (
                      (h[t] = o - r),
                      (a[t] = o + r),
                      (h[1 - t] = a[1 - t] = n[1 - t]),
                      Math["abs"](this[e(435) + "int"](h)[t] - this["dataToPo" + "int"](a)[t])
                    )
                  },
                  this
                )
              )
            }, this),
          },
        }
      }
      ["dataToPo" + "int"](t) {
        const e = _0x226b,
          s = null === t[1] ? h[e(402)][e(498)]["projecti" + "on"]["MAX_LATI" + "TUDE"] : t[1],
          n = this[e(503) + "u"]["latLngTo" + e(495) + "nt"]([s, t[0]]),
          i = this["$_11dilt" + "t"]
        return [n["x"] - i[0], n["y"] - i[1]]
      }
      ["pointToD" + n(507)](t) {
        const e = n,
          s = this["$_11dilt" + "t"],
          i = this["$_1v0k0e" + "u"][e(477) + "ntToLatL" + "ng"]([t[0] + s[0], t[1] + s[1]])
        return [i["lng"], i["lat"]]
      }
      ["getViewR" + "ect"]() {
        const t = n,
          e = this[t(503) + "u"][t(493)]()
        return new r["graphic"]["Bounding" + "Rect"](0, 0, e["x"], e["y"])
      }
      [n(500) + n(397)]() {
        return r["matrix"]["create"]()
      }
    }
    if (
      ((a["dimensio" + "ns"] = ["lng", n(444)]),
      (a[n(459)] = function (t, e) {
        const s = n
        let i
        const o = t["schedule" + "r"]["ecInstan" + "ce"]["$_1v0k0e" + "u"]
        ;(t["eachComp" + "onent"](s(508) + "p", function (t) {
          const n = s
          e[n(411)]()["painter"] && (i || (i = new a(o, e)), (t[n(425) + "teSystem"] = i), i["setMapOf" + "fset"](t[n(418) + n(478)] || [0, 0]))
        }),
          t[s(410) + "es"](function (t) {
            const e = s
            e(508) + "p" === t["get"]("coordina" + "teSystem") && (i || (i = new a(o)), (t[e(425) + e(473)] = i))
          }))
      }),
      null == r || !r[n(505)])
    )
      throw new Error("请引入 echa" + "rts 库")
    ;(r["register" + n(475) + "teSystem"]("mars2dMa" + "p", a),
      r["register" + n(430)]({ type: n(508) + n(453), event: "mars2dMa" + "pRoam", update: "updateLa" + "yout" }, function (t, e) {}),
      r["extendCo" + n(472) + "odel"]({
        type: "mars2dMa" + "p",
        getBMap: function () {
          return this["$_1v0k0e" + "u"]
        },
        defaultOption: { roam: !1 },
      }),
      r["extendCo" + n(464) + n(409)]({
        type: n(508) + "p",
        init: function (t, e) {
          const s = n
          ;((this[s(461) + "g"] = e), (this["_map"] = t["schedule" + "r"]["ecInstan" + "ce"]["$_1v0k0e" + "u"]))
          const i = t[s(447) + "r"]["ecInstan" + "ce"]["$_1v0k0e" + "u"],
            o = e["getZr"]()["painter"][s(405) + "ortRoot"](),
            r = i["options"][s(509) + s(427)] && h[s(450)][s(428)]
          o[s(407) + "e"] = " leaflet" + s(489) + "eaflet-z" + "oom-" + (r ? "animated" : s(487)) + (s(422) + "-layer")
          const a = h["DomUtil"]["testProp"]([s(449) + s(470), s(458) + s(469) + s(406), "msTransf" + s(414) + "n"])
          ;((o["style"][a] = "50% 50%"),
            (this["$_n2dhyu"] = o),
            this[s(421)]["on"](s(452), this["moveHand" + "ler"], this),
            this[s(421)]["on"]("zoomend", this["moveHand" + s(439)], this),
            this["_map"]["on"](s(460), this["moveHand" + "ler"], this))
        },
        moveHandler(t) {
          const e = n,
            s = this["_map"]["containe" + "rPointTo" + e(495) + "nt"]([0, 0]),
            i = [s["x"] || 0, s["y"] || 0]
          ;((this["$_n2dhyu"]["style"]["left"] = i[0] + "px"), (this["$_n2dhyu"]["style"]["top"] = i[1] + "px"))
          const o = this[e(423)]
          ;(o && ((o["__mapOff" + e(478)] = i), o["coordina" + e(473)] && o["coordina" + "teSystem"]["setMapOf" + e(454)](i)),
            this[e(461) + "g"][e(419) + e(430)]({ type: e(508) + e(453) }))
        },
        dispose: function (t) {
          const e = n
          ;(this["_map"]["off"]("moveend", this["moveHand" + e(439)], this),
            this[e(421)][e(467)](e(440), this[e(474) + "ler"], this),
            this["_map"][e(467)](e(460), this["moveHand" + e(439)], this))
        },
      }))
    const c = o["L"]
    class u extends c["Layer"] {
      constructor(t = {}) {
        const e = n
        ;(super(t),
          (this["options"] = t),
          c[e(483)]["stamp"](this),
          (this["options"]["id"] = this["options"]["id"] ?? o[e(483)]["createGu" + "id"]()),
          (this["options"]["pid"] = this[e(420)][e(412)] ?? -1))
      }
      get ["isAdded"]() {
        const t = n
        return this["_map"] && this[t(421)]["hasLayer"](this)
      }
      get [n(412)]() {
        const t = n
        return this[t(420)][t(412)]
      }
      set ["pid"](t) {
        const e = n
        this["options"][e(412)] = t
      }
      get ["id"]() {
        return this["options"]["id"]
      }
      set ["id"](t) {
        this["options"]["id"] = t
      }
      get [n(401)]() {
        const t = n
        return this["options"][t(401)]
      }
      set [n(401)](t) {
        const e = n
        this[e(420)][e(401)] = t
      }
      get ["layer"]() {
        return this["$_182nw3" + "t"]
      }
      get [n(431)]() {
        const t = n
        return this[t(486)]
      }
      set ["show"](t) {
        const e = n
        ;((this["_show"] = t), (this["$_1dop03" + "x"]["style"][e(436) + "ty"] = t ? "visible" : "hidden"))
      }
      ["onAdd"](t) {
        const e = n
        if (!r) throw new Error(e(468) + "rts 库 ")
        ;((this["_map"] = t),
          (this[e(424) + "x"] = this["$_1e38tp" + "g"]()),
          (this["$_182nw3" + "t"] = r[e(505)](this["$_1dop03" + "x"])),
          (this[e(446) + "t"]["$_1v0k0e" + "u"] = t),
          this["setEchar" + "tsOption"](this[e(420)]),
          this["_map"]["on"](e(438), this["$_1gf9q1" + "0"], this))
      }
      [n(398)]() {
        const t = n
        ;(this[t(446) + "t"] && (this["$_182nw3" + "t"][t(490)](), this[t(446) + "t"]["dispose"](), delete this["$_182nw3" + "t"]),
          this[t(424) + "x"] && (c[t(484)]["remove"](this["$_1dop03" + "x"]), delete this[t(424) + "x"]),
          this["_map"]["off"]("resize", this["$_1gf9q1" + "0"], this),
          delete this["_map"])
      }
      ["setZInde" + "x"](t) {
        const e = n
        ;((this["options"]["zIndex"] = t), this[e(424) + "x"] && (this["$_1dop03" + "x"]["style"][e(413)] = t))
      }
      [n(497) + "g"]() {
        const t = n,
          e = this["_map"]["getSize"](),
          s = document[t(492) + "ement"]("div")
        return (
          (s[t(415)]["position"] = t(488)),
          (s["style"][t(494)] = t(485)),
          (s["style"]["left"] = t(485)),
          (s["style"]["height"] = e["y"] + "px"),
          (s[t(415)][t(502)] = e["x"] + "px"),
          (s["style"]["zIndex"] = this["options"][t(413)] || 99),
          this[t(421)]["getPane"](this["options"]["pane"] || "overlayP" + "ane")["appendCh" + "ild"](s),
          s
        )
      }
      ["$_1gf9q1" + "0"](t) {
        if (!this["$_182nw3" + "t"]) return
        const e = t["newSize"]
        ;((this["$_1dop03" + "x"]["style"]["width"] = e["x"] + "px"),
          (this["$_1dop03" + "x"]["style"]["height"] = e["y"] + "px"),
          this["$_182nw3" + "t"]["resize"]())
      }
      ["setEchar" + n(471)](t, e, s) {
        const i = n
        this[i(446) + "t"] && ((t[i(508) + "p"] = t["mars2dMa" + "p"] || { roam: !0 }), this["$_182nw3" + "t"][i(434) + "n"](t, e, s))
      }
      ["on"](t, e, s) {
        const i = n
        return this["$_182nw3" + "t"] ? (this[i(446) + "t"]["on"](t, e, s || this), this) : super["on"](t, e, s)
      }
      ["onByQuer" + "y"](t, e, s, n) {
        return (this["$_182nw3" + "t"]["on"](t, e, s, n || this), this)
      }
      [n(467)](t, e, s) {
        const i = n
        return this["$_182nw3" + "t"] ? (this[i(446) + "t"][i(467)](t, e, s || this), this) : super["off"](t, e, s)
      }
    }
    ;(!(function (t, e, s) {
      const i = n
      Object["isExtens" + "ible"](e) &&
        (t["Util"] && "function" == typeof t["Util"]["register" + i(499)] ? t["Util"]["register" + i(499)](e, s) : Object["assign"](e, s))
    })(o, o[n(408)], { EchartsLayer: u }),
      o["LayerUti" + "l"]["register"]("echarts", u),
      o["Log"][n(429)]("mars2d-e" + n(455) + n(416) + " 版本：3.5." + n(445) + "期：2026-1" + n(479) + "33:36"),
      (t[n(451) + "ayer"] = u),
      Object["definePr" + n(501)](t, "__esModu" + "le", { value: !0 }))
  }))
function _0x226b(t, e) {
  t = t - 397
  const s = _0x1b73()
  let n = s[t]
  if (_0x226b["VpocCb"] === undefined) {
    var i = function (t) {
      const e = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/="
      let s = "",
        n = ""
      for (
        let n = 0, i, o, r = 0;
        (o = t["charAt"](r++));
        ~o && ((i = n % 4 ? i * 64 + o : o), n++ % 4) ? (s += String["fromCharCode"](255 & (i >> ((-2 * n) & 6)))) : 0
      ) {
        o = e["indexOf"](o)
      }
      for (let t = 0, e = s["length"]; t < e; t++) {
        n += "%" + ("00" + s["charCodeAt"](t)["toString"](16))["slice"](-2)
      }
      return decodeURIComponent(n)
    }
    ;((_0x226b["bISDTT"] = i), (_0x226b["wlTuQh"] = {}), (_0x226b["VpocCb"] = !![]))
  }
  const o = s[0]
  _0x226b["kqFPap"] !== o && ((_0x226b["wlTuQh"] = {}), (_0x226b["kqFPap"] = o))
  const r = _0x226b["wlTuQh"][t]
  return (r === undefined ? ((n = _0x226b["bISDTT"](n)), (_0x226b["wlTuQh"][t] = n)) : (n = r), n)
}
function _0x1b73() {
  const t = [
    "C3r5Bgu",
    "5RoO5yAm5OIq5yQFicaGia",
    "otKYmZq3BwjOt0zL",
    "x19TyxbpzMy",
    "zgLZCgf0y2G",
    "B3b0Aw9UCW",
    "x21HCa",
    "igvJAgfYDhm",
    "x19TB2rLBa",
    "jf8Xzg9Wmdm",
    "y29VCMrPBMe",
    "nJzovvfSr1m",
    "yxrPB24",
    "yw55m2q",
    "Bg9Nsw5MBW",
    "qwn0Aw9U",
    "C2HVDW",
    "Aw50",
    "DxrPBa",
    "C2v0t3b0Aw8",
    "zgf0yvrVug8",
    "DMLZAwjPBgK",
    "A2v5CW",
    "CMvZAxPL",
    "BgvY",
    "EM9VBwvUza",
    "BwfYCZjK",
    "Bg5N",
    "BwfW",
    "Bgf0",
    "ncaGicdNVjBOR5hML6u",
    "jf8XodjUDZm",
    "C2nOzwr1Bgu",
    "z2v0t3DUuhi",
    "DhjHBNnMB3i",
    "qNjVD3nLCG",
    "rwnOyxj0C0W",
    "Bw92zwvUza",
    "CfjVyw0",
    "zNnLDa",
    "y2HHCNrZ5O+s5lU2",
    "mtjIvhnJrfO",
    "y2HHCNrZ",
    "v2vIA2L0vhi",
    "y3jLyxrL",
    "EM9VBwfUAw0",
    "jf8XAwTYn3C",
    "zwnOyxj0CW",
    "zwn0",
    "BxbVBMvUDfy",
    "Dw5KzwzPBMu",
    "mtCXnZy1nMfzsxnUBW",
    "B2zM",
    "6k+35BYv5ywLigvJAge",
    "yw5ZzM9YBu8",
    "Bu9YAwDPBG",
    "DhnpChrPB24",
    "BxbVBMvUDe0",
    "DgvtExn0zw0",
    "Bw92zuHHBMq",
    "q29VCMrPBMe",
    "C2nYAxb0B3i",
    "Bgf5zxjqB2K",
    "C2v0",
    "mI0WocaWmtO",
    "zxHWB3j0CW",
    "nJyYmdeYmhbeANr2rq",
    "nJy3ndC3ogTKBfz4Ea",
    "vxrPBa",
    "rg9TvxrPBa",
    "mhb4",
    "x3nOB3C",
    "AgLKzq",
    "ywjZB2X1Dgu",
    "lwXHEwvYigW",
    "y2XLyxi",
    "x3bYB2PLy3q",
    "y3jLyxrLrwW",
    "z2v0u2L6zq",
    "Dg9W",
    "tgf5zxjqB2K",
    "mteYotuWmfzfCwD5rW",
    "jf8Xztm4Dha",
    "rvbtrZm4ntC",
    "tw9KDwXL",
    "z2v0uM9HBvq",
    "B3bLCNr5",
    "D2LKDgG",
    "jf8XDJbRmgu",
    "yMLUza",
    "Aw5PDa",
    "zgvMAw5Luhi",
    "yxrH",
    "BwfYCZjKtwe",
    "EM9VBufUAw0",
    "CMfUC2zVCM0",
    "B25szw1VDMu",
    "z2v0vMLLD1i",
    "mtq3mtGYCxjWB21Z",
    "BMfTzq",
    "q1jt",
    "mtKZmJK2vefcq3zy",
    "zgvMyxvSDa",
    "z2v0vMLLD3a",
    "CMLNAw4",
    "y2XHC3noyw0",
    "Bgf5zxi",
    "Awv3",
    "zwfJAfnLCMK",
    "z2v0wNi",
    "CgLK",
    "EKLUzgv4",
    "B3jTt3jPz2K",
  ]
  _0x1b73 = function () {
    return t
  }
  return _0x1b73()
}

/*! BUILD:ZX */
/*! M2D-SIGNED:eyJwYXlsb2FkIjp7InNjaGVtYSI6MiwiYnVpbGRJZCI6ImY3MzAyMThmLTU3OTEtNDdiNS04M2Y3LTcwZTUxNGRlMDliNyIsImNyZWF0ZWRBdCI6IjIwMjYtMTItMDggMDE6MzM6MzYiLCJjdXN0b21lcklkIjoiWlgiLCJ2ZXJzaW9uIjoiMy41LjQiLCJzb3VyY2VEaWdlc3QiOiJhN2FmZWFkYmI4NDVmNjg0ZGM2NzJjYzhjMzIwYjIzM2NlOWJhNjg2MTI2MWNmNzI5OWY4MmY3ZTU2YzNmOTM5IiwicHJvdGVjdGlvbiI6InNlbGVjdGl2ZS12MSIsImFiaUlkIjoiZDM2YzYzMzFlOGVhMzk4ODAyYWIyODgxIiwiYXJ0aWZhY3RJZCI6IjEwMDVjZDY5Y2EwNWYwODFkOWUyOTFmZjFiYTBmMDUwIiwicGFja2FnZSI6Im1hcnMyZC1lY2hhcnRzIiwic2hhMjU2IjoiMGE1NThmMjkzNGQzMjE0ZmY2MmM4ZjkzYmE0YTRmZjEwOGNhYTQ0ZmQxMWZjOTQ0MjUzYjdmY2ZlNzg0ZmQ2MSJ9LCJrZXlJZCI6bnVsbCwic2lnbmF0dXJlIjpudWxsfQ */
