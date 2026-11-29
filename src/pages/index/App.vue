<template>
  <Head :active-nav="activeNav" @clickNav="clickNav" />
  <main id="main">
    <example-list v-show="!showIframe" @jump="jumpUrl"></example-list>
    <!-- 文档页按需创建：避免初始 src="" 把当前页面再加载到隐藏 iframe 中 -->
    <iframe v-if="showIframe" class="doc-frame" title="Mars2D 文档" :src="iframeSrc"></iframe>
  </main>
</template>

<script lang="ts" setup>
import { ref } from "vue"
import ExampleList from "@mars/components/mars-work/example-list.vue"
import Head from "@/components/mars-work/mars-head.vue"
import { DEFAULT_OPEN_PAGE, getOpenPageOption } from "@mars/utils/open-page"

const iframeSrc = ref("")
const showIframe = ref(false)
// 顶栏高亮项（1 起），默认「功能示例」
const activeNav = ref(1)

// 打开示例：列表下拉传 read/editor/editor-code，未知值回退编辑页
const jumpUrl = (item: any, target = DEFAULT_OPEN_PAGE) => {
  const page = getOpenPageOption(target)
  let url = process.env.BASE_URL + page.file

  // 运行页只传 id（main 或 main#key）与示例自己的 params
  const configId = item.key ? `${item.main}#${item.key}` : item.main
  // 保留 main 的斜杠可读性，只编码 #（变体分隔符）
  url += `?id=${encodeURI(configId).replace(/#/g, "%23")}`
  if (item.params) {
    url += `&${item.params}`
  }
  // 页面固定状态（如编辑页 panel=1 展开代码区）放最后，示例自身 params 位置保持不变
  if (page.query) {
    url += `&${page.query}`
  }

  window.open(url, "_blank")
}

const clickNav = (item: { page?: string; index?: number }) => {
  if (typeof item.index === "number") {
    activeNav.value = item.index + 1
  }
  if (item.page) {
    iframeSrc.value = item.page
    showIframe.value = true
  } else {
    showIframe.value = false
  }
}
</script>

<!--
  此处样式为 index 入口页的全局基础样式（reset + 工具类），
  会被同入口的 mars-head、example-list 等子组件共同依赖，
  因此不能改为 scoped；如需调整请同步检查子组件中对这些工具类的引用。
-->
<style lang="less">
body {
  background-color: #fff;
}
* {
  padding: 0;
  margin: 0;
}
ul,
li {
  list-style: none;
}
.center {
  text-align: center;
}
a {
  color: #666;
  text-decoration: none;
}
img {
  border: 0;
}
input,
textarea,
select {
  color: #797979;
  border: 0;
  outline: none;
  resize: none;
}
input:focus,
textarea:focus,
select:focus {
  outline: 0;
}
textarea {
  resize: none;
}
em,
i,
strike {
  font-style: normal;
}
.hide {
  display: none !important;
}
.block {
  display: block;
}
.fl {
  float: left;
}
.fr {
  float: right;
}
.clearfix:after {
  display: block;
  content: "";
  clear: both;
  height: 0;
}
.text-r {
  text-align: right;
}
.ell {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.flex-between {
  display: flex;
  justify-content: space-between;
}
.no-select-text {
  /*禁止文本被多次点击选中*/
  -moz-user-select: none;
  -khtml-user-select: none;
  user-select: none;
}
.i-icon-right {
  color: #fff;
  opacity: 0.6;
}

/* 文档 iframe：占满顶栏以下的视口高度 */
.doc-frame {
  display: block;
  width: 100%;
  height: calc(100vh - var(--mh-header-height, 76px));
  border: 0;
}
</style>
