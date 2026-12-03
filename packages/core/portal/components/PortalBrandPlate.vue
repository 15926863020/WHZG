<script setup lang="ts">
/**
 * 门户品牌板：顶部居中，两侧飞翼装饰（与源门户 components/AppBrandPlate.vue 一致）
 */
import { RouterLink } from 'vue-router';

withDefaults(defineProps<{ compact?: boolean; to?: string }>(), { compact: false, to: '/workbench' });
</script>

<template>
  <div class="brand" :class="{ 'is-compact': compact }">
    <svg class="wing wing-l" width="52" height="56" viewBox="0 0 52 56" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="whzg-wing-l" x1="52" y1="46" x2="2" y2="2" gradientUnits="userSpaceOnUse">
          <stop stop-color="#7ba6e6" />
          <stop offset=".68" stop-color="#a8c6f2" stop-opacity=".42" />
          <stop offset="1" stop-color="#c2d8f9" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path d="M51 47C31 46 15 36 2 6" stroke="url(#whzg-wing-l)" stroke-width="1.9" stroke-linecap="round" />
      <path
        d="M51 34.5c-13-1.5-25-9-34-24"
        stroke="url(#whzg-wing-l)"
        stroke-width="1"
        stroke-linecap="round"
        opacity=".5"
      />
    </svg>

    <RouterLink :to="to" class="plate" aria-label="数字住更综合管理平台">
      <svg class="plate-mark" width="31" height="31" viewBox="0 0 40 40" aria-hidden="true">
        <defs>
          <linearGradient id="whzg-plate-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#70a9ff" />
            <stop offset="1" stop-color="#0a4fb8" />
          </linearGradient>
          <linearGradient id="whzg-plate-b" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stop-color="#fff" stop-opacity=".55" />
            <stop offset="1" stop-color="#fff" />
          </linearGradient>
        </defs>
        <path d="M20 2.6 34.4 9.2v13.1c0 7.4-5.9 12.6-14.4 15.1-8.5-2.5-14.4-7.7-14.4-15.1V9.2Z" fill="url(#whzg-plate-a)" />
        <path
          d="M20 6.4 31 11.6v10.6c0 5.6-4.3 9.4-11 11.5-6.7-2.1-11-5.9-11-11.5V11.6Z"
          fill="none"
          stroke="#fff"
          stroke-opacity=".35"
        />
        <path
          d="M12.6 19.4 20 13.2l7.4 6.2"
          fill="none"
          stroke="url(#whzg-plate-b)"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <rect x="14.6" y="20.4" width="3.4" height="8.2" rx="1.2" fill="url(#whzg-plate-b)" />
        <rect x="19.6" y="17.6" width="3.4" height="11" rx="1.2" fill="url(#whzg-plate-b)" opacity=".92" />
        <rect x="24.6" y="22.2" width="3.4" height="6.4" rx="1.2" fill="url(#whzg-plate-b)" opacity=".8" />
      </svg>
      <i class="plate-div" />
      <div class="plate-txt">
        <strong>数字住更综合管理平台</strong>
        <span>WUHAN HOUSING &amp; URBAN RENEWAL</span>
      </div>
    </RouterLink>

    <svg class="wing wing-r" width="52" height="56" viewBox="0 0 52 56" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="whzg-wing-r" x1="0" y1="46" x2="50" y2="2" gradientUnits="userSpaceOnUse">
          <stop stop-color="#7ba6e6" />
          <stop offset=".68" stop-color="#a8c6f2" stop-opacity=".42" />
          <stop offset="1" stop-color="#c2d8f9" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path d="M1 47c20-1 36-11 49-41" stroke="url(#whzg-wing-r)" stroke-width="1.9" stroke-linecap="round" />
      <path d="M1 34.5c13-1.5 25-9 34-24" stroke="url(#whzg-wing-r)" stroke-width="1" stroke-linecap="round" opacity=".5" />
    </svg>
  </div>
</template>

<style scoped>
.brand {
  display: flex;
  align-items: center;
  flex: none;
}
.wing {
  flex: none;
  opacity: 0.9;
  transition: opacity 0.2s ease;
}
.brand:hover .wing {
  opacity: 1;
}
.plate {
  position: relative;
  display: flex;
  align-items: center;
  gap: 13px;
  height: 56px;
  padding: 0 22px;
  border-radius: 16px;
  border: 1px solid #d2e2fb;
  background: linear-gradient(180deg, #ffffff 0%, #f8fbff 56%, #eaf2fe 100%);
  box-shadow: 0 20px 36px -24px rgba(28, 86, 201, 0.75), 0 2px 7px -3px rgba(28, 86, 201, 0.12),
    inset 0 1px 0 #fff;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}
.plate::before {
  content: '';
  position: absolute;
  left: 20px;
  right: 20px;
  bottom: -1px;
  height: 2px;
  border-radius: 0 0 3px 3px;
  background: linear-gradient(90deg, transparent, rgba(42, 107, 232, 0.8), transparent);
}
.plate::after {
  content: '';
  position: absolute;
  left: 14%;
  right: 14%;
  top: -1px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.95), transparent);
}
.plate:hover {
  box-shadow: 0 24px 40px -24px rgba(28, 86, 201, 0.9), 0 3px 9px -3px rgba(28, 86, 201, 0.18),
    inset 0 1px 0 #fff;
}
.plate-mark {
  flex: none;
}
.plate-div {
  width: 1px;
  height: 25px;
  flex: none;
  background: linear-gradient(180deg, transparent, #d7e6fb 22%, #d7e6fb 78%, transparent);
}
.plate-txt strong {
  display: block;
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 2.4px;
  line-height: 1.25;
  white-space: nowrap;
  background: linear-gradient(180deg, #12376b, #2a6be8);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.plate-txt span {
  display: block;
  margin-top: 3px;
  font-size: 8.5px;
  letter-spacing: 1.5px;
  color: var(--ink-4);
  white-space: nowrap;
}

.is-compact .plate {
  height: 48px;
  padding: 0 16px;
  gap: 10px;
  border-radius: 14px;
}
.is-compact .plate-txt strong {
  font-size: 16px;
  letter-spacing: 1.6px;
}
.is-compact .wing {
  display: none;
}

@media (max-width: 1360px) {
  .plate-txt span {
    display: none;
  }
  .plate {
    padding: 0 18px;
  }
}
@media (max-width: 1120px) {
  .wing {
    display: none;
  }
  .plate-txt strong {
    font-size: 16px;
    letter-spacing: 1.4px;
  }
}
</style>
