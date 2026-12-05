<script setup lang="ts">
/**
 * 计划填报的子级页面：新增 / 详情 / 编辑共用一条页面壳。
 *
 * - /task/plan/create       新增任务清单
 * - /task/plan/:id/edit     编辑任务清单
 * - /task/plan/:id/view     任务清单详情（只读）
 *
 * 面包屑按层级回退：任务清单 › 计划填报 › 当前页，不使用返回按钮。
 */
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
import TaskPlanEditor from './components/TaskPlanEditor.vue';

defineOptions({ name: 'TaskPlanEditorPage' });

const route = useRoute();
const router = useRouter();

const mode = computed<'create' | 'edit' | 'view'>(() => {
  if (route.path.endsWith('/create')) return 'create';
  if (route.path.endsWith('/view')) return 'view';
  return 'edit';
});
const listId = computed(() => (mode.value === 'create' ? undefined : String(route.params.id ?? '')));
const currentLabel = computed(() => {
  if (mode.value === 'create') return '新增任务清单';
  if (mode.value === 'view') return '任务清单详情';
  return '编辑任务清单';
});
const editorKey = computed(() => `${mode.value}-${listId.value ?? 'new'}`);

function backToList() {
  router.push('/task/plan');
}
</script>

<template>
  <div class="page portal-scope">
    <div class="page-head">
      <nav class="page-crumb-nav" aria-label="当前位置">
        <button type="button" class="page-crumb-link" @click="router.push('/task/list')">任务清单</button>
        <PortalIcon name="chevron-right" :size="12" class="page-crumb-arrow" />
        <button type="button" class="page-crumb-link" @click="router.push('/task/plan')">计划填报</button>
        <PortalIcon name="chevron-right" :size="12" class="page-crumb-arrow" />
        <span class="page-crumb-current">{{ currentLabel }}</span>
      </nav>
    </div>

    <div class="card detail-card">
      <TaskPlanEditor :key="editorKey" :mode="mode" :list-id="listId" @saved="backToList" @cancel="backToList" />
    </div>
  </div>
</template>

<style scoped>
.detail-card {
  margin-top: 12px;
  padding: 18px 20px 20px;
}
</style>
