# Mars2D 数据服务URL地址映射记录表
 

感谢大家长期以来的支持。为提供更稳定、更快速的数据服务，Mars2D 演示数据已完成整体升级，统一迁移到 Mars3D Server：

> **https://server.mars3d.cn/mars3d-server/**

旧数据域名 **data.mars2d.cn**（二维演示数据）和 **data.mars3d.cn**（二维项目里常从三维示例复制的图片、瓦片、SHP 等，两个域名解析到同一台数据服务器）将于  **data.mars3d.cn 将于 2026-12-14 23:59:59 停用**；旧服务域名 **server.mars2d.cn** 上的 WMS、WFS、PBF、ArcGIS、代理等接口也已停止服务。停用后，指向这些地址的瓦片、服务、图片、GeoJSON、KML 等资源都将无法加载，请在此之前完成项目中的地址替换。

本通知适用于在项目中使用 Mars2D 公开演示数据（`data.mars2d.cn`）或旧演示服务的开发者；只使用自建数据服务的项目不受影响。

---

## 一、需要迁移的地址

请在项目代码、`config.json`、后端返回的地图配置和旧文档中搜索以下写法：

- `//data.mars2d.cn/...`、`http://data.mars2d.cn/...`、`https://data.mars2d.cn/...`
- `//data.mars3d.cn/...`（二维项目里从三维示例复制过来的 `tile/`、`file/shp/`、`img/`、`file/geojson/` 等地址）
- `//server.mars2d.cn/geoserver/...`、`//server.mars2d.cn/arcgis/rest/...`、`//server.mars2d.cn/proxy/`
- `//server.mars3d.cn/geoserver/...`（二维示例里用过的旧 WMTS/WFS 服务）
- 从示例工程、通用项目模板、旧文档中复制、仍指向上述域名的数据地址

> ⚠️ 新服务**不是简单换域名**：目录结构和部分文件名都变了，必须按下面的对照表改路径。

## 二、三步完成迁移

1. **搜**：全局搜索 `data.mars2d.cn`、`data.mars3d.cn`、`server.mars2d.cn` 和 `server.mars3d.cn/geoserver`，把所有引用列出来。
2. **改**：按第三节对照表替换地址；需要 key 的补上（地址已有其他参数时用 `&key=`）；同时按第五节的二维写法处理 `layers`/`typeName`、`{-y}`、ArcGIS 图层 id 和 `token`。
3. **验**：运行项目，浏览器 Network 中不应再出现上述旧域名；瓦片、服务请求应为 200；返回 401 说明缺少 key 或 key 无效，404 一般是路径或服务名不对。

## 三、新旧地址对照表

新服务统一前缀（下文用 `{server_origin}` 表示）：

```text
{server_origin} = https://server.mars3d.cn
数据服务根地址  = {server_origin}/mars3d-server
```

服务地址按 `协议/[目录/]{服务名}` 组织，示例里的 `hefei`、`china` 是目录名，例如 `wms/hefei/xiangmu`、`xyz/china/dizhi`。

