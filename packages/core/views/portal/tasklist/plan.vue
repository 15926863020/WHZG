<script setup lang="ts">
/**
 * 计划填报：局办创建督办清单（主任务）并拆解子任务。
 *
 * - 列表只负责查询与跳转；新增 / 编辑 / 查看走子级页面（plan-editor.vue）
 * - 主任务编号、子任务编号在子级页面里自动生成
 * - 删除用弹窗二次确认
 */
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Button, Empty, message, Modal, Pagination } from 'antdv-next';
import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
import { fetchTaskLists, removeTaskList } from '@jeesite/core/portal/api/tasklist';
import { LIST_STATUS_TONE } from './components/taskShared';
import type { TaskListSummary } from '@jeesite/core/portal/types/tasklist';

const lists = ref<TaskListSummary[]>([]);
const loading = ref(true);
const router = useRouter();

const keywordNo = ref('');
const keywordName = ref('');
const page = ref(1);
const size = ref(10);

const removeOpen = ref(false);
const removeTarget = ref<TaskListSummary | null>(null);

const filtered = computed(() => {
  const no = keywordNo.value.trim().toLowerCase();
  const name = keywordName.value.trim().toLowerCase();
  return lists.value.filter((item) => {
    if (no && !item.listNo.toLowerCase().includes(no)) return false;
    if (name && !item.name.toLowerCase().includes(name)) return false;
    return true;
  });
});

const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / size.value)));
const paged = computed(() => {
  const start = (page.value - 1) * size.value;
  return filtered.value.slice(start, start + size.value);
});

async function load() {
  loading.value = true;
  try {
    lists.value = await fetchTaskLists();
  } catch (err) {
    message.error(err instanceof Error ? err.message : '任务清单加载失败');
  } finally {
    loading.value = false;
  }
}

/* ---------- 新增 / 编辑 / 查看：跳子级页面 ---------- */

function openCreate() {
  router.push('/task/plan/create');
}

function openDetail(row: TaskListSummary, mode: 'edit' | 'view') {
  router.push(`/task/plan/${row.id}/${mode}`);
}

/* ---------- 删除 ---------- */

function askRemove(row: TaskListSummary) {
  removeTarget.value = row;
  removeOpen.value = true;
}

async function doRemove() {
  if (!removeTarget.value) return;
  try {
    await removeTaskList(removeTarget.value.id);
    message.success('任务清单已删除');
    removeOpen.value = false;
    removeTarget.value = null;
    await load();
  } catch (err) {
    message.error(err instanceof Error ? err.message : '删除失败');
  }
}

function search() {
  page.value = 1;
}

function resetSearch() {
  keywordNo.value = '';
  keywordName.value = '';
  page.value = 1;
}

function changePage(next: number) {
  page.value = next;
}

function changeSize(_current: number, nextSize: number) {
  size.value = nextSize;
  page.value = 1;
}

function showTotal(value: number) {
  return `共 ${value} 条 · 第 ${page.value}/${pageCount.value} 页`;
}

onMounted(() => {
  load();
});
</script>

