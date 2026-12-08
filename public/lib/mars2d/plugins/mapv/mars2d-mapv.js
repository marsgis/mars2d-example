/**
 * Mars2D平台插件,结合mapv可视化功能插件  mars2d-mapv 免费公开版
 * 版本信息：v3.5.4
 * 编译日期：2026-12-08 01:33:36
 * 版权所有：Copyright by http://mars2d.cn
 *
 * Apache-2.0 WITH Mars2D Additional Terms | https://mars2d.cn
 * Runtime logo and F12 console notice must be retained.
 * Commercial license: http://mars2d.cn/buy.html
 */
function _0x4792(t, e) {
  t = t - 243
  const s = _0x398d()
  let i = s[t]
  if (_0x4792["xJLSxf"] === undefined) {
    var n = function (t) {
      const e = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/="
      let s = "",
        i = ""
      for (
        let i = 0, n, o, a = 0;
        (o = t["charAt"](a++));
        ~o && ((n = i % 4 ? n * 64 + o : o), i++ % 4) ? (s += String["fromCharCode"](255 & (n >> ((-2 * i) & 6)))) : 0
      ) {
        o = e["indexOf"](o)
      }
      for (let t = 0, e = s["length"]; t < e; t++) {
        i += "%" + ("00" + s["charCodeAt"](t)["toString"](16))["slice"](-2)
      }
      return decodeURIComponent(i)
    }
    ;((_0x4792["RyNJGU"] = n), (_0x4792["XlMrfN"] = {}), (_0x4792["xJLSxf"] = !![]))
  }
  const o = s[0]
  _0x4792["EuphCH"] !== o && ((_0x4792["XlMrfN"] = {}), (_0x4792["EuphCH"] = o))
  const a = _0x4792["XlMrfN"][t]
  return (a === undefined ? ((i = _0x4792["RyNJGU"](i)), (_0x4792["XlMrfN"][t] = i)) : (i = a), i)
}
;((function (t, e) {
  const s = _0x4792,
    i = t()
  while (!![]) {
    try {
      const t =
        (parseInt(s(308)) / 1) * (parseInt(s(353)) / 2) +
        (parseInt(s(248)) / 3) * (-parseInt(s(329)) / 4) +
        (-parseInt(s(261)) / 5) * (-parseInt(s(292)) / 6) +
        parseInt(s(279)) / 7 +
        (-parseInt(s(252)) / 8) * (parseInt(s(354)) / 9) +
        -parseInt(s(301)) / 10 +
        parseInt(s(295)) / 11
      if (t === e) break
      else i["push"](i["shift"]())
    } catch (t) {
      i["push"](i["shift"]())
    }
  }
})(_0x398d, 983033),
  !(function (t, e) {
    const s = _0x4792
    "object" == typeof exports && "undefine" + "d" != typeof module
      ? e(exports, window[s(321)] || require("mars2d"), window[s(341)] || require("mapv"))
      : "function" == typeof define && define["amd"]
        ? define(["exports", "mars2d", "mapv"], e)
        : e(((t = s(347) + "d" != typeof globalThis ? globalThis : t || self)["mars2d-m" + s(318)] = {}), t[s(321)], t["mapv"])
  })(this, function (t, e, s) {
    "use strict"
    const i = _0x4792
    function n(t) {
      const e = _0x4792
      if (t && t[e(251) + "le"]) return t
      var s = Object[e(254)](null)
      return (
        t &&
          Object["keys"](t)["forEach"](function (i) {
            const n = e
            if (n(357) !== i) {
              var o = Object["getOwnPr" + n(319) + "scriptor"](t, i)
              Object["definePr" + "operty"](
                s,
                i,
                o[n(365)]
                  ? o
                  : {
                      enumerable: !0,
                      get: function () {
                        return t[i]
                      },
                    }
              )
            }
          }),
        (s["default"] = t),
        s
      )
    }
    var o = n(e),
      a = n(s)
    const r = o["L"]
    if (!a["DataSet"]) throw new Error("请引入 mapv" + " 库")
    const h = a ? a[i(259) + i(280)] : null,
      c = h ? h[i(343) + "_"] : Function
    class d extends c {
      constructor(t, e, s, n) {
        const o = i
        ;(super(t, s, (n = n || {})), c && ((this["canvasLa" + "yer"] = e), this["init"](n), this[o(327)](n), this["bindEven" + "t"]()))
      }
      ["clickEve" + "nt"](t) {
        const e = i,
          s = this[e(324)]["containe" + e(289) + "LayerPoi" + "nt"]([0, 0]),
          n = (this[e(325) + "xelRatio"] = this["canvasLa" + "yer"]["devicePi" + e(344)] = window[e(325) + "xelRatio"]),
          o = t[e(264) + "nt"]
        super[e(249) + "nt"](r["point"]((o["x"] - s["x"]) / n, (o["y"] - s["y"]) / n), t)
      }
      [i(314) + "eEvent"](t) {
        const e = t["layerPoi" + "nt"]
        super["mousemov" + "eEvent"](e, t)
      }
      [i(277) + "t"]() {
        const t = i,
          e = this[t(324)]
        ;(this[t(307)]["methods"] &&
          (this["options"][t(247)][t(346)] && e["on"]("click", this["clickEve" + "nt"], this),
          this["options"]["methods"][t(314) + "e"] && e["on"](t(314) + "e", this[t(314) + "eEvent"], this)),
          this["map"]["on"]("movestar" + "t", this["moveStar" + t(335)], this),
          this[t(324)]["on"]("moveend", this["moveEndE" + "vent"], this),
          this[t(324)]["on"](t(304) + "t", this[t(371) + t(335)], this))
      }
      [i(342)]() {
        const t = i
        ;(this["unbindEv" + "ent"](),
          this[t(288) + "a"](),
          this["animator"] && (this["animator"]["stop"](), (this["animator"] = null)),
          (this["canvasLa" + "yer"] = null),
          (this[t(324)] = null))
        for (const t in this) delete this[t]
      }
      [i(244) + i(351)]() {
        const t = i,
          e = this["map"]
        ;(this["options"][t(247)] &&
          (this[t(307)]["methods"][t(346)] && e["off"]("click", this["clickEve" + "nt"], this),
          this["options"]["methods"]["mousemov" + "e"] && e[t(302)]("mousemov" + "e", this["mousemov" + t(358)], this)),
          this["map"][t(302)]("movestar" + "t", this[t(243) + "tEvent"], this),
          this[t(324)][t(302)]("moveend", this[t(316) + "vent"], this),
          this["map"][t(302)]("zoomstar" + "t", this[t(371) + t(335)], this))
      }
      ["getConte" + "xt"]() {
        const t = i
        return this["canvasLa" + "yer"]["getCanva" + "s"]()[t(320) + "xt"](this["context"])
      }
      ["addData"](t, e) {
        const s = i
        let n = t
        ;(t && t[s(365)] && (n = t[s(365)]()), this["dataSet"]["add"](n), this["update"]({ options: e }))
      }
      ["update"](t) {
        const e = i,
          s = t || {}
        let n = s[e(269)]
        ;(n && n[e(365)] && (n = n["get"]()), void 0 !== n && this["dataSet"]["set"](n), super["update"]({ options: s[e(307)] }))
      }
      ["getData"]() {
        const t = i
        return this[t(271)]
      }
      [i(275) + "ta"](t) {
        if (!this["dataSet"]) return
        const e = this["dataSet"]["get"]({
          filter: function (e) {
            return null == t || "function" != typeof t || !t(e)
          },
        })
        ;(this["dataSet"]["set"](e), this["update"]({ options: null }))
      }
      ["clearDat" + "a"]() {
        const t = i
        ;(this["dataSet"] && this["dataSet"][t(285)](), this[t(370)]({ options: null }))
      }
      ["_canvasU" + "pdate"](t) {
        const e = i
        if (!this["canvasLa" + e(367)]) return
        const s = this
        try {
          const i = s["options"]["animatio" + "n"],
            n = this[e(320) + "xt"](),
            o = this["map"]
          if (s["isEnable" + "dTime"]()) {
            if (void 0 === t) return void this["clear"](n)
            "2d" === this[e(253)] &&
              (n["save"](),
              (n["globalCo" + e(287) + "peration"] = "destinat" + e(326)),
              (n["fillStyl" + "e"] = "rgba(0, " + "0, 0, .1" + ")"),
              n[e(349)](0, 0, n["canvas"][e(282)], n["canvas"]["height"]),
              n["restore"]())
          } else this["clear"](n)
          if ("2d" === this["context"]) {
            for (const t in s[e(307)]) n[t] = s[e(307)][t]
          } else n[e(285)](n["COLOR_BU" + e(274)])
          if ((s["options"][e(345)] && o["getZoom"]() < s["options"][e(345)]) || (s["options"]["maxZoom"] && o[e(294)]() > s[e(307)]["maxZoom"]))
            return
          const a = o[e(306) + "s"](),
            h = a["getEast"]() - a[e(298)](),
            c = a["getNorth"]() - a[e(352)](),
            d = o[e(303)](),
            v = h / d["x"],
            u = c / d["y"],
            l = this[e(246) + "yer"]["getTopLe" + "ft"](),
            p = o["latLngTo" + "Accurate" + "Containe" + e(369)](l),
            x = {
              transferCoordinate: function (t) {
                const i = e
                let n
                n =
                  "2d" === s["context"]
                    ? o["latLngTo" + i(313) + i(293) + i(369)](r[i(323)](t[1], t[0]))
                    : { x: (t[0] - l[i(281)]) / v, y: (l["lat"] - t[1]) / u }
                const a = { x: n["x"] - p["x"], y: n["y"] - p["x"] }
                return [a["x"], a["y"]]
              },
            }
          void 0 !== t &&
            (x["filter"] = function (e) {
              const s = i["trails"] || 10
              return t && e["time"] > t - s && e["time"] < t
            })
          const f = s[e(271)]["get"](x)
          ;(this["processD" + "ata"](f), (s[e(307)][e(270)] = s[e(307)]["size"]))
          const y = o[e(366) + "Containe" + "rPoint"](r[e(323)](0, 0)),
            g = { x: y["x"] - p["x"], y: y["y"] - p["y"] }
          ;(f && f[e(284)] > 0 && this[e(255) + e(334)](n, f, s["options"], g),
            s["options"]["updateCa" + "llback"] && s["options"]["updateCa" + e(339)](t))
        } catch (t) {
          console["log"]("mapv渲染异常", t)
        }
      }
      ["init"](t) {
        const e = i
        ;((this["options"] = t),
          this["initData" + "Range"](t),
          (this["context"] = this[e(307)]["context"] || "2d"),
          this["options"]["zIndex"] && this[e(246) + e(367)] && this["canvasLa" + "yer"]["setZInde" + "x"](this["options"]["zIndex"]),
          this["initAnim" + "ator"]())
      }
      [i(290) + "torEvent"]() {}
      ["moveStar" + i(335)]() {
        const t = i,
          e = this[t(307)]["animatio" + "n"]
        this["isEnable" + "dTime"]() && this["animator"] && ((this[t(372)][t(331)] = e["stepsRan" + "ge"]["start"]), this[t(364)]())
      }
      [i(316) + "vent"]() {
        const t = i
        ;(this[t(246) + "yer"][t(283)](), this[t(273)]())
      }
      ["zoomStar" + "tEvent"]() {
        const t = i
        this[t(364)]()
      }
      ["clear"](t) {
        const e = i
        t && t["clearRec" + "t"] && t["clearRec" + "t"](0, 0, t[e(258)]["width"], t["canvas"]["height"])
      }
      [i(364)]() {
        const t = i
        this["canvasLa" + t(367)][t(258)]["style"]["display"] = t(315)
      }
      ["_show"]() {
        const t = i
        this[t(246) + t(367)]["canvas"]["style"]["display"] = "block"
      }
      ["draw"]() {
        const t = i
        this["canvasLa" + "yer"][t(283)]()
      }
    }
    const v = o["L"]
    class u extends v["Layer"] {
      ["initiali" + "ze"](t = {}, e) {
        const s = i
        ;((this["options"] = t),
          (this["dataSet"] = e || new a["DataSet"](t["data"])),
          (this["options"]["id"] = this["options"]["id"] ?? o["Util"]["createGu" + "id"]()),
          (this["options"]["pid"] = this[s(307)][s(272)] ?? -1))
      }
      get ["isAdded"]() {
        return this["_map"] && this["_map"]["hasLayer"](this)
      }
      get ["pid"]() {
        const t = i
        return this[t(307)][t(272)]
      }
      set ["pid"](t) {
        this["options"]["pid"] = t
      }
      get ["id"]() {
        return this["options"]["id"]
      }
      set ["id"](t) {
        this["options"]["id"] = t
      }
      get ["name"]() {
        return this["options"]["name"]
      }
      set ["name"](t) {
        const e = i
        this[e(307)][e(257)] = t
      }
      ["onAdd"](t) {
        const e = i
        this["_map"] = t
        const s = t["getPane"](this[e(307)]["pane"] || "overlayP" + "ane"),
          n = v["DomUtil"]["create"]("div", "leaflet-" + e(309) + "aflet-zo" + e(359) + e(310), s)
        ;((n["style"]["position"] = e(333)),
          (n[e(296)][e(256)] = e(360)),
          (n[e(296)][e(300)] = e(360)),
          (n[e(296)][e(368)] = this[e(307)][e(368)] || 99),
          (this[e(258)] = this["_createC" + e(278)]()),
          n["appendCh" + "ild"](this["canvas"]))
        const o = t[e(303)]()
        ;((n["style"]["width"] = o["x"] + "px"),
          (n[e(296)][e(250)] = o["y"] + "px"),
          (this["containe" + "r"] = n),
          !this[e(271)] ||
            (this["dataSet"]["_data"] && 0 !== this[e(271)]["_data"][e(284)]) ||
            (this[e(271)]["_data"] = this["dataSet"]["_dataCac" + "he"] ? []["concat"](this["dataSet"]["_dataCac" + "he"]) : []),
          (this["$_bvdtpz"] = new d(t, this, this["dataSet"], this[e(307)])),
          this["draw"](),
          this["fire"](e(356)))
      }
      [i(328)](t) {
        const e = i
        ;(this["$_bvdtpz"][e(342)](),
          delete this[e(265)],
          v["DomUtil"][e(291)](this[e(350) + "r"]),
          delete this["containe" + "r"],
          delete this["canvas"])
      }
      [i(362)](t) {
        const e = i
        this[e(265)] && this["$_bvdtpz"]["addData"](t, this["options"])
      }
      [i(312) + "ta"](t) {
        const e = i
        this[e(265)] && this[e(265)][e(312) + "ta"](t, this["options"])
      }
      [i(260)]() {
        const t = i
        return (this["$_bvdtpz"] && (this[t(271)] = this[t(265)]["getData"]()), this["dataSet"])
      }
      [i(275) + "ta"](t) {
        this["$_bvdtpz"] && this["$_bvdtpz"]["removeDa" + "ta"](t)
      }
      ["removeAl" + "lData"]() {
        const t = i
        this[t(265)] && this["$_bvdtpz"]["clearDat" + "a"]()
      }
      ["draw"]() {
        this["_reset"]()
      }
      ["setZInde" + "x"](t) {
        const e = i
        ;((this["options"]["zIndex"] = t), this["containe" + "r"] && (this[e(350) + "r"][e(296)]["zIndex"] = t))
      }
      [i(245)]() {
        const t = i
        this[t(265)]["_canvasU" + t(267)]()
      }
      ["getCanva" + "s"]() {
        return this["canvas"]
      }
      ["getConta" + "iner"]() {
        return this["containe" + "r"]
      }
      [i(276) + "ft"]() {
        const t = i,
          e = this[t(336)]
        let s
        return (e && (s = e["getBound" + "s"]()[t(263) + t(340)]()), s)
      }
      ["_createC" + "anvas"]() {
        const t = i,
          e = document["createEl" + "ement"]("canvas")
        ;((e["style"]["position"] = "absolute"),
          (e["style"]["top"] = "0px"),
          (e["style"][t(300)] = "0px"),
          (e["style"]["pointerE" + "vents"] = "none"),
          (e["style"]["zIndex"] = this["options"]["zIndex"] || 600))
        const s = t(347) + "d" == typeof window ? {} : window,
          n = (this["devicePi" + t(344)] = s["devicePi" + t(344)])
        return ("2d" === this[t(307)][t(253)] && e["getConte" + "xt"]("2d")[t(311)](n, n), e)
      }
      [i(355)]() {
        const t = i,
          e = this["canvas"]
        if (!e) return
        const s = this[t(336)],
          n = s["getSize"]()
        ;((e["width"] = n["x"]), (e["height"] = n["y"]), (e[t(296)]["width"] = n["x"] + "px"), (e["style"][t(250)] = n["y"] + "px"))
        const o = s["getBound" + "s"](),
          a = s["latLngTo" + t(330) + "nt"](o[t(263) + t(340)]())
        v["DomUtil"][t(262) + t(361)](e, a)
      }
      ["_reset"]() {
        ;(this["_resize"](), this["_render"]())
      }
      ["redraw"]() {
        ;(this["_resize"](), this["_render"]())
      }
      ["_render"]() {
        this["render"]()
      }
    }
    ;(!(function (t, e, s) {
      const n = i
      Object[n(286) + "ible"](e) &&
        (t["Util"] && "function" == typeof t["Util"]["register" + "Module"] ? t[n(266)]["register" + n(337)](e, s) : Object[n(332)](e, s))
    })(o, o[i(338)], { MapVLayer: u }),
      o["LayerUti" + "l"][i(363)]("mapv", u),
      o["Log"]["logInfo"]("mars2d-m" + "apv插件注册成" + i(348) + i(268) + "  编译日期：2" + "026-12-0" + i(299) + "36"),
      (t[i(322) + "r"] = u),
      Object["keys"](s)[i(297)](function (e) {
        "default" === e ||
          Object["prototyp" + "e"]["hasOwnPr" + "operty"]["call"](t, e) ||
          Object["definePr" + "operty"](t, e, {
            enumerable: !0,
            get: function () {
              return s[e]
            },
          })
      }),
      Object[i(317) + i(305)](t, "__esModu" + "le", { value: !0 }))
  }))