| 类型 | 旧地址 | 新地址 | 需要 key |
| --- | --- | --- | --- |
| XYZ 瓦片 | `//data.mars3d.cn/tile/img/{z}/{x}/{y}.jpg` | `{server_origin}/mars3d-server/xyz/img/{z}/{x}/{y}?key={server_token}` | 需要 |
| 地质瓦片 | `//data.mars3d.cn/tile/dizhiChina/{z}/{x}/{y}.png` | `{server_origin}/mars3d-server/xyz/china/dizhi/{z}/{x}/{y}?key={server_token}` | 需要 |
| ArcGIS 切片缓存 | `//data.mars2d.cn/arcgis_cache/{数据集}/_alllayers/...` | `{server_origin}/mars3d-server/file/image/arcgis-cache/{数据集}/_alllayers/...` | 不需要 |
| WMS | `//server.mars2d.cn/geoserver/mars/wms`（`layers: "mars:hf..."`） | `{server_origin}/mars3d-server/wms/hefei/{服务名}?key={server_token}`（`layers: "{服务名}"`） | 需要 |
| WFS | `//server.mars2d.cn/geoserver/mars/ows`（`typeNS: "mars"`、`typeName: "hfjzw"`） | `{server_origin}/mars3d-server/wfs/hefei/{服务名}?key={server_token}`（去掉 `typeNS`，`typeName` 填服务名） | 需要 |
| WMTS | `//server.mars3d.cn/geoserver/gwc/service/wmts` | `{server_origin}/mars3d-server/wmts/hefei/img?key={server_token}` | 需要 |
| PBF（MVT） | `//server.mars2d.cn/geoserver/gwc/service/tms/1.0.0/mars%3Ahfgh3857@EPSG%3A3857@pbf/{z}/{x}/{-y}.pbf` | `{server_origin}/mars3d-server/mvt/hefei/{服务名}/{z}/{x}/{y}.pbf?key={server_token}` | 需要 |
| ArcGIS 动态 | `//server.mars2d.cn/arcgis/rest/services/mars/{服务}/MapServer` | `{server_origin}/mars3d-server/arcgis/hefei/{服务名}/MapServer?key={server_token}` | 需要 |
| ArcGIS 要素 | `//server.mars2d.cn/arcgis/rest/services/mars/hefei/MapServer/{图层id}` | `{server_origin}/mars3d-server/arcgis/hefei/{服务名}/FeatureServer/0`（图层 `token` 参数） | 需要 |
| GeoJSON | `//data.mars2d.cn/file/geojson/...` | `{server_origin}/mars3d-server/file/vector/geojson/...` | 不需要 |
| 行政区 GeoJSON | `//data.mars2d.cn/file/geojson/areas/...` | `{server_origin}/mars3d-server/file/vector/geojson/areas/...` | 不需要 |
| 标绘数据 | `//data.mars2d.cn/file/geojson/mars2d-draw.json` | `{server_origin}/mars3d-server/file/vector/geojson/mars2d-draw.json` | 不需要 |
| KML / KMZ | `//data.mars2d.cn/file/kml/...` | `{server_origin}/mars3d-server/file/vector/kml/...` | 不需要 |
| 业务数据（台风、热力、微博等） | `//data.mars2d.cn/file/apidemo/...` | `{server_origin}/mars3d-server/file/vector/apidata/...` | 不需要 |
| 图片（世界图、雷达、装饰图） | `//data.mars2d.cn/file/img/...` | `{server_origin}/mars3d-server/file/image/map/...` | 不需要 |
| 图标（marker） | `//data.mars3d.cn/img/marker/...` | `{server_origin}/mars3d-server/file/image/marker/...` | 不需要 |
| 视频 | `//data.mars2d.cn/file/video/...` | `{server_origin}/mars3d-server/file/video/...` | 不需要 |
| SHP | `//data.mars3d.cn/file/shp/...` | `{server_origin}/mars3d-server/file/archive/shp/...` | 不需要 |
| 代理 | `//server.mars2d.cn/proxy/` | `{server_origin}/mars3d-server/proxy/` | 不需要 |

几点说明：

- `file/geojson/` 改为 `file/vector/geojson/`；`file/kml/`、`file/apidemo/`、`file/img/`、`file/shp/` 也都换了目录，必须逐条改，不能只换域名。
- `arcgis_cache/` 整体挪到 `file/image/arcgis-cache/` 下，部分数据集还改了名（如 `googleVec` → `vec`）。
- WMS 的 `layers` 去掉 `mars:` 前缀；WFS 去掉 `typeNS`，`typeName` 直接写服务名，`geometryField` 由 `the_geom` 改为 `geom`（以服务实际字段为准）。
- PBF 新地址是标准 XYZ 方案，旧地址里的 `{-y}` 要改成 `{y}`。
- 旧 ArcGIS 的图层 id（如 `MapServer/39`、`MapServer/24`）不能照抄：新服务按业务拆分，每个服务只有一个图层 `0`。
- 视频、代理的目录本身没变，只是域名和前缀变了。

## 四、地址怎么写

### 方式一：直接写完整地址（最省事，任意版本可用）

