<script setup lang="ts">
/**
 * 任务清单（看板）：全部子任务的台账视图。
 * 筛选任务年度 / 任务来源 / 任务处室，导出的是**筛选后的全部子任务**，不是当前页。
 */
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Button, Empty, message, Pagination } from 'antdv-next';
import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
import { fetchDepts, fetchTaskOptions, fetchTasks } from '@jeesite/core/portal/api/tasklist';
import { downloadCsv } from './components/taskShared';
import type { Dept, TaskDetailRow, TaskQuery } from '@jeesite/core/portal/types/tasklist';

const depts = ref<Dept[]>([]);
const router = useRouter();
const sources = ref<string[]>([]);
const years = ref<string[]>([]);

/** 任务年度默认当年（下拉选项里存在该年度） */
const THIS_YEAR = String(new Date().getFullYear());

const year = ref(THIS_YEAR);
const source = ref('全部');
const dept = ref('全部');

const page = ref(1);
const size = ref(10);
const total = ref(0);
const rows = ref<TaskDetailRow[]>([]);
const loading = ref(true);
const exporting = ref(false);

const pageCount = computed(() => Math.max(1, Math.ceil(total.value / size.value)));

/** 处室下拉：局机关、直属单位分组 */
const deptGroups = computed(() => [
  { label: '局机关', items: depts.value.filter((item) => item.type === '局机关') },
  { label: '直属单位', items: depts.value.filter((item) => item.type === '直属单位') },
]);

function query(extra: Partial<TaskQuery> = {}): TaskQuery {
  return {
    year: year.value,
    source: source.value,
    dept: dept.value,
    pageNum: page.value,
    pageSize: size.value,
    ...extra,
  };
}

async function load() {
  loading.value = true;
  try {
    const data = await fetchTasks(query());
    rows.value = data.list;
    total.value = data.total;
  } catch (err) {
    message.error(err instanceof Error ? err.message : '任务加载失败');
  } finally {
    loading.value = false;
  }
}

/** 导出：按当前筛选取全量，再落成 CSV */
async function exportAll() {
  exporting.value = true;
  try {
    const data = await fetchTasks(query({ pageNum: 1, pageSize: 9999 }));
    downloadCsv(
      `任务清单_${year.value}_${new Date().toISOString().slice(0, 10)}.csv`,
      [
        '任务编号',
        '任务内容',
        '所属清单',
        '任务年度',
        '任务处室',
        '配合处室',
        '任务类型',
        '任务来源',
        '报告方式',
        '完成时限',
        '任务状态',
        '督办情况',
        '超期天数',
        '是否确认',
        '完结时间',
      ],
      data.list.map((row) => [
        row.taskNo,
        row.content,
        row.listName,
        row.createTime.slice(0, 4),
        row.dept,
        row.coDept || '—',
        row.type,
        row.source,
        row.reportWay,
        row.dueDate,
        row.status,
        row.listStatus,
        row.overdueDays,
        row.confirmTime ? '已确认' : '未确认',
        row.finishTime ?? '',
      ]),
    );
    message.success(`已导出 ${data.total} 条子任务`);
  } catch (err) {
    message.error(err instanceof Error ? err.message : '导出失败');
  } finally {
    exporting.value = false;
  }
}

/** 点任务编号查看这条任务自己的详情页 */
function openDetail(row: TaskDetailRow) {
  router.push(`/task/task/${row.id}/view`);
}

async function changePage(next: number) {
  if (next === page.value) return;
  page.value = next;
  await load();
}

async function changeSize(_current: number, nextSize: number) {
  size.value = nextSize;
  page.value = 1;
  await load();
}

function showTotal(value: number) {
  return `共 ${value} 条 · 第 ${page.value}/${pageCount.value} 页`;
}

function resetFilters() {
  year.value = THIS_YEAR;
  source.value = '全部';
  dept.value = '全部';
}

watch([year, source, dept], () => {
  page.value = 1;
  load();
});
watch([page, size], () => load());

onMounted(async () => {
  load();
  try {
    const [deptList, options] = await Promise.all([fetchDepts(), fetchTaskOptions()]);
    depts.value = deptList;
    sources.value = options.sources;
    years.value = options.years;
    /* 数据里没有当年时（如跨年首日）回退到全部，避免下拉空白 */
    if (!years.value.includes(THIS_YEAR)) year.value = '全部';
  } catch {
    /* 选项失败不阻断列表 */
  }
});
</script>

