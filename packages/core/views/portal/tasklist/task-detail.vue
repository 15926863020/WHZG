<script setup lang="ts">
/**
 * 任务详情（只读）：任务清单 / 进展填报里点任务编号进入。
 * 只展示这一条任务的信息与当期进展，不带出所属清单的其他任务。
 */
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Drawer, Empty, message } from 'antdv-next';
import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
import { fetchTaskDetail, fetchTaskProgress } from '@jeesite/core/portal/api/tasklist';
import { TASK_STATUS_TONE, lightClass } from './components/taskShared';
import type { TaskDetailRow, TaskProgress } from '@jeesite/core/portal/types/tasklist';

defineOptions({ name: 'TaskDetailPage' });

const route = useRoute();
const router = useRouter();

const row = ref<TaskDetailRow | null>(null);
const histories = ref<TaskProgress[]>([]);
const loading = ref(true);
const historyLoading = ref(false);
const historyOpen = ref(false);

const now = new Date();
const THIS_MONTH = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

const taskId = computed(() => String(route.params.id ?? ''));

/** 挂在哪个页签下：/task/progress/:id/view 是进展填报的子页面，其余归任务清单 */
const crumbParent = computed(() =>
  route.path.startsWith('/task/progress')
    ? { label: '进展填报', path: '/task/progress' }
    : { label: '任务清单', path: '/task/list' },
);

/** 当期没说填报时，进度完成显示「未填报」而不是「否」 */
const doneText = computed(() => {
  const value = row.value?.progressDone;
  if (value === null || value === undefined) return '未填报';
  return value ? '是' : '否';
});

/** 与「当期进展」对齐：本月最新一版记录算本期，其余都算历史 */
const currentHistoryId = computed(
  () => histories.value.find((item) => item.isCurrent && item.periodKey.startsWith(THIS_MONTH))?.id ?? '',
);

function isCurrentPeriod(item: TaskProgress) {
  return item.id === currentHistoryId.value;
}

/** 周期展示：2026-12 → 2026 年 12 月；2026-12-W2 → 2026 年 12 月第 2 周 */
function periodText(item: TaskProgress) {
  const [month, week] = item.periodKey.split('-W');
  const [yearText, monthText] = month.split('-');
  return week ? `${yearText} 年 ${Number(monthText)} 月第 ${week} 周` : `${yearText} 年 ${Number(monthText)} 月`;
}

async function load() {
  loading.value = true;
  historyLoading.value = true;
  try {
    const [detail, history] = await Promise.all([
      fetchTaskDetail(taskId.value),
      fetchTaskProgress(taskId.value),
    ]);
    row.value = detail;
    histories.value = history.rows;
  } catch (err) {
    row.value = null;
    histories.value = [];
    message.error(err instanceof Error ? err.message : '任务详情加载失败');
  } finally {
    loading.value = false;
    historyLoading.value = false;
  }
}

onMounted(load);
watch(taskId, load);
</script>