```text
https://server.mars3d.cn/mars3d-server/wms/hefei/xiangmu?key=mk_zYKA6rEBEgSYmZLbo3GAce3BFvHujckd
```

### 方式二：用占位符（示例工程与通用项目模板的写法）

在 `config.json` 顶部配置：

```json
"templateValues": {
  "server_origin": "https://server.mars3d.cn",
  "server_token": "mk_zYKA6rEBEgSYmZLbo3GAce3BFvHujckd"
}
```

图层和配置里直接引用，SDK 在创建地图、创建图层时解析：

```json
{
  "type": "wms",
  "name": "教育设施点",
  "url": "{server_origin}/mars3d-server/wms/hefei/xiangmu?key={server_token}",
  "layers": "xiangmu"
}
```

> `templateValues` 需要新版 Mars2D SDK 支持：示例工程内置的构建已支持；npm 上已发布的 v3.5.4 还不识别这个字段（用 npm 安装 v3.5.4 的项目里，占位符会被原样请求）。未升级 SDK 时请用方式一或方式三。
>
> 该占位符只在 SDK 创建地图和图层时解析；函数里自己写的 `fetch`/`axios` 不会解析。

### 方式三：代码运行时拼接（任意版本可用）

```js
// 从地图配置取模板值（新版 SDK；旧版可换成自己的常量）
const { server_origin, server_token } = map.templateValues
const url = `${server_origin}/mars3d-server/file/vector/geojson/areas/340100.json`

// 或用 SDK 的模板方法
const url2 = mars2d.Util.template("{server_origin}/mars3d-server/wms/hefei/xiangmu?key={server_token}", map.templateValues)
```

示例工程还会把值挂到 `window` 上，示例代码里可以直接用：

```js
const url = `${window.server_origin}/mars3d-server/file/vector/geojson/areas/340100.json`
```

### key（token）规则

- 需要 key：XYZ 瓦片、WMS、WFS、WMTS、PBF（MVT）、ArcGIS 服务，以及 `graphic`、`geojson` 等服务协议发布的数据包；
- 不需要 key：`file/vector/...`（GeoJSON、KML）、`file/archive/...`（SHP）、`file/image/...`（图片、图标）、`file/video/...`、`proxy/`；示例数据都是公开文件；
- 地址已有其他查询参数时用 `&key=`，避免重复 `?`；
- ArcGIS 要素图层在二维里用图层的 `token` 参数传 key（SDK 会自动拼到请求上），不要和 URL 里的 `?key=` 重复；
- 示例工程内置了演示 token；正式项目请使用自己的 token，建议放在 `templateValues` 中统一配置，不要散落在业务代码里。

## 五、二维图层写法

下面是最常用的几种类型，可直接放进 `config.json` 的 `basemaps` 或 `operationallayers`。

### XYZ 瓦片

```json
{
  "name": "离线影像",
  "type": "xyz",
  "url": "{server_origin}/mars3d-server/xyz/img/{z}/{x}/{y}?key={server_token}",
  "chinaCRS": "GCJ02",
  "maxZoom": 13
}
```

### WMS

```json
{
  "name": "教育设施点",
  "type": "wms",
  "url": "{server_origin}/mars3d-server/wms/hefei/xiangmu?key={server_token}",
  "layers": "xiangmu",
  "transparent": true,
  "format": "image/png"
}
```

### WMTS

```json
{
  "name": "合肥影像",
  "type": "wmts",
  "url": "{server_origin}/mars3d-server/wmts/hefei/img?key={server_token}",
  "layer": "img",
  "style": "default",
  "format": "image/png",
  "tileMatrixSetID": "GoogleMapsCompatible",
  "maxNativeZoom": 12
}
```

### PBF 矢量瓦片

```json
{
  "name": "规划图",
  "type": "pbf",
  "url": "{server_origin}/mars3d-server/mvt/hefei/guihua/{z}/{x}/{y}.pbf?key={server_token}",
  "interactive": true
}
```

### ArcGIS 动态图层

