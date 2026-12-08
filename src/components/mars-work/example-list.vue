<template>
  <div class="example-page">
    <h1 class="sr-only">Mars2D 开发中心 · 功能示例</h1>

    <div class="page-body">
      <!-- 侧栏分类 -->
      <aside
        id="category-panel"
        class="sidebar"
        :class="{ 'is-open': mobileFilterOpen }"
        :inert="isMobile && !mobileFilterOpen ? true : undefined"
        aria-label="示例分类"
      >
        <nav class="sidebar-nav">
          <div v-for="item in sidebarList" :key="item.id" class="sidebar-group">
            <button
              type="button"
              class="side1-item"
              :class="{ active: activeFirstId === item.id }"
              :aria-expanded="expandedFirstId === item.id"
              :aria-controls="'sidebar-' + item.id"
              @click="toggleFirst(item)"
            >
              <mars-icon class="cat-icon" :icon="categoryIcon(item.icon)" width="15" color="currentColor" aria-hidden="true"></mars-icon>
              <span class="name">{{ item.name }}</span>
              <span class="count">{{ item.count }}</span>
              <mars-icon class="chevron" :icon="expandedFirstId === item.id ? 'down' : 'right'" width="16"></mars-icon>
            </button>
            <div v-show="expandedFirstId === item.id" :id="'sidebar-' + item.id" class="sidebar-children">
              <a
                v-for="item1 in item.children"
                :key="item1.id"
                class="side2-item"
                :class="{ active: activeSecondId === item1.id }"
                :href="'#' + item1.id"
                @click.prevent="clickSecond(item1)"
              >
                <span class="dot" aria-hidden="true"></span>
                <span class="name">{{ item1.name }}</span>
                <span class="count">{{ item1.count }}</span>
              </a>
            </div>
          </div>
        </nav>

        <div class="sidebar-foot">
          <span class="total"
            >共 <strong>{{ displayTotal }}</strong> 个示例</span
          >
        </div>
      </aside>

      <!-- 窄屏抽屉遮罩 -->
      <div v-if="mobileFilterOpen" class="sidebar-mask" aria-hidden="true" @click="closeMobileFilter(true)"></div>

      <!-- 右栏：工具条固定在顶部，示例卡片区域滚动 -->
      <div class="content-col">
        <!-- 工具条：搜索 / 结果统计 / 打开页与移动端分类入口 -->
        <div class="page-head" :class="{ 'is-stuck': wrapFixed }">
          <div class="page-head-inner">
            <div class="search-box">
              <input
                v-model="searchValue"
                type="text"
                placeholder="输入示例名称、拼音或 API 关键字"
                aria-label="按示例名称、拼音或 API 筛选"
                @input="searchDetail"
                @keyup.enter="searchDetail"
              />
              <button v-if="searchValue" type="button" class="search-clear" aria-label="清空筛选" @click="clearAll">
                <mars-icon icon="close" width="16"></mars-icon>
              </button>
              <button type="button" class="search-btn" aria-label="搜索" @click="searchDetail">
                <mars-icon icon="search" width="20" color="#4D5669"></mars-icon>
              </button>
            </div>

            <p v-if="!loading && !loadFailed && searchValue" class="result-hint" role="status">
              筛选到 <strong>{{ resultCount }}</strong> 个示例
            </p>

            <div class="head-actions">
              <!-- 打开页面下拉：选择结果持久化 -->
              <select v-model="openPage" class="open-page-select" title="选择示例打开页面" aria-label="选择示例打开页面">
                <option v-for="page in openPageOptions" :key="page.value" :value="page.value">{{ page.label }}</option>
              </select>

              <button
                ref="filterBtn"
                type="button"
                class="mobile-filter-btn"
                :class="{ 'is-open': mobileFilterOpen }"
                :aria-expanded="mobileFilterOpen"
                aria-controls="category-panel"
                @click="toggleMobileFilter"
              >
                <span class="label">分类</span>
                <strong>{{ activeFirstName }}</strong>
                <span class="chevron" aria-hidden="true"></span>
              </button>
            </div>
          </div>
        </div>

        <div class="content">
          <div v-if="loading" class="list-skeleton" aria-hidden="true">
            <div v-for="n in 8" :key="n" class="sk-card"></div>
          </div>

          <div v-else-if="loadFailed" class="state-card" role="alert">
            <p>{{ loadError || "示例清单加载失败，请检查网络后重试。" }}</p>
            <button type="button" class="state-btn" @click="retryLoad">重新加载</button>
          </div>

          <div v-else-if="!renderList.length" class="state-card">
            <p>没有找到与“{{ searchValue }}”匹配的示例。</p>
            <button type="button" class="state-btn" @click="resetFilters">清空筛选</button>
          </div>

          <template v-else>
            <section v-for="item in renderList" :id="item.id" :key="item.id" class="category">
              <header class="category-title">
                <span class="title-box">
                  <mars-icon class="cat-icon" :icon="categoryIcon(item.icon)" width="16" color="currentColor" aria-hidden="true"></mars-icon>
                  <span class="title">{{ item.name }}（{{ item.count }}）</span>
                </span>
                <span class="line" aria-hidden="true"></span>
              </header>

              <div class="sub-groups">
                <div
                  v-for="item1 in item.children"
                  :id="item1.id"
                  :key="item1.id"
                  class="sub-group"
                  :style="{ '--card-count': item1.children.length }"
                >
                  <h2 class="sub-title">
                    {{ item1.name }}（{{ item1.count }}）
                    <span v-if="item1.details" class="help-wrap" :class="{ 'is-open': detailOpenId === item1.id }">
                      <button
                        type="button"
                        class="help-btn"
                        :aria-label="item1.name + ' 说明'"
                        :aria-describedby="'detail-' + item1.id"
                        @click="onDetailClick(item1.id)"
                      >
                        <mars-icon icon="help" width="18" color="#2468f2"></mars-icon>
                      </button>
                      <span :id="'detail-' + item1.id" class="detail-tip" role="tooltip">{{ item1.details }}</span>
                    </span>
                  </h2>

                  <ul class="cards">
                    <example-card
                      v-for="item2 in item1.children"
                      :key="item2.id"
                      :item="item2"
                      :title="getTitle(item2)"
                      :is-new="isnew(item2)"
                      @jump="jumpurl"
                    />
                  </ul>
                </div>
              </div>
            </section>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import MarsIcon from "@mars/components/mars-ui/mars-icon/index.vue"