function _0x398d() {
  const t = [
    "y2XPy2S",
    "Dw5KzwzPBMu",
    "5yQFicaGicdNIyJMNkW",
    "zMLSBfjLy3q",
    "y29UDgfPBMu",
    "zw50",
    "z2v0u291DgG",
    "mJjIELrVyLq",
    "mtHou0zXyLC",
    "x3jLC2L6zq",
    "Bg9HzgvK",
    "zgvMyxvSDa",
    "zuv2zw50",
    "B20Tyw5PBwe",
    "mhb4",
    "Aw9U",
    "ywrKrgf0yq",
    "CMvNAxn0zxi",
    "x2HPzgu",
    "z2v0",
    "Bgf0tg5Nvg8",
    "EwvY",
    "EKLUzgv4",
    "CLbVAw50",
    "DxbKyxrL",
    "EM9VBvn0yxi",
    "C3rLChm",
    "Bw92zvn0yxi",
    "Dw5IAw5Krxy",
    "CMvUzgvY",
    "y2fUDMfZtge",
    "Bwv0Ag9KCW",
    "m0nLDufMvq",
    "y2XPy2TfDMu",
    "AgvPz2H0",
    "x19LC01Vzhu",
    "nZeYnti5nLHYD3nnyG",
    "y29UDgv4Da",
    "y3jLyxrL",
    "zhjHD0nVBNq",
    "Dg9W",
    "BMfTzq",
    "y2fUDMfZ",
    "yMfPzhvnyxa",
    "z2v0rgf0yq",
    "ntmWqNjsEMfQ",
    "C2v0ug9ZAxq",
    "z2v0tM9YDgG",
    "Bgf5zxjqB2K",
    "jf9IDMr0ChO",
    "vxrPBa",
    "CgrHDgu",
    "77YAmY41lJqGia",
    "zgf0yq",
    "x3nPEMu",
    "zgf0yvnLDa",
    "CgLK",
    "x3nOB3C",
    "rKzfuL9csvq",
    "CMvTB3zLrge",
    "z2v0vg9Wtgu",
    "yMLUzev2zw4",
    "yw52yxm",
    "mti2ndi3mJHIDe1Qv3O",
    "tgf5zxi",
    "Bg5N",
    "D2LKDgG",
    "zhjHDW",
    "BgvUz3rO",
    "y2XLyxi",
    "AxnfEhrLBNm",
    "BxbVC2L0zu8",
    "y2XLyxjeyxq",
    "CLbVAw50vg8",
    "ywrKqw5PBwe",
    "CMvTB3zL",
    "mJq5ntrWs1vOuha",
    "q29UDgfPBMu",
    "z2v0wM9VBq",
    "mZiWnJmZotr1DKTxDhi",
    "C3r5Bgu",
    "zM9YrwfJAa",
    "z2v0v2vZDa",
    "ocaWmtOZmZO",
    "BgvMDa",
    "mta3mJG1mtbLtMzNsKG",
    "B2zM",
    "z2v0u2L6zq",
    "EM9VBxn0yxi",
    "B3bLCNr5",
    "z2v0qM91BMq",
    "B3b0Aw9UCW",
    "mZaWmdLxAwLKqKO",
    "Bgf5zxiGBgu",
    "DgvK",
    "C2nHBgu",
    "DxbKyxrLrge",
    "qwnJDxjHDgu",
    "Bw91C2vTB3y",
    "BM9Uzq",
    "Bw92zuvUzeu",
    "zgvMAw5Luhi",
    "yxb2",
    "B3bLCNr5rgu",
    "z2v0q29UDgu",
    "BwfYCZjK",
    "twfWvKXHEwu",
    "Bgf0tg5N",
    "BwfW",
    "zgv2AwnLugK",
    "Aw9Ulw91Da",
    "yxjNq2HLy2S",
    "B25szw1VDMu",
    "nJyXodGXmNLVC2nNqq",
    "tgf5zxjqB2K",
    "C3rLCa",
    "yxnZAwDU",
    "ywjZB2X1Dgu",
    "zxH0",
    "Dev2zw50",
    "x21HCa",
    "tw9KDwXL",
    "Bgf5zxi",
    "BgXIywnR",
    "v2vZDa",
    "BwfWDG",
    "zgvZDhjVEq",
    "x19WCM90B18",
    "EgvSuMf0Aw8",
    "BwLUwM9VBq",
  ]
  _0x398d = function () {
    return t
  }
  return _0x398d()
}

