<template>
  <li
    class="card"
    :class="{ active }"
    role="button"
    tabindex="0"
    :title="title || item.name"
    :aria-label="item.name"
    @click="$emit('jump', item)"
    @keydown.enter.prevent="$emit('jump', item)"
    @keydown.space.prevent="$emit('jump', item)"
  >
    <span v-if="item.devOnly" class="dev-flag" title="开发中示例：尚未发布">开发中</span>
    <span v-if="isNew" class="new-flag" :class="{ 'is-dev': item.devOnly }" title="这是最近新加的功能">新</span>
    <div class="pic">
      <span v-if="className" class="card-class-badge" :title="className">{{ className }}</span>
      <example-thumb :src="item.thumbnail" :name="item.name" :main="item.main" />
    </div>
    <p class="card-name">
      {{ item.name }}
      <span v-if="item.plugins" class="plugin" :title="'该功能需要引入 mars2d-' + item.plugins + '.js 插件才能使用。'">[{{ item.plugins }}插件]</span>
    </p>
    <p v-if="sub" class="card-sub" :title="sub">{{ sub }}</p>
    <span class="hide-info" aria-hidden="true">{{ item.main }} {{ item.api }}</span>
  </li>
</template>

<script setup lang="ts">
import { computed } from "vue"
import { normalizeApiClass } from "@mars/utils/example-class"
import ExampleThumb from "./example-thumb.vue"

interface CardItem {
  id?: string
  name: string
  main: string
  api?: string
  tags?: string[]
  thumbnail?: string
  devOnly?: boolean
  plugins?: string
}

const props = withDefaults(
  defineProps<{
    item: CardItem
    title?: string
    isNew?: boolean
    active?: boolean
  }>(),
  {
    title: "",
    isNew: false,
    active: false,
  }
)

defineEmits<{ jump: [item: CardItem] }>()

const className = computed(() => normalizeApiClass(props.item.api))

const sub = computed(() => (props.item.tags || []).slice(0, 2).join(" · "))
</script>

<style scoped>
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
  position: relative;
  width: 100%;
  aspect-ratio: 275 / 200;
  border-radius: 4px;
  background: #e8eef6;
  overflow: hidden;
}

.card-class-badge {
  position: absolute;
  z-index: 2;
  top: 8px;
  left: 8px;
  max-width: calc(100% - 74px);
  padding: 0 7px;
  overflow: hidden;
  border-radius: 9px;
  background: rgba(8, 26, 46, 0.72);
  color: #fff;
  font-size: 11px;
  line-height: 18px;
  text-overflow: ellipsis;
  white-space: nowrap;
  pointer-events: none;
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

.card-name .plugin {
  font-size: 12px;
  color: rgba(0, 147, 255, 0.75);
}

.card-sub {
  min-height: 18px;
  padding: 1px 2px 2px;
  overflow: hidden;
  font-size: 12px;
  line-height: 16px;
  color: #5b7696;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.new-flag {
  position: absolute;
  z-index: 2;
  top: 12px;
  left: auto;
  right: 12px;
  height: 20px;
  padding: 0 7px;
  border-radius: 10px;
  background: #f5222d;
  color: #fff;
  font-size: 12px;
  line-height: 20px;
}

.dev-flag {
  position: absolute;
  z-index: 2;
  top: 12px;
  left: auto;
  right: 12px;
  height: 20px;
  padding: 0 7px;
  border-radius: 10px;
  background: #7c4dff;
  color: #fff;
  font-size: 12px;
  line-height: 20px;
  box-shadow: 0 2px 6px #4c2bbf4d;
}

.dev-flag + .new-flag {
  top: 38px;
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
</style>
