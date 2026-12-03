<script setup lang="ts">
import { RouterLink } from 'vue-router';

defineProps<{ active: 'case' | 'asst' }>();
</script>

<template>
  <div class="ai-main portal-scope">
    <div class="ai-root">
      <div class="ai-tabs">
        <RouterLink to="/ai/scenes" class="ai-tab" :class="{ on: active === 'case' }">AI场景案例</RouterLink>
        <RouterLink to="/ai/assistant" class="ai-tab" :class="{ on: active === 'asst' }">AI助手</RouterLink>
      </div>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.ai-main {
  min-height: calc(100vh - var(--h-header));
  padding: 18px 30px 40px;
  background: radial-gradient(1200px 300px at 50% -120px, #fffffff2, #fff0 72%),
    linear-gradient(180deg, #f3f9ff, #eaf4ff 58%, #e6f1ff);
}
.ai-root {
  max-width: 1300px;
  margin: 0 auto;
}
.ai-tabs {
  display: flex;
  gap: 8px;
  margin: 0 0 16px;
}
.ai-tab {
  display: inline-flex;
  align-items: center;
  height: 34px;
  padding: 0 20px;
  border-radius: 6px;
  border: 1px solid #dbe7f6;
  background: #fff;
  color: #3f4f63;
  font-size: 14px;
  cursor: pointer;
  transition: 0.15s;
}
.ai-tab.on {
  background: linear-gradient(180deg, #3f83e0, #2a68cc);
  color: #fff;
  border-color: transparent;
  box-shadow: 0 6px 14px #2a68cc38;
}
</style>
