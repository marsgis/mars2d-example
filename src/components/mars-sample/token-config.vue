<template>
  <section class="mars-example-block">
    <div class="mars-example-block__head">
      <h3 class="mars-example-block__title">
        Token 配置
        <small>{{ summary }}</small>
      </h3>
      <button type="button" class="token-config__toggle" @click="expanded = !expanded">
        {{ expanded ? "收起" : "展开" }}
      </button>
    </div>

    <template v-if="expanded">
      <label v-for="field in fields" :key="field.key" class="mars-example-field">
        <span>{{ field.label }}</span>
        <mars-input v-model:value="form[field.key]" :placeholder="field.placeholder" />
      </label>
      <p class="mars-example-text">
        仅保存在当前浏览器。
        <a href="http://mars2d.cn/docs/issue/token/" target="_blank" rel="noopener noreferrer">申请说明</a>
      </p>
      <div class="mars-example-row">
        <mars-button :disabled="busy" @click="save">保存并刷新</mars-button>
        <mars-button :disabled="busy" @click="clear">清空</mars-button>
      </div>
      <p v-if="status" class="mars-example-text" role="status">{{ status }}</p>
    </template>
  </section>
</template>

<script setup lang="ts">
/**
 * 示例页内 Token 配置区块。
 *
 * 只负责录入与持久化：保存到 localStorage 后刷新页面，由各示例 map.js 顶部读取并应用。
 * 未配置时默认展开；全部配置后折叠为摘要，避免长期占用面板空间。
 *
 * @copyright mars2d.cn
 */
import { computed, reactive, ref } from "vue"
import {
  TOKEN_FIELDS,
  createEmptyTokenForm,
  fromTokenForm,
  hasTokenConfigForKeys,
  mergeTokenConfig,
  readTokenConfig,
  saveTokenConfig,
  toTokenForm,
} from "@mars/utils/token-store"
import type { TokenConfig, TokenForm, TokenKey } from "@mars/utils/token-store"

const props = withDefaults(defineProps<{ keys?: TokenKey[] }>(), {
  keys: () => [],
})

const fields = computed(() => TOKEN_FIELDS.filter((field) => props.keys.includes(field.key)))
const form = reactive<TokenForm>(createEmptyTokenForm())
const storedConfig = ref<TokenConfig>(readTokenConfig())
const status = ref("")
const busy = ref(false)

const savedKeys = computed(() => props.keys.filter((key) => hasTokenConfigForKeys(storedConfig.value, [key])))
const summary = computed(() => `已配置 ${savedKeys.value.length}/${props.keys.length}`)
const expanded = ref(savedKeys.value.length < props.keys.length)

applyForm()

function applyForm(): void {
  Object.assign(form, toTokenForm(storedConfig.value))
}

function save(): void {
  const visibleConfig = fromTokenForm(form)
  if (!hasTokenConfigForKeys(visibleConfig, props.keys)) {
    status.value = "请至少填写一个当前示例需要的 Token"
    return
  }
  try {
    const merged = mergeTokenConfig(readTokenConfig(), visibleConfig, props.keys)
    saveTokenConfig(merged)
    storedConfig.value = merged
    busy.value = true
    status.value = "已保存，正在刷新…"
    window.setTimeout(() => window.location.reload(), 300)
  } catch (error) {
    status.value = error instanceof Error ? error.message : "保存失败，请检查浏览器本地存储"
  }
}

function clear(): void {
  if (!window.confirm("确定清空当前示例已保存的 Token？清空后相关服务将无法加载，需要重新填写。")) {
    return
  }
  try {
    const merged = mergeTokenConfig(readTokenConfig(), {}, props.keys)
    saveTokenConfig(merged)
    storedConfig.value = merged
    applyForm()
    busy.value = true
    status.value = "已清空，正在刷新…"
    window.setTimeout(() => window.location.reload(), 300)
  } catch (error) {
    status.value = error instanceof Error ? error.message : "清空失败，请检查浏览器本地存储"
  }
}
</script>

<style scoped>
.token-config__toggle {
  flex: none;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--mars-primary-color, #2f7cff);
  font-size: 13px;
  cursor: pointer;
}

.token-config__toggle:hover {
  text-decoration: underline;
}

.token-config__toggle:focus-visible {
  outline: 2px solid var(--mars-primary-color, #2f7cff);
  outline-offset: 2px;
}
</style>