<template>
  <div class="page portal-scope">
    <div class="page-head">
      <nav class="page-crumb-nav" aria-label="当前位置">
        <button type="button" class="page-crumb-link" @click="router.push('/task/list')">任务清单</button>
        <PortalIcon name="chevron-right" :size="12" class="page-crumb-arrow" />
        <button type="button" class="page-crumb-link" @click="router.push(crumbParent.path)">{{ crumbParent.label }}</button>
        <PortalIcon name="chevron-right" :size="12" class="page-crumb-arrow" />
        <span class="page-crumb-current">任务详情</span>
      </nav>
    </div>

    <div v-if="row" class="card detail-card">
      <div class="dt-head">
        <h3 class="dt-title">{{ row.content }}</h3>
        <span class="tag" :class="TASK_STATUS_TONE[row.status]">{{ row.status }}</span>
      </div>

      <div class="dt-section"><i /><b>任务信息</b></div>
      <dl class="dt-grid">
        <div class="dt-item">
          <dt>任务编号</dt>
          <dd class="num">{{ row.taskNo }}</dd>
        </div>
        <div class="dt-item">
          <dt>任务来源</dt>
          <dd>{{ row.source }}</dd>
        </div>
        <div class="dt-item">
          <dt>任务类型</dt>
          <dd>{{ row.type }}</dd>
        </div>
        <div class="dt-item">
          <dt>任务处室</dt>
          <dd>{{ row.dept }}</dd>
        </div>
        <div class="dt-item">
          <dt>配合处室</dt>
          <dd>{{ row.coDept || '—' }}</dd>
        </div>
        <div class="dt-item">
          <dt>报告方式</dt>
          <dd>{{ row.reportWay }}</dd>
        </div>
        <div class="dt-item">
          <dt>完成时限</dt>
          <dd class="num">{{ row.dueDate }}</dd>
        </div>
        <div class="dt-item">
          <dt>超期天数</dt>
          <dd :class="{ 'is-overdue': row.overdueDays > 0 }">
            {{ row.overdueDays > 0 ? `${row.overdueDays} 天` : '未超期' }}
          </dd>
        </div>
        <div class="dt-item">
          <dt>确认时间</dt>
          <dd class="num">{{ row.confirmTime || '未确认' }}</dd>
        </div>
        <div class="dt-item">
          <dt>完结时间</dt>
          <dd class="num">{{ row.finishTime || '—' }}</dd>
        </div>
        <div class="dt-item dt-item--wide">
          <dt>依据支持</dt>
          <dd>{{ row.basis || '—' }}</dd>
        </div>
        <div class="dt-item dt-item--wide">
          <dt>详细计划</dt>
          <dd>{{ row.plan || '—' }}</dd>
        </div>
        <div class="dt-item dt-item--wide">
          <dt>所属清单</dt>
          <dd>{{ row.listNo }} · {{ row.listName }}</dd>
        </div>
      </dl>

      <div class="dt-section"><i /><b>任务内容</b></div>
      <div class="dt-block">
        <p>{{ row.content }}</p>
      </div>

      <div class="dt-section">
        <i /><b>当期进展</b>
        <button type="button" class="dt-more" @click="historyOpen = true">
          历史进展<span class="dt-more-num">{{ histories.length }}</span>
        </button>
      </div>
      <dl class="dt-grid">
        <div class="dt-item">
          <dt>进度是否完成</dt>
          <dd>{{ doneText }}</dd>
        </div>
        <div class="dt-item">
          <dt>任务是否完结</dt>
          <dd>{{ row.finishTime ? '是' : '否' }}</dd>
        </div>
        <div class="dt-item">
          <dt>核查</dt>
          <dd>{{ row.checkStatus || '—' }}</dd>
        </div>
        <div class="dt-item">
          <dt>完成评价</dt>
          <dd>
            <i v-if="row.checkLight" class="check-dot" :class="lightClass(row.checkLight)" :title="row.checkLight" />
            <span v-else>—</span>
          </dd>
        </div>
        <div class="dt-item dt-item--wide">
          <dt>进度详情</dt>
          <dd>{{ row.progressDetail || '本期尚未填报进展' }}</dd>
        </div>
      </dl>
    </div>

    <div v-else class="card detail-card">
      <Empty v-if="!loading" :styles="{ image: { display: 'none' } }">
        <template #description>
          <p class="empty-text">任务不存在或已删除</p>
          <p class="dt-sub">请回到任务清单刷新后重试</p>
        </template>
      </Empty>
      <p v-else class="dt-sub">任务详情加载中…</p>
    </div>

    <Drawer :open="historyOpen" :size="720" @close="historyOpen = false">
      <template #title>
        <div class="modal-scope portal-scope mo-head">
          <h3>历史进展</h3>
          <span v-if="row" class="tag tag-blue">{{ row.taskNo }}</span>
          <span v-if="row" class="tag tag-grey">{{ row.reportWay }}</span>
        </div>
      </template>
      <div class="modal-scope portal-scope history-body">
        <p v-if="historyLoading" class="dt-sub">历史进展加载中…</p>
        <template v-else-if="histories.length">
          <article v-for="item in histories" :key="item.id" class="his-card">
            <div class="his-head">
              <b class="num">{{ periodText(item) }}</b>
              <span class="tag" :class="isCurrentPeriod(item) ? 'tag-green' : 'tag-grey'">
                {{ isCurrentPeriod(item) ? '本期' : '历史' }}
              </span>
              <span v-if="item.version > 1" class="tag tag-house">第 {{ item.version }} 版</span>
              <span class="his-time num">{{ item.reportTime }}</span>
            </div>
            <dl class="his-grid">
              <div>
                <dt>填报人</dt>
                <dd>{{ item.reporter }}</dd>
              </div>
              <div>
                <dt>进度是否完成</dt>
                <dd>{{ item.isDone ? '是' : '否' }}</dd>
              </div>
              <div>
                <dt>任务是否完结</dt>
                <dd>{{ item.isFinish ? '是' : '否' }}</dd>
              </div>
              <div>
                <dt>核查状态</dt>
                <dd>{{ item.checkStatus }}</dd>
              </div>
              <div>
                <dt>完成评价</dt>
                <dd>
                  <i
                    v-if="item.checkLight"
                    class="check-dot check-dot--sm"
                    :class="lightClass(item.checkLight)"
                    :title="item.checkLight"
                  />
                  <span v-else>—</span>
                </dd>
              </div>
            </dl>
            <p class="his-detail">{{ item.detail }}</p>
          </article>
        </template>
        <p v-else class="dt-sub">该任务还没有填报记录</p>
      </div>
    </Drawer>
  </div>
