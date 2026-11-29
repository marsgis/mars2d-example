<template>
  <PannelComponent v-if="loaded" @vue:before-mount="onChildMounted" @vue:unmounted="onChildUnmounted" />
</template>
<script lang="ts" setup>
/**
 * 操作面板入口
 * @copyright mars2d.cn
 * @author 木遥 2022-01-01
 */
import { defineAsyncComponent, h, ref, provide, type Component } from "vue"
import { getExampleId } from "@mars/utils/mars-util"

const modules = import.meta.glob<{ default: Component }>("../../example/**/index.vue")

let componentName: string | null = ""

let PannelComponent: any

provide("getCurrentWidget", () => {
  console.log(`注意：${componentName}为非widget组件，通过无法获取到currentWidget`)

  return null
})

const emits = defineEmits(["childMounted", "childUnmounted"])

const loaded = ref(false)
const exampleId = getExampleId()
if (exampleId) {
  // 变体示例的 id 为 main#key（URL 中可能被编码成 main%23key），面板源码目录始终只按 main 定位
  componentName = exampleId.split("#")[0]
  const moduleKey = `../../example/${componentName}/index.vue`
  PannelComponent = defineAsyncComponent({
    loader: modules[moduleKey],
    errorComponent: {
      render() {
        return h("")
      },
    },
  })
  // console.log(PannelComponent)
  loaded.value = true
}
const onChildMounted = (e: any) => {
  emits("childMounted")
}

const onChildUnmounted = () => {
  emits("childUnmounted")
}
</script>

<style scoped lang="less"></style>
