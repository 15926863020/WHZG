<script setup lang="ts">
/**
 * 门户品牌标识（与源门户 components/AppLogo.vue 一致：盾形徽标 + 平台名 + 单位名；改名 Portal 前缀避免与基座 Application/AppLogo 混淆）
 * 迁移后仅换技术栈，视觉参数（尺寸档位、渐变、字重）保持不变。
 */
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    size?: 'sm' | 'md' | 'lg';
    showText?: boolean;
    showTitle?: boolean;
    sub?: string;
  }>(),
  { size: 'md', showText: true, showTitle: true, sub: '' },
);

const MARK_SIZE: Record<string, number> = { sm: 26, md: 32, lg: 40 };
const px = computed(() => MARK_SIZE[props.size] ?? 32);
</script>

<template>
  <div class="logo" :class="`logo-${size}`">
    <svg class="logo-mark" :width="px" :height="px" viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id="whzg-logo-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#70a9ff" />
          <stop offset="1" stop-color="#0a4fb8" />
        </linearGradient>
        <linearGradient id="whzg-logo-b" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stop-color="#ffffff" stop-opacity="0.55" />
          <stop offset="1" stop-color="#ffffff" />
        </linearGradient>
      </defs>
      <path
        d="M20 2.6 34.4 9.2v13.1c0 7.4-5.9 12.6-14.4 15.1-8.5-2.5-14.4-7.7-14.4-15.1V9.2Z"
        fill="url(#whzg-logo-a)"
      />
      <path
        d="M20 6.4 31 11.6v10.6c0 5.6-4.3 9.4-11 11.5-6.7-2.1-11-5.9-11-11.5V11.6Z"
        fill="none"
        stroke="#fff"
        stroke-opacity="0.35"
        stroke-width="1"
      />
      <path
        d="M12.6 19.4 20 13.2l7.4 6.2"
        fill="none"
        stroke="url(#whzg-logo-b)"
        stroke-width="2.2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <rect x="14.6" y="20.4" width="3.4" height="8.2" rx="1.2" fill="url(#whzg-logo-b)" />
      <rect x="19.6" y="17.6" width="3.4" height="11" rx="1.2" fill="url(#whzg-logo-b)" opacity="0.92" />
      <rect x="24.6" y="22.2" width="3.4" height="6.4" rx="1.2" fill="url(#whzg-logo-b)" opacity="0.8" />
    </svg>
    <div v-if="showText" class="logo-text">
      <strong v-if="showTitle">数字住更综合管理平台</strong>
      <span v-if="sub">{{ sub }}</span>
    </div>
  </div>
</template>

<style scoped>
.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.logo-mark {
  flex: none;
}
.logo-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.logo-text strong {
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.6px;
  color: var(--ink-3);
  white-space: nowrap;
}
.logo-text span {
  margin-top: 2px;
  font-size: 18px;
  font-weight: 700;
  color: var(--brand-900);
  white-space: nowrap;
}
.logo-lg .logo-text strong {
  font-size: 24px;
  letter-spacing: 1.4px;
}
.logo-lg .logo-text span {
  font-size: 14px;
}
.logo-sm .logo-text strong {
  font-size: 15px;
}
</style>