```json
{
  "name": "规划图",
  "type": "arcgis_dynamic",
  "url": "{server_origin}/mars3d-server/arcgis/hefei/guihua/MapServer?key={server_token}",
  "layers": [0]
}
```

### ArcGIS 要素图层（FeatureServer）

```json
{
  "name": "公共文化设施",
  "type": "arcgis_feature",
  "url": "{server_origin}/mars3d-server/arcgis/hefei/xiangmu/FeatureServer/0",
  "token": "{server_token}",
  "where": "项目类型 = '公共文化设施'"
}
```

> `arcgis_feature`、`arcgis_dynamic` 由 `mars2d-esri` 插件提供；示例工程和通用项目模板已经引入，自己搭建的项目需要额外引一下插件。

### WFS

```json
{
  "name": "建筑物面",
  "type": "wfs",
  "url": "{server_origin}/mars3d-server/wfs/hefei/jianzhuwu?key={server_token}",
  "typeName": "jianzhuwu",
  "geometryField": "geom",
  "version": "2.0.0"
}
```

> 也有项目模板直接用 `type: "geojson"` 请求 WFS 的 GetFeature 地址：新地址为 `.../wfs/hefei/{服务名}?key={server_token}&service=WFS&request=GetFeature&version=2.0.0&typeNames={服务名}&outputFormat=application%2Fjson`，`typeNames` 同样不带 `mars:` 前缀。

### GeoJSON

```json
{
  "name": "全国省界",
  "type": "geojson",
  "url": "{server_origin}/mars3d-server/file/vector/geojson/areas/100000_full.json"
}
```

### ArcGIS 切片缓存

```json
{
  "name": "合肥规划图",
  "type": "arcgis_cache",
  "url": "{server_origin}/mars3d-server/file/image/arcgis-cache/vec/_alllayers/{z}/{y}/{x}.jpg",
  "upperCase": true
}
```

> `arcgis_cache` 的 URL 模板是 `{z}/{y}/{x}`（先 y 后 x），SDK 会把它转成 `L00/R00000001/C00000001` 形式的目录名；`upperCase` 要与缓存实际大小写一致。

## 六、服务与数据清单

当前新服务提供的合肥演示服务（`{服务名}` 直接用在地址里）：

| 服务名 | 内容 | WMS | WFS | WMTS | PBF | ArcGIS |
| --- | --- | :---: | :---: | :---: | :---: | --- |
| `xiangmu` | 项目设施点 | ✓ | ✓ | — | ✓ | MapServer / FeatureServer |
| `jianzhuwu` | 建筑物面 | ✓ | ✓ | — | — | MapServer / FeatureServer |
| `guihua` | 规划用地 | ✓ | — | — | ✓ | MapServer / FeatureServer |
| `guidao` | 轨道交通线 | ✓ | — | — | ✓ | MapServer / FeatureServer |
| `shequ` | 社区面 | ✓ | — | — | ✓ | MapServer / FeatureServer |
| `img` | 合肥影像 | ✓ | — | ✓ | — | MapServer |

其他栅格数据：

| 数据集 | 说明 | XYZ 地址 |
| --- | --- | --- |
| `xyz/img` | 全球离线影像（示例里的“离线影像(供参考)”） | `{server_origin}/mars3d-server/xyz/img/{z}/{x}/{y}?key={server_token}` |
| `xyz/hefei/img` | 合肥卫星影像（最高 12 级） | `{server_origin}/mars3d-server/xyz/hefei/img/{z}/{x}/{y}.png?key={server_token}` |
| `xyz/china/dizhi` | 中国地质地图（最高 10 级） | `{server_origin}/mars3d-server/xyz/china/dizhi/{z}/{x}/{y}?key={server_token}` |

服务名以实际清单为准，可用附录 B 的接口查询。

## 七、迁移自检