/*! BUILD:ZX */
/*! M2D-SIGNED:eyJwYXlsb2FkIjp7InNjaGVtYSI6MiwiYnVpbGRJZCI6ImY3MzAyMThmLTU3OTEtNDdiNS04M2Y3LTcwZTUxNGRlMDliNyIsImNyZWF0ZWRBdCI6IjIwMjYtMTItMDggMDE6MzM6MzYiLCJjdXN0b21lcklkIjoiWlgiLCJ2ZXJzaW9uIjoiMy41LjQiLCJzb3VyY2VEaWdlc3QiOiJhN2FmZWFkYmI4NDVmNjg0ZGM2NzJjYzhjMzIwYjIzM2NlOWJhNjg2MTI2MWNmNzI5OWY4MmY3ZTU2YzNmOTM5IiwicHJvdGVjdGlvbiI6InNlbGVjdGl2ZS12MSIsImFiaUlkIjoiZDM2YzYzMzFlOGVhMzk4ODAyYWIyODgxIiwiYXJ0aWZhY3RJZCI6IjM2Yzc4YmU1YzI0ZjA3ODg5MGQxMjYzNTVkMzQ5MTM0IiwicGFja2FnZSI6Im1hcnMyZC1tYXB2Iiwic2hhMjU2IjoiYzVkMDM4N2YyYTQ2OTJhNmMzYWQ0MTZmMWE2NDcwMzUzZDFjOTYwZjQ1ODIxZmU4NzllMmM5YzFkMTIzMDVjNyJ9LCJrZXlJZCI6bnVsbCwic2lnbmF0dXJlIjpudWxsfQ */