import ExampleCard from "./example-card.vue"
import { resolveCategoryIcon } from "./category-icon"
import { getFunctionManifestUrl, getPinyinIndexUrl } from "@mars/utils/example-source"
import { createPinyinIndex, matchesExample, normalizeSearchKeyword } from "@mars/utils/example-search"
import { DEFAULT_OPEN_PAGE, OPEN_PAGE_OPTIONS } from "@mars/utils/open-page"
// 编辑器必须静态导入：Vite 8 dev 下动态 import 预构建的 editor bundle 会一直 pending（已复现），
// 静态导入同时确保 monaco worker 环境在实例化前就绪。
import { Editor as MarsgisEditor, Util } from "@marsgis/editor"
import { createEditorConfig } from "@mars/utils/editor-config"
import "@mars/utils/monaco-env"

const OPEN_PAGE_STORAGE_KEY = "mars2d-example-open-page"

export default {
  components: {
    MarsIcon,
    ExampleCard,
  },
  data() {
    return {
      examples_list: [], // 分组树与配置 map 合并后的完整配置
      list: [], // 当前展示的配置（搜索过滤后）
      searchValue: "",
      allCount: 0, // 示例总数
      loadToken: 0, // 清单加载序号，重复加载时用于丢弃过期请求的结果
      loading: true, // 清单与编辑器模块加载中
      loadFailed: false, // 示例清单（config/example*.json）加载失败
      loadError: "", // 失败原因（区分列表/配置树/编辑器模块）
      wrapFixed: false, // 页面滚动后工具条阴影（工具条本身由 CSS sticky 吸顶）
      mobileFilterOpen: false, // 窄屏分类面板
      isMobile: false, // 窄屏断点（分类面板改为抽屉）
      detailOpenId: null, // 当前展开的子分类说明
      activeFirstId: null, // 侧栏当前高亮的一级分类
      expandedFirstId: null, // 侧栏当前展开的一级分类
      activeSecondId: null, // 侧栏当前选中的二级分类
      // 打开页面：由下拉直接选择，选择结果写入 localStorage
      openPage: DEFAULT_OPEN_PAGE,
    }
  },
  computed: {
    // 打开页选项与跳转配置同源（utils/open-page）
    openPageOptions() {
      return OPEN_PAGE_OPTIONS
    },
    // 侧栏与搜索的源数据：完整清单
    sidebarList() {
      return this.examples_list
    },
    // 侧栏底部总数
    displayTotal() {
      return this.allCount
    },
    // 实际渲染的树：过滤掉无 main 的占位项和空分组
    renderList() {
      return (this.list || [])
        .map((item) => {
          const children = (item.children || [])
            .map((item1) => {
              const cards = (item1.children || []).filter((item2) => this.isVisible(item2))
              return { ...item1, count: cards.length, children: cards }
            })
            .filter((item1) => item1.children.length > 0)
          return { ...item, count: children.reduce((sum, item1) => sum + item1.children.length, 0), children }
        })
        .filter((item) => item.children.length > 0)
    },
    resultCount() {
      return this.renderList.reduce((total, item) => total + item.children.reduce((sum, item1) => sum + item1.children.length, 0), 0)
    },
    activeFirstName() {
      const matched = this.sidebarList.find((item) => item.id === this.activeFirstId)
      return matched ? matched.name : "全部"
    },
  },
  watch: {
    openPage() {
      this.normalizeOpenPage()
      this.persistOpenPage()
    },
  },
  created() {
    // 拼音索引只在搜索时读取，不参与渲染
    this.pinyinIndex = new Map()
    this.restoreOpenPage()
    this.loadPinyinIndex()
    this.initExampleList()
  },
  mounted() {
    // 工具条阴影：窗口滚动（窄屏）与右侧面板容器滚动（桌面端）都需监听
    window.addEventListener("scroll", this.onPageScroll, { passive: true })
    this.listScrollContainer()?.addEventListener("scroll", this.onPageScroll, { passive: true })
    document.addEventListener("pointerdown", this.onDocumentPointerDown)
    window.addEventListener("keydown", this.onKeydown)
    // 断点与样式中的 1100px 保持一致：窄屏时分类改为抽屉，关闭状态不可聚焦
    if (window.matchMedia) {
      this.mobileQuery = window.matchMedia("(max-width: 1100px)")
      this.isMobile = this.mobileQuery.matches
      this.mobileQuery.addEventListener("change", this.onViewportChange)
    }
  },
  beforeUnmount() {
    // 组件卸载时移除监听，避免事件泄漏
    this.listScrollContainer()?.removeEventListener("scroll", this.onPageScroll)
    window.removeEventListener("scroll", this.onPageScroll)
    document.removeEventListener("pointerdown", this.onDocumentPointerDown)
    window.removeEventListener("keydown", this.onKeydown)
    this.mobileQuery?.removeEventListener("change", this.onViewportChange)
  },
  methods: {
    // npm 版本展示：与示例实际版本统一带 v 前缀；未取到时区分“获取中”和失败占位
    // 打开页面持久化：只存用户选择，不依赖清单加载结果；存储不可用时静默降级
    restoreOpenPage() {
      try {
        const raw = localStorage.getItem(OPEN_PAGE_STORAGE_KEY)
        if (!raw) {
          return
        }
        const value = JSON.parse(raw)
        if (typeof value?.openPage === "string") {
          this.openPage = value.openPage
        }
        this.normalizeOpenPage()
      } catch {
        // localStorage 被禁用或内容损坏时保持默认值
      }
    },
    persistOpenPage() {
      try {
        localStorage.setItem(OPEN_PAGE_STORAGE_KEY, JSON.stringify({ openPage: this.openPage }))
      } catch {
        // 隐私模式/存储配额异常不影响页面打开
      }
    },
    normalizeOpenPage() {
      if (!this.openPageOptions.some((page) => page.value === this.openPage)) {
        this.openPage = DEFAULT_OPEN_PAGE
      }
    },

    // 当前页面滚动容器：桌面端为 .content-col，窄屏为窗口
    listScrollContainer() {
      return this.$el ? this.$el.querySelector(".content-col") : null
    },
    onPageScroll() {
      this.isfixed()
    },
    // 分类图标：配置里的 icon（兼容 fa-* 写法）→ mars-icon 图标名
    categoryIcon(icon) {
      return resolveCategoryIcon(icon)
    },
    // 动态引入 @marsgis/editor，首页首屏不再预加载编辑器与 monaco。
    // 编辑器实例仅用于初始化 Util 的静态配置（configSourceUrl / configMapUrl 等），Util.getExampleList() 依赖该配置。
    async initExampleList() {
      const token = ++this.loadToken
      this.loading = true
      this.loadFailed = false
      this.loadError = ""
      try {
        const configSourceUrl = getFunctionManifestUrl()
        // 重复加载时丢弃本次结果，避免慢请求覆盖新清单
        if (token !== this.loadToken) {
          return
        }
        // 列表页只需用编辑器初始化 Util 的静态配置（configSourceUrl / configMapUrl），
        // 不渲染编辑器；编辑器实例不挂载到 DOM。
        this.marsEditor = new MarsgisEditor(createEditorConfig({ configSourceUrl }))
        const data = await Util.getExampleList()
        // 重复加载时丢弃本次结果，避免慢请求覆盖新清单
        if (token !== this.loadToken) {
          return
        }
        this.examples_list = data
        this.allCount = Util.totalCount
        this.searchDetail()
        this.initActiveState(this.sidebarList)
      } catch (error) {
        // 清单请求失败（网络/404/数据格式错误）或编辑器模块加载失败时给出可见反馈
        if (token === this.loadToken) {
          this.loadFailed = true
          this.loadError = error instanceof Error ? error.message : ""
        }
      } finally {
        if (token === this.loadToken) {
          this.loading = false
        }
      }
    },
    retryLoad() {
      this.initExampleList()
    },
    // 默认展开首个分类并选中其第一个子分类，与线上示例页保持一致
    initActiveState(list) {
      this.activeFirstId = null
      this.expandedFirstId = null
      this.activeSecondId = null
      const first = (list || [])[0]
      if (!first) {
        return
      }
      this.activeFirstId = first.id
      this.expandedFirstId = first.id
      const firstChild = (first.children || []).find((item) => item.children && item.children.length)
      this.activeSecondId = firstChild ? firstChild.id : null
    },
    isVisible(item) {
      return !!item.main && item.hidden !== true
    },
    clearBoth() {
      this.clearAll()
    },
    // 点击一级分类：展开并高亮，再次点击收起
    toggleFirst(item) {
      if (this.activeFirstId === item.id && this.expandedFirstId === item.id && !this.isMobile) {
        this.expandedFirstId = null
        return
      }
      // 移动端抽屉中再次点击当前分类也应关闭抽屉并定位，而不是只折叠
      this.activeFirstId = item.id
      this.expandedFirstId = item.id
      this.closeMobileFilter()
      this.scrollToSection(item.id)
    },
    // 点击二级分类：展开所属一级分类、标记选中、清空搜索并定位到对应分组
    clickSecond(item1) {
      const parent = this.renderList.find((item) => item.children.some((child) => child.id === item1.id))
      if (parent) {
        this.activeFirstId = parent.id
        this.expandedFirstId = parent.id
      }
      this.activeSecondId = item1.id
      this.closeMobileFilter()
      this.clearBoth()
      this.scrollToSection(item1.id)
    },
    toggleMobileFilter() {
      this.mobileFilterOpen = !this.mobileFilterOpen
      if (this.mobileFilterOpen) {
        // 打开抽屉时把焦点移入其中，方便键盘/读屏用户直接浏览分类
        this.$nextTick(() => {
          this.$el.querySelector(".sidebar .side1-item")?.focus()
        })
      }
    },
    closeMobileFilter(restoreFocus = false) {
      if (!this.mobileFilterOpen) {
        return
      }
      this.mobileFilterOpen = false
      // 抽屉关闭后把焦点交还触发按钮，避免焦点停留在 inert 区域
      if (restoreFocus) {
        this.$refs.filterBtn?.focus()
      }
    },
    onViewportChange(event) {
      this.isMobile = event.matches
      if (!event.matches) {
        this.mobileFilterOpen = false
      }
    },
    // 桌面端说明提示由 CSS :hover/:focus 控制；触屏没有 hover，改为点击切换
    onDetailClick(id) {
      if (window.matchMedia && window.matchMedia("(hover: none)").matches) {
        this.detailOpenId = this.detailOpenId === id ? null : id
      }
    },
    // 点击说明提示以外区域或按 Esc 时收起提示，避免遮挡内容
    onDocumentPointerDown(event) {
      const target = event.target
      if (target && target.closest && target.closest(".help-wrap")) {
        return
      }
      this.detailOpenId = null
    },
    onKeydown(event) {
      if (event.key === "Escape") {
        this.detailOpenId = null
        this.closeMobileFilter(true)
      }
    },
    scrollToSection(id) {
      this.$nextTick(() => {
        const target = document.getElementById(id)
        if (target && target.scrollIntoView) {
          target.scrollIntoView({ behavior: "smooth", block: "start" })
        }
      })
    },
    isnew(item) {
      return item.new
    },
    isfixed() {
      // 桌面端滚动发生在 .content-col 容器内，窄屏滚动发生在窗口
      const containerTop = document.querySelector(".content-col")?.scrollTop || 0
      const windowTop = document.documentElement.scrollTop || document.body.scrollTop
      this.wrapFixed = containerTop > 70 || windowTop > 70
    },
    getTitle(item) {
      let title = item.name + "\n目录：" + item.main
      if (item.api) {
        const apiName = item.api.replaceAll(".html", "").replaceAll("global.", "")
        title += "\nAPI：mars2d." + apiName
      }
      if (item.devOnly) {
        title += "\n状态：开发中（尚未发布）"
      }
      return title
    },
    jumpurl(item) {
      this.$emit("jump", item, this.openPage)
    },
    // 拼音索引：构建期按分组树显示名生成，失败时只影响拼音命中，列表与直匹配不受影响
    async loadPinyinIndex() {
      try {
        const response = await fetch(getPinyinIndexUrl())
        if (!response.ok) {
          throw new Error(`拼音索引加载失败：${response.status} ${response.statusText}`)
        }
        this.pinyinIndex = createPinyinIndex(await response.json())
      } catch (error) {
        console.warn("[example-list] 拼音索引加载失败，搜索只匹配名称/API/目录", error)
      }
      // 索引到达前用户可能已输入关键字：补一次筛选，让拼音命中立即生效
      if (this.searchValue.trim() && !this.loading) {
        this.searchDetail()
      }
    },
    searchDetail() {
      const keyword = normalizeSearchKeyword(this.searchValue)
      if (!keyword.text) {
        this.list = this.sidebarList
        return
      }
      this.list = (this.sidebarList || []).reduce((result, item) => {
        const children = (item.children || []).reduce((groups, item1) => {
          const cards = (item1.children || []).filter((item2) => matchesExample(item2, keyword, this.pinyinIndex))
          if (cards.length) {
            groups.push({ ...item1, children: cards, count: cards.length })
          }
          return groups
        }, [])
        if (children.length) {
          result.push({ ...item, children, count: children.reduce((sum, group) => sum + group.children.length, 0) })
        }
        return result
      }, [])
    },
    clearAll() {
      this.searchValue = ""
      this.searchDetail()
    },
    // 无结果时清空搜索
    resetFilters() {
      this.searchValue = ""
      this.searchDetail()
    },
  },
}
</script>