- [ ] 代码和配置中搜索 `data.mars2d.cn`、`data.mars3d.cn`、`server.mars2d.cn`，结果为 0
- [ ] WMS 的 `layers`、WFS 的 `typeName` 已改成服务名，不再带 `mars:` 前缀或 `typeNS`
- [ ] WFS 的 `geometryField` 已按新服务改为 `geom`
- [ ] PBF 地址已改成 `{z}/{x}/{y}.pbf`，没有残留 `{-y}`
- [ ] ArcGIS 要素图层用 `token` 传 key，动态图层 URL 带 `?key=`
- [ ] XYZ、WMS、WMTS、PBF、ArcGIS、WFS 地址都带了 key（静态文件除外）
- [ ] 浏览器 Network 中没有 404、401，也没有 `{server_origin}` 这样的字面量请求
- [ ] 至少各打开一个瓦片、WMS、PBF、ArcGIS、GeoJSON 图层，确认显示正常

## 八、常见问题

**Q1：我只把域名换成 server.mars3d.cn，为什么还是 404？**
新服务的目录结构变了：`file/geojson/` → `file/vector/geojson/`，`file/apidemo/` → `file/vector/apidata/`，`file/kml/` → `file/vector/kml/`，`file/img/` → `file/image/map/`，`tile/` → `xyz/`，`arcgis_cache/` → `file/image/arcgis-cache/`。必须按第三节对照表一并修改路径。

**Q2：请求返回 401 是什么原因？**
该资源需要 key。请检查是否带上了 `?key=mk_zYKA6rEBEgSYmZLbo3GAce3BFvHujckd`（2D 示例的演示 token）；如果地址原本已有查询参数，应使用 `&key=`。ArcGIS 要素图层按示例用 `token` 参数传 key（SDK 会自动拼到请求上），URL 里再拼 `?key=` 会重复。

**Q3：2026 年 12 月 14 日之后旧地址还能访问吗？**
不能。停用后 `data.mars2d.cn`、`data.mars3d.cn` 不再提供数据；`server.mars2d.cn` 上的服务接口已经不可用，引用旧地址的图层会加载失败。

**Q4：旧数据在新服务里找不到怎么办？**
部分历史数据（如个别 KML、部分业务 JSON、个别 ArcGIS 切片缓存数据集）没有迁移到新服务，示例中已相应调整或删除。如果你的项目依赖这些数据，请联系我们确认，不要继续引用旧域名。

**Q5：token 从哪里获取？**
示例工程内置了演示 token，可直接用于学习和演示；正式项目请使用自己的 token（可联系对接的商务或技术支持获取），并在 `templateValues` 中统一配置。

**Q6：二维项目里出现 glTF、3D Tiles、地形地址怎么办？**
这些是 Mars3D（三维）专用资源，Mars2D 本来就不会加载。项目里如果有从三维示例复制过来的 `model/`、`tileset/`、`terrain/` 地址，可以直接删除；需要展示模型时改用图片标注或 DIV 图形。

**Q7：WMS/WFS 的服务名怎么和旧图层对应？**
旧演示服务按 `mars:hf*` 和 `typeNS: "mars"` 分层（如 `mars:hfjy`、`mars:hfdl`、`mars:hfjzw`、`mars:hfgh`），新服务按业务重组为 `xiangmu`、`guidao`、`jianzhuwu`、`guihua`、`shequ`、`img`。请按第六节的内容对照选择，不要按旧图层名猜。

**Q8：ArcGIS 的 `MapServer/39`、`MapServer/24` 还能用吗？**
不能照抄。新服务每个业务只有一个服务、一个图层 `0`：动态出图用 `.../{服务名}/MapServer` + `layers: [0]`，要素查询用 `.../{服务名}/FeatureServer/0`。

**Q9：升级 SDK 后天地图/高德/百度的 token 报错？**
本次迁移只涉及 Mars3D Server 的数据地址。新版 SDK 不再内置第三方 Token，天地图、高德、百度、Mapbox 的 key 需要在对应图层或查询类里显式传入，详见二维文档“第三方 Token 配置”。

**Q10：`{server_origin}` 原样出现在 Network 里？**
说明这个地址没有被 SDK 解析：可能写在函数里的 `fetch`，或 SDK 版本不支持 `templateValues`。请改用完整地址，或按方式三在代码里取 `map.templateValues` 拼接。

## 附录 A：二维常用数据新旧路径对照

