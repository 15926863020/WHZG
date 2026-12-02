<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { Empty } from 'antdv-next';

const route = useRoute();
const title = computed(() => (route.meta?.title as string) || '页面建设中');
</script>

<template>
  <div class="portal-scope coming-soon">
    <Empty :description="`${title}：后续批次交付`" />
  </div>
</template>

<style scoped>
.coming-soon {
  padding: 80px 0;
  background: var(--portal-bg);
  min-height: 100%;
}
</style>
