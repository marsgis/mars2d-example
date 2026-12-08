<template>
  <mars-dialog :visible="true" right="10" top="70" width="330" title="Token 配置">
    <token-config :keys="['tianditu']" />
  </mars-dialog>
</template>

<script setup lang="ts">
import { onMounted } from "vue"
import { useWidget } from "@mars/widgets/common/store/widget"
import TokenConfig from "@mars/components/mars-sample/token-config.vue"

const { activate } = useWidget()

onMounted(() => {
  activate("query-poi")
})
</script>
