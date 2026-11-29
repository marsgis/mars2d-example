<template>
  <a-select
    class="mars-color-ramp"
    :value="selectValue"
    :options="selectOptions"
    :disabled="disabled"
    :placeholder="placeholder"
    popupClassName="mars-color-ramp-dropdown"
    @change="onChange"
  >
    <template #option="option">
      <div class="mars-color-ramp-option">
        <span v-if="isPresetValue(option.value)" class="mars-color-ramp-bar" :style="{ background: getGradient(option.value) }"></span>
        <span class="mars-color-ramp-name">{{ option.label }}</span>
      </div>
    </template>
    <template #optionLabel="option">
      <span class="mars-color-ramp-selected">
        <span v-if="isPresetValue(option.value)" class="mars-color-ramp-bar" :style="{ background: getGradient(option.value) }"></span>
        <span class="mars-color-ramp-name">{{ option.label }}</span>
      </span>
    </template>
  </a-select>
</template>

<script lang="ts">
import { computed, defineComponent } from "vue"
import { COLOR_RAMP_PRESETS, DEFAULT_COLOR_RAMP_ID, getColorRampGradient, getColorRampPreset } from "./presets"

/** 「纯色」选项在 antd Select 内部使用的字符串值：布尔 false 作为 Select 值在部分版本下会显示为空 */
const SOLID_VALUE = "__mars_color_ramp_solid__"

/** 预设或自定义选项：preset 用 id 标识；纯色项用 value:false 标识 */
interface RampOption {
  id?: string
  value?: string | false
  label?: string
}

/**
 * 色带下拉框
 *
 * 下拉项展示色带渐变条与名称；v-model:value 使用预设 id（如 "jet"），
 * 纯色选项对外回传布尔 false，由业务侧决定是否使用纯色。
 *
 * @example
 * <mars-color-ramp v-model:value="formState.colorRamp" />
 * <mars-color-ramp v-model:value="formState.colorRamp" :options="customPresets" />
 */
export default defineComponent({
  name: "mars-color-ramp",
  inheritAttrs: false,
  props: {
    /** 当前选中的预设 id；false 表示纯色 */
    value: {
      type: [String, Boolean],
      default: DEFAULT_COLOR_RAMP_ID,
    },
    /** 自定义预设列表；为空时使用内置 7 条预设。纯色项用 { value: false, label } 表示 */
    options: {
      type: Array as () => RampOption[],
      default: () => [],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    placeholder: {
      type: String,
      default: "请选择色带",
    },
  },
  emits: ["update:value", "change"],
  setup(props, context) {
    const selectValue = computed(() => (props.value === false ? SOLID_VALUE : props.value))

    const selectOptions = computed(() => {
      const source: RampOption[] = props.options.length ? props.options : [...COLOR_RAMP_PRESETS]
      return source.map((item) => {
        if (item.value === false) {
          return { value: SOLID_VALUE, label: item.label || "纯色" }
        }
        const id = typeof item.id === "string" ? item.id : item.value
        const preset = getColorRampPreset(id)
        return { value: id, label: item.label || preset?.label || String(id) }
      })
    })

    const isPresetValue = (value: unknown) => typeof value === "string" && Boolean(getColorRampPreset(value))

    const getGradient = (value: unknown) => getColorRampGradient(getColorRampPreset(typeof value === "string" ? value : undefined))

    /** 对外统一语义：纯色项回传 false，其余回传预设 id */
    const onChange = (value: any) => {
      const nextValue = value === SOLID_VALUE ? false : value
      context.emit("update:value", nextValue)
      context.emit("change", nextValue)
    }

    return { selectValue, selectOptions, isPresetValue, getGradient, onChange }
  },
})
</script>

<style lang="less" scoped>
.mars-color-ramp {
  width: 100%;
  height: 32px;
  background-color: var(--mars-control-bg);
  border-radius: 2px;
  box-shadow: none;

  :deep(.ant-select-selector) {
    height: 100% !important;
    padding: 0 8px !important;
    border-color: var(--mars-control-border);
    border-radius: 2px;
    background: none;
    color: var(--mars-text-color);

    &:hover,
    &:focus {
      border-color: var(--mars-hover-color);
    }

    .ant-select-selection-item,
    .ant-select-selection-placeholder {
      display: flex !important;
      align-items: center;
      color: var(--mars-control-text) !important;
      line-height: 30px !important;
    }
  }

  :deep(.ant-select-arrow) {
    color: var(--mars-control-placeholder);
  }
}

.mars-color-ramp-selected,
.mars-color-ramp-option {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  overflow: hidden;
}

.mars-color-ramp-bar {
  display: inline-block;
  flex: none;
  height: 10px;
  border-radius: 2px;
  background-color: transparent;
}

.mars-color-ramp-selected .mars-color-ramp-bar {
  width: 56px;
}

.mars-color-ramp-option .mars-color-ramp-bar {
  width: 120px;
}

.mars-color-ramp-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>

<style lang="less">
/* 色带下拉挂在 body 上，用组件自己的 popupClassName 控制暗色 */
.mars-color-ramp-dropdown {
  background: #101826 !important;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 6px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.38);
}

.mars-color-ramp-dropdown .ant-select-item {
  color: var(--mars-control-text, #e6eefb);
}

.mars-color-ramp-dropdown .ant-select-item-option-active:not(.ant-select-item-option-disabled) {
  background: rgba(255, 255, 255, 0.08) !important;
}

.mars-color-ramp-dropdown .ant-select-item-option-selected:not(.ant-select-item-option-disabled) {
  background: rgba(47, 124, 255, 0.2) !important;
}

.mars-color-ramp-dropdown .ant-select-item-option-selected .mars-color-ramp-name {
  color: var(--mars-primary-color, #2f7cff);
}
</style>