<template>
  <div class="page portal-scope">
    <div class="page-head">
      <nav class="page-crumb-nav" aria-label="当前位置">
        <button type="button" class="page-crumb-link" @click="router.push('/task/list')">任务清单</button>
        <PortalIcon name="chevron-right" :size="12" class="page-crumb-arrow" />
        <span class="page-crumb-current">计划填报</span>
      </nav>
    </div>

    <div class="card filter-card">
      <div class="filter-item">
        <span class="field-label">任务编号</span>
        <input v-model="keywordNo" class="input" placeholder="如 120526JBGS" @keyup.enter="search" />
      </div>
      <div class="filter-item filter-item--wide">
        <span class="field-label">任务名称</span>
        <input v-model="keywordName" class="input" placeholder="输入任务名称关键词" @keyup.enter="search" />
      </div>
      <div class="filter-actions">
        <Button class="ghost-btn" @click="resetSearch">
          <PortalIcon name="refresh" :size="14" /> 重置
        </Button>
        <Button type="primary" class="primary-btn" @click="search">
          <PortalIcon name="search" :size="14" /> 查询
        </Button>
      </div>
    </div>

    <div class="card table-card">
      <div class="card-head">
        <h3 class="card-title">任务清单</h3>
        <Button type="primary" class="primary-btn" @click="openCreate">
          <PortalIcon name="plus" :size="14" /> 新增任务清单
        </Button>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>任务编号</th>
              <th>任务名称</th>
              <th>发起处室</th>
              <th>提交时间</th>
              <th>督办状态</th>
              <th class="col-center">子任务</th>
              <th class="col-center">已完成</th>
              <th class="col-center">逾期</th>
              <th class="col-center">督办次数</th>
              <th class="col-right">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in paged" :key="row.id">
              <td class="num cell-main">
                <button type="button" class="link-no" :title="`查看「${row.name}」详情`" @click="openDetail(row, 'view')">
                  {{ row.listNo }}
                </button>
              </td>
              <td class="can-wrap col-name">{{ row.name }}</td>
              <td>{{ row.fromDept }}</td>
              <td class="num">{{ row.submitTime ?? '—' }}</td>
              <td>
                <span class="tag" :class="LIST_STATUS_TONE[row.superviseStatus]">{{ row.superviseStatus }}</span>
              </td>
              <td class="col-center num">{{ row.taskCount }}</td>
              <td class="col-center num">{{ row.doneCount }}</td>
              <td class="col-center num">
                <span :class="{ 'overdue-num': row.overdueCount > 0 }">{{ row.overdueCount }}</span>
              </td>
              <td class="col-center num">{{ row.superviseCount }}</td>
              <td class="col-right">
                <div class="cell-actions">
                  <button type="button" class="link-btn" @click="openDetail(row, 'view')">查看</button>
                  <button type="button" class="link-btn" @click="openDetail(row, 'edit')">编辑</button>
                  <button type="button" class="link-btn is-danger" @click="askRemove(row)">删除</button>
                </div>
              </td>
            </tr>
            <tr v-if="!paged.length" class="table-empty">
              <td colspan="10">
                <Empty v-if="!loading" :styles="{ image: { display: 'none' } }">
                  <template #description>
                    <p class="empty-text">{{ lists.length ? '没有匹配的任务清单' : '还没有任务清单' }}</p>
                    <p class="muted">点右上「新增任务清单」发起一条督办任务</p>
                  </template>
                </Empty>
                <p v-else class="table-loading">任务清单加载中…</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="filtered.length > 0" class="pager">
        <Pagination
          :current="page"
          :page-size="size"
          :total="filtered.length"
          :page-size-options="[10, 20, 50]"
          show-size-changer
          :show-total="showTotal"
          @change="changePage"
          @show-size-change="changeSize"
        />
      </div>
    </div>

    <!-- 删除二次确认 -->
    <Modal :open="removeOpen" :width="420" wrap-class-name="task-modal-wrap" @cancel="removeOpen = false">
      <template #title>
        <div class="modal-scope portal-scope mo-head"><h3>删除任务清单</h3></div>
      </template>
      <div class="modal-scope portal-scope mo-body">
        <p class="confirm-text">
          确认删除「<b>{{ removeTarget?.name }}</b>」？该清单下
          <b>{{ removeTarget?.taskCount ?? 0 }}</b> 条子任务将一并移除，删除后不可恢复。
        </p>
      </div>
      <template #footer>
        <div class="modal-scope portal-scope mo-foot">
          <Button @click="removeOpen = false">取消</Button>
          <Button type="primary" danger @click="doRemove">确认删除</Button>
        </div>
      </template>
    </Modal>
  </div>
</template>

<style scoped>
.primary-btn,
.ghost-btn {
  height: 32px;
  padding: 0 12px;
  gap: 6px;
  border-radius: 8px;
  font-size: 13px;
}
/* 卡片头里说明文字去掉后，操作按钮自己靠右 */
.card-head .primary-btn {
  margin-left: auto;
}
.ghost-btn {
  color: var(--ink-2);
}
.ghost-btn:hover:not(:disabled) {
  color: var(--brand-700);
  border-color: var(--brand-200);
  background: var(--brand-50);
}
.filter-card,
.table-card {
  margin-top: 12px;
}
.filter-card {
  border-radius: 12px;
  border: 1px solid var(--line-soft);
  box-shadow: var(--sh-1);
}
.col-name {
  max-width: 320px;
  white-space: normal;
  font-weight: 500;
  color: var(--ink-1);
}
.overdue-num {
  color: var(--danger);
  font-weight: 600;
}
.link-btn.is-danger {
  color: var(--danger);
}

/* 弹窗内容被 teleport 到 body，用 .portal-scope 包一层把设计令牌带进去；
   这一层只作为令牌作用域，不承担视觉，所以底色透明、无内边距 */
.modal-scope {
  background: transparent;
  padding: 0;
}
/* 删除确认弹窗的表头 / 表体 / 底部按钮排 */
.mo-head {
  display: flex;
  align-items: center;
  gap: 10px;
}
.mo-head h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--ink-1);
}
.mo-body {
  padding: 4px 2px 6px;
}
.mo-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
.confirm-text {
  font-size: 14px;
  line-height: 1.8;
  color: var(--ink-2);
}
.confirm-text b {
  color: var(--ink-1);
}
.pager :deep(.ant-pagination) {
  width: 100%;
}
.pager :deep(.ant-pagination-total-text) {
  margin-right: auto;
  font-size: var(--fs-sm);
  color: var(--ink-3);
}
</style>