<style scoped lang="less">
.example-page {
  /* 吸顶工具条高度：侧栏与锚点定位据此让出空间 */
  --toolbar-height: 63px;
  min-height: calc(100vh - var(--mh-header-height, 76px));
  background: #fff;
  color: #14253d;
  font-family:
    "PingFang SC",
    "Microsoft YaHei",
    -apple-system,
    "Helvetica Neue",
    Arial,
    sans-serif;
}

/* 仅屏幕阅读器可见（不引入视觉变化） */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* ---------- 工具条 ---------- */
.page-head {
  position: sticky;
  top: var(--mh-header-height, 76px);
  z-index: 30;
  padding: 11px 16px 11px 0;
  background:
    radial-gradient(680px 120px at 8% -30%, #d5f3e6 0%, transparent 62%), linear-gradient(100deg, #f0faf5 0%, #f6fbff 42%, #eff5ff 74%, #e9f2ff 100%);
  border-bottom: 1px solid #e2e6e9;
  transition: box-shadow 0.2s;
}

.page-head.is-stuck {
  box-shadow: 0 8px 24px #16335c16;
}

.page-head-inner {
  display: flex;
  padding-left: 16px;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.search-box {
  display: flex;
  align-items: center;
  width: 400px;
  max-width: 100%;
  height: 40px;
  background: #fff;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}

.search-box:focus-within {
  border-color: #8fb6ff;
  box-shadow: 0 0 0 3px #2468f21f;
}

.search-box input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0 4px 0 14px;
  border: 0;
  background: transparent;
  font-size: 14px;
  color: #14253d;
}

.search-box input::placeholder {
  color: #9aa7b8;
}

.search-clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: #8ba0b8;
  cursor: pointer;
}

.search-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 100%;
  padding: 0;
  border: 0;
  border-left: 1px solid #edf2f8;
  background: none;
  cursor: pointer;
}

