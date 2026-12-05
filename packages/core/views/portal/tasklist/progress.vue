<script setup lang="ts">
/**
 * 进展填报：任务处室按周期填报，督办人核查。
 *
 * - 「督办情况」列展示的是**所属任务清单**的督办状态，不是本条任务状态
 * - 确认任务写开始时间；更新进展同周期覆盖（旧版转历史）
 * - 更新弹窗内可翻看该任务的历史填报记录（周期倒序，当期置顶）
 */
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Button, Empty, message, Modal, Pagination, Drawer } from 'antdv-next';
import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
import {
  checkTaskProgress,
  confirmTask,
  fetchDepts,
  fetchTaskOptions,
  fetchTaskProgress,
  fetchTasks,
  submitProgress,
} from '@jeesite/core/portal/api/tasklist';
import { LIST_STATUS_TONE, TASK_STATUS_TONE, lightClass, pad2 } from './components/taskShared';
import type {
  CheckLight,
  Dept,
  TaskDetailRow,
  TaskProgress,
  TaskQuery,
} from '@jeesite/core/portal/types/tasklist';

const now = new Date();
const THIS_MONTH = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;

const depts = ref<Dept[]>([]);
const years = ref<string[]>([]);
const types = ref<string[]>([]);
const router = useRouter();

const year = ref('全部');
const reportWay = ref('全部');
const dept = ref('全部');
const type = ref('全部');
const status = ref('全部');
const checkStatus = ref('全部');

const page = ref(1);
const size = ref(10);
const total = ref(0);
const rows = ref<TaskDetailRow[]>([]);
const loading = ref(true);

const progressOpen = ref(false);
const current = ref<TaskDetailRow | null>(null);
const form = ref({ isDone: true, isFinish: false, detail: '' });
const formError = ref('');
const saving = ref(false);

const historyOpen = ref(false);
const historyRows = ref<TaskProgress[]>([]);
const historyWay = ref('月报');
const historyLoading = ref(false);

const checkOpen = ref(false);
const checkLight = ref<CheckLight>('绿灯');

const STATUS_OPTIONS = ['全部', '待确认', '进行中', '逾期', '已完结'];
const CHECK_OPTIONS = ['全部', '待核查', '已核查'];

const deptGroups = computed(() => [
  { label: '局机关', items: depts.value.filter((item) => item.type === '局机关') },
  { label: '直属单位', items: depts.value.filter((item) => item.type === '直属单位') },
]);

const currentPeriod = computed(() => (current.value?.reportWay === '月报' ? THIS_MONTH : `${THIS_MONTH}-W4`));
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / size.value)));