</template>

<style scoped>
.detail-card {
  margin-top: 12px;
  padding: 18px 20px 20px;
}
.dt-head {
  display: flex;
  align-items: center;
  gap: 10px;
}
.dt-title {
  min-width: 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--ink-1);
}
.dt-section {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 18px 0 10px;
  font-size: 13px;
  color: var(--ink-1);
}
.dt-section i {
  width: 3px;
  height: 13px;
  border-radius: 2px;
  background: var(--brand-500);
}
/* 当期进展右侧的历史进展入口 */
.dt-more {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  font-size: 12px;
  color: var(--brand-600);
  transition: color 0.16s ease;
}
.dt-more:hover {
  color: var(--brand-700);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.dt-more-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 8px;
  background: var(--brand-50);
  font-size: 11px;
  color: var(--brand-700);
}
/* 抽屉渲染在 body 下，脱离页面 .portal-scope，内容自己补作用域 */
.modal-scope {
  padding: 0;
  background: transparent;
}
.mo-head {
  display: flex;
  align-items: center;
  gap: 8px;
}
.mo-head h3 {
  font-size: 15px;
  font-weight: 600;
  color: var(--ink-1);
}
.dt-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px 24px;
}
.dt-item {
  display: flex;
  gap: 8px;
  min-width: 0;
}
.dt-item dt {
  flex: none;
  width: 78px;
  font-size: 13px;
  color: var(--ink-3);
}
.dt-item dd {
  min-width: 0;
  font-size: 13px;
  color: var(--ink-1);
  word-break: break-word;
}
.dt-item--wide {
  grid-column: span 3;
}
.dt-item--wide dt {
  width: auto;
  min-width: 78px;
}
.dt-block {
  padding: 12px 14px;
  border: 1px solid var(--line-soft);
  border-radius: 8px;
  background: var(--surface-2);
  font-size: 13px;
  line-height: 1.7;
  color: var(--ink-2);
}
.dt-sub {
  margin-top: 6px;
  color: var(--ink-3);
}
/* 完成评价：只给颜色圆点，不写文字，含义看 title */
.check-dot {
  display: inline-block;
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 50%;
}
.check-dot--sm {
  width: 18px;
  height: 18px;
}
.his-card {
  padding: 12px 14px;
  border: 1px solid var(--line-soft);
  border-radius: 8px;
  background: var(--surface-2);
}
.his-card + .his-card {
  margin-top: 10px;
}
.his-head {
  display: flex;
  align-items: center;
  gap: 8px;
}
.his-head b {
  font-size: 13px;
  color: var(--ink-1);
}
.his-time {
  margin-left: auto;
  font-size: 12px;
  color: var(--ink-3);
}
.his-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 6px 16px;
  margin-top: 10px;
}
.his-grid dt {
  font-size: 12px;
  color: var(--ink-3);
}
.his-grid dd {
  margin-top: 2px;
  font-size: 13px;
  color: var(--ink-1);
}
.his-detail {
  margin-top: 10px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--ink-2);
}
.is-overdue {
  font-weight: 600;
  color: var(--danger);
}
.dot--red {
  background: var(--danger);
}
.dot--yellow {
  background: var(--warn);
}
.dot--green {
  background: var(--ok);
}
.empty-text {
  font-size: 13px;
  color: var(--ink-2);
}
</style>