旧地址为 `https://data.mars2d.cn/` 或 `https://data.mars3d.cn/` + 左列，新地址为 `{server_origin}/mars3d-server/` + 右列。

| 旧路径 | 新路径 |
| --- | --- |
| `file/geojson/areas/100000_full.json` | `file/vector/geojson/areas/100000_full.json` |
| `file/geojson/areas/340100_full.json` | `file/vector/geojson/areas/340100_full.json` |
| `file/geojson/guihua.json` | `file/vector/geojson/guihua.json` |
| `file/geojson/mars2d-draw.json` | `file/vector/geojson/mars2d-draw.json` |
| `file/geojson/hfty-point.json` | `file/vector/geojson/hfty-point.json` |
| `file/kml/hftl.kml` | `file/vector/kml/hftl.kml` |
| `file/apidemo/typhoon/list_2020.json` | `file/vector/apidata/typhoon/list_2020.json` |
| `file/apidemo/gaoxiao.json` | `file/vector/apidata/gaoxiao.json` |
| `file/apidemo/heat.json` | `file/vector/apidata/heat-fuzhou.json`（示例已换数据） |
| `file/img/world/world.jpg` | `file/image/map/world/world.jpg` |
| `file/img/radar/201906211112.PNG` | `file/image/map/radar/201906211112.PNG` |
| `file/img/zkd-dq.png` | `file/image/map/zkd-dq.png` |
| `file/video/lukou.mp4` | `file/video/lukou.mp4`（目录不变） |
| `arcgis_cache/googleVec/_alllayers/...` | `file/image/arcgis-cache/vec/_alllayers/...` |
| `arcgis_cache/hfghBundle/_alllayers` | `file/image/arcgis-cache/hfghBundle/_alllayers` |
| `tile/img/{z}/{x}/{y}.jpg` | `xyz/img/{z}/{x}/{y}` |
| `tile/dizhiChina/{z}/{x}/{y}.png` | `xyz/china/dizhi/{z}/{x}/{y}` |
| `tile/baiduVec/{z}/{x}/{y}.jpg` | 无对应数据，改用 `type: "baidu"` 在线底图或自备瓦片 |
| `file/shp/hefei_xz.zip` | `file/archive/shp/hefei_xz.zip` |

> 表中只列了示例里出现过的常用文件；其他文件按目录规则对应，找不到时用附录 B 或联系我们确认。

## 附录 B：新服务数据清单接口

不确定新服务里有哪些数据、叫什么名字时，可直接请求以下清单（`mk_zYKA6rEBEgSYmZLbo3GAce3BFvHujckd` 是当前可用的实际 token）：

```text
瓦片：   https://server.mars3d.cn/mars3d-server/xyz/?f=list&key=mk_zYKA6rEBEgSYmZLbo3GAce3BFvHujckd
WMTS：   https://server.mars3d.cn/mars3d-server/wmts/?f=list&key=mk_zYKA6rEBEgSYmZLbo3GAce3BFvHujckd
WMS：    https://server.mars3d.cn/mars3d-server/wms/hefei/?key=mk_zYKA6rEBEgSYmZLbo3GAce3BFvHujckd
WFS：    https://server.mars3d.cn/mars3d-server/wfs/hefei/?key=mk_zYKA6rEBEgSYmZLbo3GAce3BFvHujckd
ArcGIS： https://server.mars3d.cn/mars3d-server/arcgis/hefei/?key=mk_zYKA6rEBEgSYmZLbo3GAce3BFvHujckd
PBF：    https://server.mars3d.cn/mars3d-server/mvt/?f=list&key=mk_zYKA6rEBEgSYmZLbo3GAce3BFvHujckd
```

返回结果为 JSON，包含每项数据的名称、类型、范围、可用的服务地址（如 `services.wms.url`、`services.arcgis.url`），可直接对照使用。`file/` 下的静态文件是磁盘目录直出，没有清单接口，按附录 A 的路径规则访问。


## 附件

当前 功能示例 源码中的[config.json](../public/config/config.json) 或 各对应示例的 map.js中，均已经替换，可以直接参考。