function query(): TaskQuery {
  return {
    year: year.value,
    reportWay: reportWay.value,
    dept: dept.value,
    type: type.value,
    status: status.value,
    checkStatus: checkStatus.value,
    pageNum: page.value,
    pageSize: size.value,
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

function resetFilters() {
  year.value = '全部';
  reportWay.value = '全部';
  dept.value = '全部';
  type.value = '全部';
  status.value = '全部';
  checkStatus.value = '全部';
}

/* ---------- 详情 ---------- */

/** 点任务编号查看这条任务自己的详情页，路由挂在进展填报下 */
function openDetail(row: TaskDetailRow) {
  router.push(`/task/progress/${row.id}/view`);
}

/* ---------- 确认任务 ---------- */

async function doConfirm(row: TaskDetailRow) {
  try {
    await confirmTask(row.id);
    message.success(`已确认「${row.content}」，开始任务时间已记录`);
    await load();
  } catch (err) {
    message.error(err instanceof Error ? err.message : '确认失败');
  }
}

/* ---------- 更新进展 ---------- */

function openProgress(row: TaskDetailRow) {
  current.value = row;
  form.value = {
    isDone: row.progressDone ?? true,
    isFinish: row.progressFinish ?? false,
    detail: row.progressDetail || '',
  };
  formError.value = '';
  progressOpen.value = true;
}

async function saveProgressForm() {
  if (!current.value) return;
  if (!form.value.detail.trim()) {
    formError.value = '请填写进度详情';
    return;
  }
  saving.value = true;
  try {
    await submitProgress(current.value.id, {
      isDone: form.value.isDone,
      isFinish: form.value.isFinish,
      detail: form.value.detail,
      periodKey: currentPeriod.value,
    });
    message.success(form.value.isFinish ? '进展已保存，任务标记完结' : '进展已保存（同周期覆盖）');
    progressOpen.value = false;
    await load();
  } catch (err) {
    message.error(err instanceof Error ? err.message : '保存失败');
  } finally {
    saving.value = false;
  }
}

/* ---------- 历史填报记录 ---------- */

async function openHistory(row: TaskDetailRow) {
  historyOpen.value = true;
  historyLoading.value = true;
  historyRows.value = [];
  try {
    const data = await fetchTaskProgress(row.id);
    historyWay.value = data.reportWay;
    historyRows.value = data.rows;
  } catch (err) {
    message.error(err instanceof Error ? err.message : '历史记录加载失败');
  } finally {
    historyLoading.value = false;
  }
}

function openHistoryFromForm() {
  if (!current.value) return;
  progressOpen.value = false;
  openHistory(current.value);
}

/** 当期记录：当月且 isCurrent */
function isCurrentPeriod(row: TaskProgress) {
  return row.isCurrent && row.periodKey.startsWith(THIS_MONTH);
}

/** 周期展示：2026-12 → 2026 年 12 月；2026-12-W2 → 2026 年 12 月第 2 周 */
function periodText(row: TaskProgress) {
  const [month, week] = row.periodKey.split('-W');
  const [yearText, monthText] = month.split('-');
  return week ? `${yearText} 年 ${Number(monthText)} 月第 ${week} 周` : `${yearText} 年 ${Number(monthText)} 月`;
}

/* ---------- 核查 ---------- */

function openCheck(row: TaskDetailRow) {
  current.value = row;
  checkLight.value = row.checkLight || '绿灯';
  checkOpen.value = true;
}

async function saveCheck() {
  if (!current.value) return;
  try {
    await checkTaskProgress(current.value.id, checkLight.value);
    message.success(`核查完成，评价：${checkLight.value}`);
    checkOpen.value = false;
    await load();
  } catch (err) {
    message.error(err instanceof Error ? err.message : '核查失败');
  }
}

/* ---------- 分页 ---------- */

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

watch([year, reportWay, dept, type, status, checkStatus], () => {
  page.value = 1;
  load();
});
watch([page, size], () => load());

onMounted(async () => {
  load();
  try {
    const [deptList, options] = await Promise.all([fetchDepts(), fetchTaskOptions()]);
    depts.value = deptList;
    years.value = options.years;
    types.value = options.types;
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
        <span class="page-crumb-current">进展填报</span>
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
        <span class="field-label">周期类型</span>
        <select v-model="reportWay" class="select">
          <option value="全部">全部</option>
          <option value="月报">月报</option>
          <option value="周报">周报</option>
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
      <div class="filter-item">
        <span class="field-label">任务类型</span>
        <select v-model="type" class="select">
          <option value="全部">全部</option>
          <option v-for="item in types" :key="item" :value="item">{{ item }}</option>
        </select>
      </div>
      <div class="filter-item">
        <span class="field-label">完成状态</span>
        <select v-model="status" class="select">
          <option v-for="item in STATUS_OPTIONS" :key="item" :value="item">{{ item }}</option>
        </select>
      </div>
      <div class="filter-item">
        <span class="field-label">核查状态</span>
        <select v-model="checkStatus" class="select">
          <option v-for="item in CHECK_OPTIONS" :key="item" :value="item">{{ item }}</option>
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
        <h3 class="card-title">任务进展</h3>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th rowspan="2" class="col-seq">序号</th>
              <th rowspan="2">任务类型</th>
              <th rowspan="2">任务编号</th>
              <th rowspan="2">任务来源</th>
              <th rowspan="2">依据支持</th>
              <th rowspan="2">任务处室（单位）</th>
              <th rowspan="2">配合处室</th>
              <th rowspan="2">任务内容</th>
              <th colspan="2" class="col-center">任务节点要求</th>
              <th colspan="2" class="col-center">进度情况</th>
              <th rowspan="2">核查</th>
              <th rowspan="2">完成评价</th>
              <th rowspan="2">督办情况</th>
              <th rowspan="2">任务完成状态</th>
              <th rowspan="2">任务年度</th>
              <th rowspan="2">任务完成时限</th>
              <th rowspan="2" class="col-right">操作</th>
            </tr>
            <tr>
              <th class="col-sub">详细计划</th>
              <th class="col-sub">报告方式</th>
              <th class="col-sub">是否完成</th>
              <th class="col-sub">进度详情</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, index) in rows" :key="row.id">
              <td class="col-seq">{{ (page - 1) * size + index + 1 }}</td>
              <td>{{ row.type }}</td>
              <td class="num cell-main">
                <button type="button" class="link-no" :title="`查看「${row.content}」详情`" @click="openDetail(row)">
                  {{ row.taskNo }}
                </button>
              </td>
              <td>{{ row.source }}</td>
              <td class="can-wrap col-basis" :title="row.basis">{{ row.basis || '—' }}</td>
              <td>{{ row.dept }}</td>
              <td>{{ row.coDept || '—' }}</td>
              <td class="can-wrap col-content" :title="row.content">{{ row.content }}</td>
              <td class="can-wrap col-plan" :title="row.plan">{{ row.plan || '—' }}</td>
              <td>{{ row.reportWay }}</td>
              <td class="col-center">
                <span v-if="row.progressDone === null" class="muted">未填报</span>
                <span v-else :class="row.progressDone ? 'yes' : 'no'">{{ row.progressDone ? '是' : '否' }}</span>
              </td>
              <td class="can-wrap col-detail" :title="row.progressDetail">{{ row.progressDetail || '—' }}</td>
              <td>{{ row.checkStatus || '—' }}</td>
              <td class="col-center">
                <span v-if="row.checkLight" class="light" :title="row.checkLight">
                  <i class="check-dot" :class="lightClass(row.checkLight)" />
                </span>
                <span v-else class="muted">—</span>
              </td>
              <td>
                <span class="tag" :class="LIST_STATUS_TONE[row.listStatus]">{{ row.listStatus }}</span>
              </td>
              <td>
                <span class="tag" :class="TASK_STATUS_TONE[row.status]">{{ row.status }}</span>
              </td>
              <td class="num">{{ row.createTime.slice(0, 4) }}</td>
              <td class="num">{{ row.dueDate }}</td>
              <td class="col-right">
                <div class="cell-actions">
                  <button
                    type="button"
                    class="link-btn"
                    :class="{ 'is-disabled': !!row.confirmTime }"
                    :disabled="!!row.confirmTime"
                    @click="doConfirm(row)"
                  >
                    确认任务
                  </button>
                  <button v-if="row.confirmTime && !row.finishTime" type="button" class="link-btn" @click="openProgress(row)">
                    更新进展
                  </button>
                  <button type="button" class="link-btn" @click="openHistory(row)">历史记录</button>
                  <button v-if="row.confirmTime" type="button" class="link-btn" @click="openCheck(row)">核查</button>
                </div>
              </td>
            </tr>
            <tr v-if="!rows.length" class="table-empty">
              <td colspan="19">
                <Empty v-if="!loading" :styles="{ image: { display: 'none' } }">
                  <template #description>
                    <p class="empty-text">当前筛选下没有任务</p>
                    <p class="muted">调整年度、周期或处室后重试</p>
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

    <!-- 更新进展 -->
    <Modal :open="progressOpen" :width="640" :mask-closable="false" wrap-class-name="task-modal-wrap" @cancel="progressOpen = false">
      <template #title>
        <div class="modal-scope portal-scope mo-head">
          <h3>更新进展</h3>
          <span class="tag tag-blue">{{ current?.taskNo }}</span>
          <span class="tag tag-grey">{{ current?.reportWay }} · {{ currentPeriod }}</span>
        </div>
      </template>
      <div class="modal-scope portal-scope mo-body">
        <p class="mo-tip">
          <PortalIcon name="info" :size="14" />
          同一周期内再次提交为覆盖更新，原记录转为历史存档（可在历史记录中查看）。
        </p>
        <div class="mo-grid">
          <label class="mo-field">
            <span class="field-label">进度是否完成</span>
            <select v-model="form.isDone" class="select">
              <option :value="true">是</option>
              <option :value="false">否</option>
            </select>
          </label>
          <label class="mo-field">
            <span class="field-label">任务是否完结</span>
            <select v-model="form.isFinish" class="select">
              <option :value="false">否</option>
              <option :value="true">是</option>
            </select>
          </label>
        </div>
        <label class="mo-field mo-field--full">
          <span class="field-label">进度详情<em>*</em></span>
          <textarea v-model="form.detail" class="textarea" rows="4" placeholder="写清本期完成了什么、遇到什么问题、下期计划" />
        </label>
        <p v-if="formError" class="mo-error">{{ formError }}</p>
        <button type="button" class="link-inline" @click="openHistoryFromForm">
          <PortalIcon name="list" :size="14" /> 查看历史填报记录
        </button>
      </div>
      <template #footer>
        <div class="modal-scope portal-scope mo-foot">
          <Button @click="progressOpen = false">取消</Button>
          <Button type="primary" :loading="saving" @click="saveProgressForm">保存</Button>
        </div>
      </template>
    </Modal>

    <!-- 历史填报记录：抽屉 -->
    <Drawer :open="historyOpen" :width="720" @close="historyOpen = false">
      <template #title>
        <div class="modal-scope portal-scope mo-head">
          <h3>历史填报记录</h3>
          <span class="tag tag-blue">{{ current?.taskNo }}</span>
          <span class="tag tag-grey">{{ historyWay }}</span>
        </div>
      </template>
      <div class="modal-scope portal-scope history-body">
        <p v-if="historyLoading" class="table-loading">历史记录加载中…</p>
        <template v-else>
          <article v-for="item in historyRows" :key="item.id" class="his-card" :class="{ 'is-current': isCurrentPeriod(item) }">
            <header>
              <b class="num">{{ periodText(item) }}</b>
              <span v-if="isCurrentPeriod(item)" class="tag tag-green">本期</span>
              <span v-else class="tag tag-grey">历史</span>
              <span v-if="item.version > 1" class="tag tag-house">第 {{ item.version }} 版</span>
              <span class="his-time num">{{ item.reportTime }}</span>
            </header>
            <dl class="his-grid">
              <div><dt>填报人</dt><dd>{{ item.reporter }}</dd></div>
              <div><dt>进度是否完成</dt><dd :class="item.isDone ? 'yes' : 'no'">{{ item.isDone ? '是' : '否' }}</dd></div>
              <div><dt>任务是否完结</dt><dd :class="item.isFinish ? 'yes' : 'no'">{{ item.isFinish ? '是' : '否' }}</dd></div>
              <div><dt>核查状态</dt><dd>{{ item.checkStatus }}</dd></div>
              <div>
                <dt>核查评价</dt>
                <dd>
                  <span v-if="item.checkLight" class="light">
                    <i class="dot" :class="lightClass(item.checkLight)" />{{ item.checkLight }}
                  </span>
                  <span v-else class="muted">—</span>
                </dd>
              </div>
            </dl>
            <p class="his-detail">{{ item.detail }}</p>
          </article>
          <Empty v-if="!historyRows.length" :styles="{ image: { display: 'none' } }">
            <template #description>
              <p class="empty-text">该任务还没有填报记录</p>
              <p class="muted">任务处室首次提交进展后会在这里出现</p>
            </template>
          </Empty>
        </template>
      </div>
    </Drawer>

    <!-- 核查 -->
    <Modal :open="checkOpen" :width="480" wrap-class-name="task-modal-wrap" @cancel="checkOpen = false">
      <template #title>
        <div class="modal-scope portal-scope mo-head"><h3>核查评价</h3><span class="tag tag-blue">{{ current?.taskNo }}</span></div>
      </template>
      <div class="modal-scope portal-scope mo-body">
        <p class="mo-tip"><PortalIcon name="info" :size="14" />核查后置「已核查」，红黄绿灯由督办人手动选择。</p>
        <div class="light-picker">
          <button
            v-for="item in (['绿灯', '黄灯', '红灯'] as CheckLight[])"
            :key="item"
            type="button"
            class="light-option"
            :class="{ 'is-active': checkLight === item }"
            :title="item"
            :aria-label="item"
            :aria-pressed="checkLight === item"
            @click="checkLight = item"
          >
            <i class="check-dot" :class="lightClass(item)" />
          </button>
        </div>
      </div>
      <template #footer>
        <div class="modal-scope portal-scope mo-foot">
          <Button @click="checkOpen = false">取消</Button>
          <Button type="primary" @click="saveCheck">提交核查</Button>
        </div>
      </template>
    </Modal>

  </div>
</template>

<style scoped>
.ghost-btn {
  height: 32px;
  padding: 0 12px;
  gap: 6px;
  border-radius: 8px;
  font-size: 13px;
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
/* 两行表头：列多，栅格收紧；sticky 会让第二行与分组行错位，改为随内容滚动 */
.table-card .table thead th {
  position: static;
  padding-left: 10px;
  padding-right: 10px;
}
.table-card .table thead th.col-sub {
  padding-top: 8px;
  padding-bottom: 8px;
  font-weight: 500;
}
.table-card .table tbody td {
  padding-left: 10px;
  padding-right: 10px;
}
.table-card .table td.col-seq {
  width: 56px;
  text-align: center;
  color: var(--ink-3);
  font-variant-numeric: tabular-nums;
}
.col-basis {
  min-width: 160px;
  max-width: 220px;
  white-space: normal;
  color: var(--ink-3);
}
.col-plan {
  min-width: 200px;
  max-width: 260px;
  white-space: normal;
  color: var(--ink-3);
}
.col-content {
  min-width: 220px;
  max-width: 260px;
  white-space: normal;
}
.col-detail {
  min-width: 190px;
  max-width: 240px;
  white-space: normal;
  color: var(--ink-3);
}
.yes {
  color: var(--ok);
  font-weight: 600;
}
.no {
  color: var(--ink-3);
}
.light {
  /* 块级居中，避免行内基线把行高顶开 */
  display: flex;
  align-items: center;
  justify-content: center;
}
/* 完成评价只用大圆点表达，不带文案；不用全局 .dot（那是启动页旋转 spinner） */
.check-dot {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  flex: none;
}
.dot--yellow {
  background: var(--warn);
}
.link-btn {
  font-size: 12px;
}

/* 弹窗 */
.modal-scope {
  background: transparent;
  padding: 0;
}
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
  padding: 2px;
}
.mo-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 16px;
}
.mo-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.mo-field--full {
  margin-top: 12px;
}
.field-label em {
  margin-left: 2px;
  color: var(--danger);
  font-style: normal;
}
.mo-tip {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin-bottom: 12px;
  padding: 9px 12px;
  border-radius: 8px;
  background: var(--info-soft);
  color: var(--info);
  font-size: 12.5px;
  line-height: 1.6;
}
.mo-error {
  margin-top: 10px;
  font-size: 13px;
  color: var(--danger);
}
.mo-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
.link-inline {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  font-size: 13px;
  color: var(--brand-600);
}
.link-inline:hover {
  color: var(--brand-700);
  text-decoration: underline;
}

/* 历史记录抽屉 */
.history-body {
  padding: 4px 2px;
}
.his-card {
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--line-soft);
  background: var(--surface);
  margin-bottom: 10px;
}
.his-card.is-current {
  border-color: var(--brand-200);
  background: linear-gradient(180deg, #f6faff, #ffffff);
}
.his-card header {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.his-card header b {
  font-size: 13.5px;
  color: var(--ink-1);
}
.his-time {
  margin-left: auto;
  font-size: 12px;
  color: var(--ink-4);
}
.his-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px 12px;
  margin-top: 10px;
}
.his-grid dt {
  font-size: 12px;
  color: var(--ink-4);
}
.his-grid dd {
  margin-top: 2px;
  font-size: 13px;
  color: var(--ink-2);
}
.his-detail {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed var(--line-soft);
  font-size: 13px;
  line-height: 1.7;
  color: var(--ink-2);
}

/* 核查选择 */
.light-picker {
  display: flex;
  gap: 14px;
}
.light-option {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 54px;
  height: 54px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid var(--line);
  background: var(--surface);
  transition:
    border-color 0.16s ease,
    box-shadow 0.16s ease;
}
.light-option:hover {
  border-color: var(--brand-300);
}
.light-option.is-active {
  border-color: var(--brand-400);
  box-shadow: 0 0 0 3px var(--brand-50);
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