.search-clear:focus-visible,
.search-btn:focus-visible,
.mobile-filter-btn:focus-visible,
.result-hint {
  font-size: 13px;
  color: #64748b;
  white-space: nowrap;
}

.result-hint strong {
  padding: 0 2px;
  font-size: 15px;
  font-weight: 600;
  color: #008aff;
}

.head-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
}

.mobile-filter-btn {
  display: none;
  align-items: center;
  gap: 7px;
  height: 34px;
  max-width: 220px;
  padding: 0 12px;
  border: 1px solid #d8e2ee;
  border-radius: 6px;
  background: #fff;
  color: #33475f;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}

.mobile-filter-btn .label {
  flex: none;
  white-space: nowrap;
  color: #8ba0b8;
}

.mobile-filter-btn strong {
  min-width: 0;
  overflow: hidden;
  font-weight: 500;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.mobile-filter-btn .chevron {
  width: 0;
  height: 0;
  margin-left: 2px;
  border-top: 5px solid currentColor;
  border-right: 4px solid transparent;
  border-left: 4px solid transparent;
  opacity: 0.55;
}

.mobile-filter-btn.is-open .chevron {
  transform: rotate(180deg);
}

.open-page-select {
  height: 34px;
  /* 放得下最长选项「编辑页(打开代码)」，避免选中后被截断成半个标签 */
  max-width: 150px;
  padding: 0 8px;
  border: 1px solid #d8e2ee;
  border-radius: 6px;
  background: #fff;
  color: #33475f;
  font-size: 13px;
  cursor: pointer;
}

.open-page-select:hover {
  border-color: #9fc0ef;
}

.open-page-select:focus-visible {
  outline: 2px solid #9fc0ef;
  outline-offset: 1px;
}

/* ---------- 主体两栏 ---------- */
/* 通栏两栏：分类树贴左、内容贴右，不再保留页面外边距 */
.page-body {
  padding: 0 0 72px;
  display: grid;
  grid-template-columns: 264px minmax(0, 1fr);
  gap: 0;
  align-items: start;
}

/* 右栏：工具条吸顶 + 卡片区域 */
.content-col {
  min-width: 0;
}

/* ---------- 侧栏 ---------- */
/* 左侧分类树直达顶栏下方，滚动页面时保持固定 */
.sidebar {
  position: sticky;
  top: var(--mh-header-height, 76px);
  height: calc(100vh - var(--mh-header-height, 76px));
  display: flex;
  flex-direction: column;
  border: 1px solid #e8eef6;
  border-top: 0;
  border-left: 0;
  border-radius: 0 0 8px 0;
  background: linear-gradient(180deg, #f8fdfb 0%, #f2f6fa 100%);
  overflow: hidden;
}

.sidebar-mask {
  display: none;
}

.sidebar-nav {
  flex: 1;
  min-height: 0;
  padding: 6px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.side1-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 9px 6px;
  border: 0;
  border-radius: 6px;
  background: none;
  color: #1d2b3f;
  font: inherit;
  font-size: 15px;
  text-align: left;
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s;
}

.side1-item:hover {
  background: #e9f2ff;
  color: #2468f2;
}

.side1-item.active {
  color: #2468f2;
  background: #e6f0ff;
}

.side1-item .cat-icon {
  display: inline-flex;
  flex: none;
  justify-content: center;
  width: 18px;
  color: #7aa6ff;
}

.side1-item .name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.side1-item .count {
  font-size: 12px;
  color: #93a4ba;
}

.side1-item .chevron {
  flex: none;
  color: #9db1c9;
}

.sidebar-children {
  padding: 2px 0 6px;
}

.side2-item {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 6px 6px 24px;
  border-radius: 6px;
  font-size: 13px;
  color: #45576e;
  transition:
    background 0.15s,
    color 0.15s;
}

.side2-item:hover {
  background: #eef5ff;
  color: #2468f2;
}

.side2-item.active {
  color: #2468f2;
  font-weight: 500;
}

.side2-item .dot {
  width: 3px;
  height: 3px;
  flex: none;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.6;
}

.side2-item .name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.side2-item .count {
  font-size: 11px;
  color: #9db1c9;
}

.sidebar-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 5px 10px;
  border-top: 1px solid #e6edf6;
  background: #fff;
  font-size: 12px;
  color: #7a8ca3;
}

.sidebar-foot .total {
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.sidebar-foot .total strong {
  padding: 0 2px;
  font-size: 14px;
  color: #008aff;
}

.side1-item:focus-visible,
.side2-item:focus-visible {
  outline: 2px solid #008aff;
  outline-offset: 2px;
}

/* ---------- 示例内容 ---------- */
.content {
  min-width: 0;
  padding: 20px 16px 0 0;
}

.category {
  scroll-margin-top: calc(var(--mh-header-height, 76px) + var(--toolbar-height) + 8px);
}

.category + .category {
  margin-top: 26px;
}

.category-title {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 18px;
}

.title-box {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  flex: none;
  min-width: 136px;
  max-width: 100%;
  height: 36px;
  padding: 0 12px;
  border-radius: 4px;
  background: #def0ff;
  color: #038bfe;
}

.title-box .cat-icon {
  display: inline-flex;
  flex: none;
  justify-content: center;
  width: 18px;
}

.title-box .title {
  font-size: 16px;
  line-height: 1;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.line {
  position: relative;
  flex: 1;
  height: 1px;
  background: #e1f0ff;
}

.line::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 106px;
  height: 1px;
  background: #008aff;
}

.sub-group {
  flex: 0 0 auto;
  width: max-content;
  /* 长标题会把 max-content 压成标题宽度；按卡片数兜底，保证同组卡片先横向排布 */
  min-width: min(100%, calc(var(--card-count, 1) * 270px));
  max-width: 100%;
  margin-left: 0;
  scroll-margin-top: calc(var(--mh-header-height, 76px) + var(--toolbar-height) + 8px);
}

.sub-title {
  display: flex;
  align-items: center;
  gap: 2px;
  margin: 15px 0;
  font-size: 18px;
  font-weight: 400;
  color: #071228;
}

.help-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  margin-left: 6px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  cursor: pointer;
}

.help-btn:hover,
.help-btn:focus-visible {
  background: #eaf2ff;
  outline: none;
}

.sub-groups {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 4px 32px;
  padding-left: 20px;
}

.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.sub-group .card {
  box-sizing: border-box;
  flex: 0 1 250px;
  min-width: 220px;
}

.card {
  position: relative;
  padding: 8px;
  border-radius: 6px;
  background: #f2f6fa;
  cursor: pointer;
  overflow: hidden;
  transition:
    box-shadow 0.2s,
    transform 0.2s;
}

.card:hover {
  box-shadow: 0 10px 24px #16335c24;
  transform: translateY(-2px);
}

.card:focus-visible {
  outline: 2px solid #2468f266;
  outline-offset: 2px;
}

.card .pic {
  width: 100%;
  aspect-ratio: 275 / 200;
  border-radius: 4px;
  background: #e8eef6;
  overflow: hidden;
}

.card .pic img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s;
}

.card:hover .pic img {
  transform: scale(1.06);
}

.card-name {
  padding: 10px 2px 2px;
  font-size: 14px;
  line-height: 1.5;
  color: #071228;
  text-align: center;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.card-name .vue {
  width: 14px;
  height: 14px;
  vertical-align: -2px;
}

.card-name .plugin {
  font-size: 12px;
  color: rgba(0, 147, 255, 0.75);
}

.new-flag {
  position: absolute;
  z-index: 2;
  top: 12px;
  left: 12px;
  height: 20px;
  padding: 0 7px;
  border-radius: 10px;
  background: #f5222d;
  color: #fff;
  font-size: 12px;
  line-height: 20px;
}

/* 开发中徽标：固定左上角；同时有“新”时把“新”移到右上角，避免重叠 */
.dev-flag {
  position: absolute;
  z-index: 2;
  top: 12px;
  left: 12px;
  height: 20px;
  padding: 0 7px;
  border-radius: 10px;
  background: #7c4dff;
  color: #fff;
  font-size: 12px;
  line-height: 20px;
  box-shadow: 0 2px 6px #4c2bbf4d;
}

.new-flag.is-dev {
  left: auto;
  right: 12px;
}

.hide-info {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  padding: 0 8px;
  opacity: 0.01;
  pointer-events: none;
}

/* 骨架屏 */
.list-skeleton {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px 24px;
}

.sk-card {
  height: 216px;
  border-radius: 6px;
  background: linear-gradient(90deg, #f2f3f5 25%, #e8eaed 37%, #f2f3f5 63%);
  background-size: 400% 100%;
  animation: sk-shimmer 1.4s ease infinite;
}

@keyframes sk-shimmer {
  0% {
    background-position: 100% 50%;
  }

  100% {
    background-position: 0 50%;
  }
}

/* 加载失败 / 无结果 */
.state-card {
  margin-top: 6px;
  padding: 48px 24px;
  border: 1px solid #e6edf6;
  border-radius: 8px;
  background: #f8fbff;
  font-size: 14px;
  color: #64748b;
  text-align: center;
}

.state-btn {
  height: 36px;
  margin-top: 16px;
  padding: 0 18px;
  border: 1px solid #2468f2;
  border-radius: 5px;
  background: #2468f2;
  color: #fff;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.2s;
}

.state-btn:hover {
  background: #1456da;
}

/* ---------- 响应式 ---------- */
/* 桌面端改为应用式布局：整页不滚动，左栏固定，仅右侧列表面板内部滚动（同时消除页面级横向滚动条） */
@media (min-width: 1101px) {
  .example-page {
    height: calc(100vh - var(--mh-header-height, 76px));
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  /* 工具条在滚动容器内吸顶，不随卡片滚动 */
  .page-head {
    position: sticky;
    top: 0;
  }

  .page-body {
    flex: 1;
    min-height: 0;
    align-items: stretch;
    overflow: hidden;
    /* 旧滚动模式的底部留白改由滚动容器内的 .content 提供，避免固定高度下出现空白条 */
    padding-bottom: 0;
  }

  /* 左栏占满容器高度，内部导航自行滚动 */
  .sidebar {
    position: static;
    height: auto;
  }

  /* 右栏为唯一滚动容器 */
  .content-col {
    height: 100%;
    overflow-y: auto;
    overflow-x: hidden;
    scrollbar-width: thin;
  }

  /* 滚动到底时卡片与底边留出间距（替代原 .page-body 的 padding-bottom） */
  .content {
    padding: 20px 16px 24px 0;
  }

  /* 锚点定位相对滚动容器，让出吸顶工具条高度 */
  .category,
  .sub-group {
    scroll-margin-top: calc(var(--toolbar-height) + 12px);
  }
}

@media (max-width: 1100px) {
  .page-body {
    grid-template-columns: minmax(0, 1fr);
  }

  /* 断点以下分类收成抽屉，内容成为唯一一栏，需要补回左右内边距 */
  .page-head {
    padding: 11px 16px;
  }

  .content {
    padding: 20px 16px 0;
  }

  .mobile-filter-btn {
    display: inline-flex;
  }

  /* 窄屏分类改为左侧抽屉，不挤占卡片区域；关闭状态通过 inert 不可聚焦 */
  .sidebar {
    position: fixed;
    top: var(--mh-header-height, 76px);
    bottom: 0;
    left: 0;
    z-index: 90;
    width: min(86vw, 320px);
    height: auto;
    border-top: 0;
    border-radius: 0 8px 8px 0;
    box-shadow: 12px 0 32px #0b1c3226;
    transform: translateX(-105%);
    transition: transform 0.25s ease;
  }

  .sidebar.is-open {
    transform: none;
  }

  .sidebar-mask {
    display: block;
    position: fixed;
    inset: var(--mh-header-height, 76px) 0 0;
    z-index: 80;
    background: #0b1c3259;
  }

  .sidebar-nav {
    max-height: none;
  }
}

@media (max-width: 820px) {
  .example-page {
    /* 窄屏工具条换成搜索框 + 操作按钮两行 */
    --toolbar-height: 110px;
  }

  .page-head-inner {
    gap: 10px;
  }

  .search-box {
    width: 100%;
    order: 1;
  }

  .result-hint {
    order: 2;
  }

  .head-actions {
    order: 2;
  }

  /* 「开发中」筛选已移出 head-actions，默认 order:0 会被顶到搜索框之前，这里与结果统计/操作区同排 */
  .dev-switch {
    order: 2;
  }

  .sub-groups {
    display: block;
    padding-left: 0;
  }

  .sub-group {
    width: auto;
    min-width: 0;
    max-width: none;
  }

  .cards {
    gap: 16px;
  }
}

@media (max-width: 560px) {
  .example-page {
    /* 开发中开关加入后窄屏工具条可能折行，锚点偏移同步放宽 */
    --toolbar-height: 150px;
  }

  /* 开发中筛选与搜索同处首行：搜索框让出开关宽度，工具条不再多占一行 */
  .search-box {
    width: auto;
    flex: 1 1 0;
    min-width: 0;
  }

  .dev-switch {
    order: 1;
  }

  .page-body {
    padding-bottom: 48px;
  }

  .cards,
  .list-skeleton {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 14px;
  }

  .card-name {
    font-size: 13px;
  }

  .sub-title {
    font-size: 16px;
  }

  .category-title {
    gap: 10px;
  }

  .title-box .title {
    font-size: 15px;
  }

  .head-actions {
    width: 100%;
    margin-left: 0;
    flex-wrap: wrap;
    row-gap: 8px;
  }

  .mobile-filter-btn {
    max-width: 48%;
  }
}

/* ---------- 浮层（不依赖 ant-design-vue，入口页无需安装整套组件） ---------- */
.help-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}

/* 子分类说明浮层 */
.detail-tip {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  z-index: 20;
  width: max-content;
  max-width: min(420px, calc(100vw - 48px));
  padding: 10px 12px;
  border-radius: 6px;
  background: #132842;
  color: #e8f0fc;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.7;
  text-align: left;
  box-shadow: 0 10px 24px #0b1c3255;
  /* 隐藏时不参与布局：绝对定位的 max-content 宽 tooltip 会撑宽移动端视口 */
  display: none;
  pointer-events: none;
}

/* 鼠标移入（或键盘聚焦）时显示说明；触屏由 .is-open 兜底 */
.help-wrap:hover .detail-tip,
.help-wrap:focus-within .detail-tip,
.help-wrap.is-open .detail-tip {
  display: block;
}
</style>
