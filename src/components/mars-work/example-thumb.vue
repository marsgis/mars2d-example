<template>
  <div class="example-thumb" :class="{ 'is-compact': compact }">
    <img v-if="showImage" :src="src" alt="" loading="lazy" decoding="async" @error="onError" />
    <div v-else class="thumb-cover" aria-hidden="true">
      <svg v-if="!compact" class="thumb-art" viewBox="0 0 320 200" fill="none">
        <path d="M18 168 96 90l38 38 50-62 118 118" stroke="currentColor" stroke-width="1.5" />
        <path d="M58 182 142 98l34 34 42-52 74 74" stroke="currentColor" stroke-width="1" />
        <circle cx="96" cy="90" r="3" fill="currentColor" />
        <circle cx="184" cy="66" r="3" fill="currentColor" />
        <circle cx="142" cy="98" r="2.5" fill="currentColor" />
        <path d="M212 42h76v52h-76z" stroke="currentColor" stroke-width="1" stroke-dasharray="4 5" />
      </svg>
      <span class="thumb-title">{{ name }}</span>
      <span v-if="main" class="thumb-main" :title="main">{{ main }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue"

const props = withDefaults(
  defineProps<{
    src?: string
    name: string
    main?: string
    compact?: boolean
  }>(),
  {
    src: "",
    main: "",
    compact: false,
  }
)

const failed = ref(false)
const showImage = computed(() => Boolean(props.src) && !failed.value)

watch(
  () => props.src,
  () => {
    failed.value = false
  }
)

function onError() {
  failed.value = true
}
</script>

<style scoped>
.example-thumb {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #e8eef6;
}

.example-thumb img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s;
}

.example-thumb:hover img {
  transform: scale(1.03);
}

.thumb-cover {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  padding: 16px;
  overflow: hidden;
  color: #0b2a4a;
  text-align: center;
  background: linear-gradient(135deg, #e4f1ff 0%, #c9e2ff 48%, #9cc8f7 100%);
}

.thumb-art {
  position: absolute;
  right: -12px;
  bottom: -18px;
  width: 72%;
  max-width: 320px;
  color: #2f6fb3;
  opacity: 0.26;
}

.thumb-title {
  position: relative;
  display: -webkit-box;
  max-width: 100%;
  overflow: hidden;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.35;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

/* 无缩略图时展示示例 main（示例路径），便于无图状态下辨识示例 */
.thumb-main {
  position: relative;
  max-width: 100%;
  margin-top: 6px;
  overflow: hidden;
  font-family: ui-monospace, SFMono-Regular, Consolas, "Liberation Mono", monospace;
  font-size: 11px;
  line-height: 1.4;
  color: #28527d;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.example-thumb.is-compact .thumb-cover {
  padding: 7px 8px;
}

.example-thumb.is-compact .thumb-title {
  font-size: 12px;
  line-height: 1.35;
  -webkit-line-clamp: 2;
}

.example-thumb.is-compact .thumb-main {
  margin-top: 3px;
  font-size: 10px;
}
</style>