<template>
  <div class="page portal-scope">
    <div class="page-head">
      <nav class="page-crumb-nav" aria-label="当前位置">
        <button type="button" class="page-crumb-link" @click="router.push('/task/list')">任务清单</button>
        <PortalIcon name="chevron-right" :size="12" class="page-crumb-arrow" />
        <span class="page-crumb-current">任务清单</span>
      </nav>
    </div>

    <div class="card filter-card">
      <div class="filter-item">
        <span class="field-label">任务年度</span>
        <select v-model="year" class="select">
          <option value="全部">全部</option>
          <option v-for="item in years" :key="item" :value="item">{{ item }} 年</option>
        </select>
      </div>
      <div class="filter-item">
        <span class="field-label">任务来源</span>
        <select v-model="source" class="select">
          <option value="全部">全部</option>
          <option v-for="item in sources" :key="item" :value="item">{{ item }}</option>
        </select>
      </div>
      <div class="filter-item">
        <span class="field-label">任务处室</span>
        <select v-model="dept" class="select">
          <option value="全部">全部</option>
          <optgroup v-for="group in deptGroups" :key="group.label" :label="group.label">
            <option v-for="item in group.items" :key="item.id" :value="item.name">{{ item.name }}</option>
          </optgroup>
        </select>
      </div>
      <div class="filter-actions">
        <Button class="ghost-btn" @click="resetFilters">
          <PortalIcon name="refresh" :size="14" /> 重置
        </Button>
      </div>
    </div>

    <div class="card table-card">
      <div class="card-head">
        <h3 class="card-title">任务明细</h3>
        <Button class="ghost-btn" :loading="exporting" @click="exportAll">
          <PortalIcon name="download" :size="14" /> 导出筛选结果
        </Button>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th class="col-no">序号</th>
              <th>任务编号</th>
              <th>任务来源</th>
              <th>任务类型</th>
              <th>任务处室</th>
              <th>配合处室</th>
              <th>依据支撑</th>
              <th>任务完成时限</th>
              <th>任务内容</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, i) in rows" :key="row.id">
              <td class="num">{{ (page - 1) * size + i + 1 }}</td>
              <td class="num cell-main">
                <button type="button" class="link-no" :title="`查看「${row.content}」详情`" @click="openDetail(row)">
                  {{ row.taskNo }}
                </button>
              </td>
              <td>{{ row.source }}</td>
              <td>{{ row.type }}</td>
              <td>{{ row.dept }}</td>
              <td>{{ row.coDept || '—' }}</td>
              <td class="can-wrap col-basis" :title="row.basis">{{ row.basis }}</td>
              <td class="num">{{ row.dueDate }}</td>
              <td class="can-wrap col-content" :title="row.content">{{ row.content }}</td>
            </tr>
            <tr v-if="!rows.length" class="table-empty">
              <td colspan="9">
                <Empty v-if="!loading" :styles="{ image: { display: 'none' } }">
                  <template #description>
                    <p class="empty-text">当前筛选下没有任务</p>
                    <p class="muted">调整任务年度、来源或处室后重试</p>
                  </template>
                </Empty>
                <p v-else class="table-loading">任务加载中…</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="total > 0" class="pager">
        <Pagination
          :current="page"
          :page-size="size"
          :total="total"
          :page-size-options="[10, 20, 50]"
          show-size-changer
          :show-total="showTotal"
          @change="changePage"
          @show-size-change="changeSize"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.ghost-btn {
  height: 32px;
  padding: 0 12px;
  border-radius: 8px;
  font-size: 13px;
  color: var(--ink-2);
}
/* 卡片头里说明文字去掉后，操作按钮自己靠右 */
.card-head .ghost-btn {
  margin-left: auto;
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
.col-content {
  max-width: 300px;
  white-space: normal;
}
.col-basis {
  max-width: 220px;
  white-space: normal;
  color: var(--ink-3);
}
.col-no {
  width: 56px;
}
/* 分页：与消息页一致，总数靠左 */
.pager :deep(.ant-pagination) {
  width: 100%;
}
.pager :deep(.ant-pagination-total-text) {
  margin-right: auto;
  font-size: var(--fs-sm);
  color: var(--ink-3);
}
</style>
