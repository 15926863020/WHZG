<script setup lang="ts">
/**
 * 任务清单编辑器：新增 / 编辑 / 查看三种形态共用。
 *
 * 以「子级页面」呈现，不再套弹窗外壳——页面壳（面包屑、卡片、底部操作条）在 plan-editor.vue。
 * 只有「添加/编辑子任务」这种行内小录入仍用弹窗。
 *
 * - 主任务编号自动生成（mmddyy + 发起处室缩写），子任务编号（mmddyy + 任务处室缩写 + 3 位流水）
 * - 查看态额外展示进展相关字段（进度是否完成、任务是否完结、进度详情、核查、完成评价）
 */
import { computed, onMounted, ref, watch } from 'vue';
import { Button, Empty, message, Modal } from 'antdv-next';
import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
import {
  fetchDepts,
  fetchTaskListDetail,
  fetchTaskNumbers,
  saveTaskList,
} from '@jeesite/core/portal/api/tasklist';
import { lightClass } from './taskShared';
import type {
  Dept,
  TaskDetailRow,
  TaskDraft,
  TaskListDraft,
} from '@jeesite/core/portal/types/tasklist';

const props = defineProps<{
  mode: 'create' | 'edit' | 'view';
  listId?: string;
}>();
const emit = defineEmits<{ (e: 'saved'): void; (e: 'cancel'): void }>();

const depts = ref<Dept[]>([]);
const loading = ref(false);

const editor = ref<TaskListDraft>(emptyDraft());
const viewRows = ref<TaskDetailRow[]>([]);
const saving = ref(false);

const subOpen = ref(false);
const subIndex = ref(-1);
const subForm = ref<TaskDraft>(emptyTask());
const subError = ref('');
// 用户一补填就撤掉上一次的校验提示
watch(subForm, () => { if (subError.value) subError.value = ''; }, { deep: true });

const deptGroups = computed(() => [
  { label: '局机关', items: depts.value.filter((item) => item.type === '局机关') },
  { label: '直属单位', items: depts.value.filter((item) => item.type === '直属单位') },
]);

const readonly = computed(() => props.mode === 'view');
const title = computed(() => {
  if (props.mode === 'create') return '新增任务清单';
  if (props.mode === 'view') return `任务清单详情 · ${editor.value.listNo}`;
  return `编辑任务清单 · ${editor.value.listNo}`;
});

function emptyTask(): TaskDraft {
  return {
    taskNo: '',
    source: '',
    type: '',
    basis: '',
    dept: '',
    coDept: '',
    content: '',
    plan: '',
    reportWay: '月报',
    dueDate: '',
  };
}

function emptyDraft(): TaskListDraft {
  return { listNo: '', name: '', fromDept: '', tasks: [] };
}

async function previewListNo(dept: string) {
  if (!dept) return '';
  try {
    const numbers = await fetchTaskNumbers(dept);
    return numbers.listNo;
  } catch {
    return editor.value.listNo;
  }
}

async function changeFromDept() {
  if (editor.value.id) return;
  editor.value.listNo = await previewListNo(editor.value.fromDept);
}

async function loadCreate() {
  editor.value = emptyDraft();
  editor.value.fromDept = depts.value[2]?.name ?? depts.value[0]?.name ?? '';
  editor.value.listNo = await previewListNo(editor.value.fromDept);
}

async function loadDetail(id: string) {
  loading.value = true;
  try {
    const detail = await fetchTaskListDetail(id);
    editor.value = {
      id: detail.id,
      listNo: detail.listNo,
      name: detail.name,
      fromDept: detail.fromDept,
      tasks: detail.tasks.map((task) => ({
        id: task.id,
        taskNo: task.taskNo,
        source: task.source,
        type: task.type,
        basis: task.basis,
        dept: task.dept,
        coDept: task.coDept,
        content: task.content,
        plan: task.plan,
        reportWay: task.reportWay,
        dueDate: task.dueDate,
      })),
    };
    viewRows.value = detail.tasks;
  } catch (err) {
    message.error(err instanceof Error ? err.message : '清单详情加载失败');
  } finally {
    loading.value = false;
  }
}

/* ---------- 子任务加行 ---------- */

async function openSub(index: number) {
  subIndex.value = index;
  subError.value = '';
  if (index >= 0) {
    subForm.value = { ...editor.value.tasks[index] };
    subOpen.value = true;
    return;
  }
  subForm.value = emptyTask();
  subForm.value.dept = editor.value.fromDept;
  subOpen.value = true;
  await refreshSubNo();
}

async function refreshSubNo() {
  if (subForm.value.id || !subForm.value.dept) return;
  try {
    const numbers = await fetchTaskNumbers(subForm.value.dept);
    subForm.value.taskNo = numbers.taskNo;
  } catch {
    /* 编号预览失败不阻断录入 */
  }
}

function saveSub() {
  const form = subForm.value;
  const missing =
    (!form.source.trim() && '任务来源') ||
    (!form.type.trim() && '任务类型') ||
    (!form.basis.trim() && '依据支持') ||
    (!form.dept && '任务处室') ||
    (!form.reportWay && '报告方式') ||
    (!form.dueDate && '任务完成时限') ||
    (!form.content.trim() && '任务内容') ||
    (!form.plan.trim() && '详细计划') ||
    '';
  if (missing) {
    subError.value = `请填写${missing}`;
    return;
  }
  subError.value = '';
  if (subIndex.value >= 0) {
    editor.value.tasks.splice(subIndex.value, 1, { ...subForm.value });
  } else {
    editor.value.tasks.push({ ...subForm.value });
  }
  subOpen.value = false;
}

function removeSub(index: number) {
  editor.value.tasks.splice(index, 1);
}

/* ---------- 保存 ---------- */

async function submit(submitAfterSave: boolean) {
  if (!editor.value.name.trim()) {
    message.warning('请填写任务名称');
    return;
  }
  if (!editor.value.tasks.length) {
    message.warning('请至少添加一条子任务');
    return;
  }
  saving.value = true;
  try {
    await saveTaskList(
      {
        ...editor.value,
        listNo: editor.value.listNo || (await previewListNo(editor.value.fromDept)),
        tasks: editor.value.tasks.map((task) => ({ ...task })),
      },
      submitAfterSave,
    );
    message.success(submitAfterSave ? '已提交下发，子任务进入任务处室待办' : '已保存草稿');
    emit('saved');
  } catch (err) {
    message.error(err instanceof Error ? err.message : '保存失败');
  } finally {
    saving.value = false;
  }
}

function lightText(row: TaskDetailRow) {
  return row.checkLight || (row.checkStatus === '已核查' ? '已核查' : '待核查');
}

onMounted(async () => {
  try {
    depts.value = await fetchDepts();
  } catch {
    /* 处室列表失败不阻断录入 */
  }
  if (props.mode === 'create') {
    await loadCreate();
  } else if (props.listId) {
    await loadDetail(props.listId);
  }
});
</script>

<template>
  <div class="editor">
    <div class="ed-head">
      <h3>{{ title }}</h3>
      <span v-if="!readonly && !editor.id" class="tag tag-grey">未保存</span>
    </div>

    <div class="ed-body">
      <div class="ed-section"><i /><b>主任务信息</b></div>
      <div class="ed-grid">
        <label class="ed-field">
          <span class="field-label">任务编号</span>
          <input v-model="editor.listNo" class="input" :readonly="true" placeholder="按发起处室自动生成" />
        </label>
        <label class="ed-field">
          <span class="field-label">发起处室</span>
          <select v-model="editor.fromDept" class="select" :disabled="readonly" @change="changeFromDept">
            <option value="">请选择</option>
            <optgroup v-for="group in deptGroups" :key="group.label" :label="group.label">
              <option v-for="item in group.items" :key="item.id" :value="item.name">{{ item.name }}</option>
            </optgroup>
          </select>
        </label>
        <label class="ed-field ed-field--wide">
          <span class="field-label">任务名称</span>
          <input v-model="editor.name" class="input" :readonly="readonly" />
        </label>
      </div>

      <div class="ed-section"><i /><b>子任务明细</b><span class="muted">共 {{ editor.tasks.length }} 条</span></div>

      <div class="table-wrap ed-table">
        <table class="table">
          <thead>
            <tr>
              <th>任务编号</th>
              <th>任务来源</th>
              <th>任务类型</th>
              <th>依据支持</th>
              <th>任务处室</th>
              <th>配合处室</th>
              <th>任务内容</th>
              <th>报告方式</th>
              <th>完成时限</th>
              <template v-if="readonly">
                <th>进度是否完成</th>
                <th>任务是否完结</th>
                <th>进度详情</th>
                <th>核查</th>
                <th>完成评价</th>
              </template>
              <th v-else class="col-right">操作</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="readonly">
              <tr v-for="row in viewRows" :key="row.id">
                <td class="num cell-main">{{ row.taskNo }}</td>
                <td>{{ row.source }}</td>
                <td>{{ row.type }}</td>
                <td class="can-wrap col-basis">{{ row.basis }}</td>
                <td>{{ row.dept }}</td>
                <td>{{ row.coDept || '—' }}</td>
                <td class="can-wrap col-content">{{ row.content }}</td>
                <td>{{ row.reportWay }}</td>
                <td class="num">{{ row.dueDate }}</td>
                <td class="col-center">
                  <span v-if="row.progressDone === null" class="muted">未填报</span>
                  <span v-else :class="row.progressDone ? 'yes' : 'no'">{{ row.progressDone ? '是' : '否' }}</span>
                </td>
                <td class="col-center">
                  <span :class="row.finishTime ? 'yes' : 'no'">{{ row.finishTime ? '是' : '否' }}</span>
                </td>
                <td class="can-wrap col-detail">{{ row.progressDetail || '—' }}</td>
                <td>{{ row.checkStatus || '—' }}</td>
                <td>
                  <span class="light"><i class="dot" :class="lightClass(row.checkLight)" />{{ lightText(row) }}</span>
                </td>
              </tr>
            </template>
            <template v-else>
              <tr v-for="(row, index) in editor.tasks" :key="row.id ?? `${row.taskNo}-${index}`">
                <td class="num cell-main">{{ row.taskNo }}</td>
                <td>{{ row.source || '—' }}</td>
                <td>{{ row.type || '—' }}</td>
                <td class="can-wrap col-basis">{{ row.basis || '—' }}</td>
                <td>{{ row.dept || '—' }}</td>
                <td>{{ row.coDept || '—' }}</td>
                <td class="can-wrap col-content">{{ row.content || '—' }}</td>
                <td>{{ row.reportWay }}</td>
                <td class="num">{{ row.dueDate || '—' }}</td>
                <td class="col-right">
                  <div class="cell-actions">
                    <button type="button" class="link-btn" @click="openSub(index)">编辑</button>
                    <button type="button" class="link-btn is-danger" @click="removeSub(index)">删除</button>
                  </div>
                </td>
              </tr>
            </template>
            <tr v-if="!(readonly ? viewRows : editor.tasks).length" class="table-empty">
              <td :colspan="readonly ? 14 : 10">
                <Empty :styles="{ image: { display: 'none' } }">
                  <template #description>
                    <p class="empty-text">{{ loading ? '任务清单加载中…' : '还没有子任务' }}</p>
                    <p v-if="!readonly && !loading" class="muted">点下方「添加子任务」逐条录入</p>
                  </template>
                </Empty>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <button v-if="!readonly" type="button" class="add-row" @click="openSub(-1)">
        <PortalIcon name="plus" :size="14" /> 添加子任务
      </button>
    </div>

    <div class="ed-foot">
      <template v-if="readonly">
        <Button @click="emit('cancel')">返回</Button>
      </template>
      <template v-else>
        <Button @click="emit('cancel')">取消</Button>
        <Button :loading="saving" @click="submit(false)">存草稿</Button>
        <Button type="primary" :loading="saving" @click="submit(true)">提交</Button>
      </template>
    </div>

    <!-- 子任务加行：行内小录入，仍用弹窗 -->
    <Modal :open="subOpen" :width="820" wrap-class-name="task-modal-wrap" @cancel="subOpen = false">
      <template #title>
        <div class="modal-scope portal-scope ed-head">
          <h3>{{ subIndex >= 0 ? '编辑子任务' : '添加子任务' }}</h3>
          <span class="tag tag-blue">{{ subForm.taskNo || '编号待生成' }}</span>
        </div>
      </template>
      <div class="modal-scope portal-scope ed-body">
        <div class="ed-grid ed-grid--3">
          <label class="ed-field">
            <span class="field-label">任务编号</span>
            <input v-model="subForm.taskNo" class="input" readonly placeholder="按任务处室自动生成" />
          </label>
          <label class="ed-field">
            <span class="field-label">任务来源<em>*</em></span>
            <input v-model="subForm.source" class="input" />
          </label>
          <label class="ed-field">
            <span class="field-label">任务类型<em>*</em></span>
            <input v-model="subForm.type" class="input" />
          </label>
          <label class="ed-field ed-field--wide">
            <span class="field-label">依据支持<em>*</em></span>
            <input v-model="subForm.basis" class="input" />
          </label>
          <label class="ed-field">
            <span class="field-label">任务处室<em>*</em></span>
            <select v-model="subForm.dept" class="select" @change="refreshSubNo">
              <option value="">请选择</option>
              <optgroup v-for="group in deptGroups" :key="group.label" :label="group.label">
                <option v-for="item in group.items" :key="item.id" :value="item.name">{{ item.name }}</option>
              </optgroup>
            </select>
          </label>
          <label class="ed-field">
            <span class="field-label">配合处室</span>
            <select v-model="subForm.coDept" class="select">
              <option value="">无</option>
              <optgroup v-for="group in deptGroups" :key="group.label" :label="group.label">
                <option v-for="item in group.items" :key="item.id" :value="item.name">{{ item.name }}</option>
              </optgroup>
            </select>
          </label>
          <label class="ed-field">
            <span class="field-label">报告方式<em>*</em></span>
            <select v-model="subForm.reportWay" class="select">
              <option value="月报">月报</option>
              <option value="周报">周报</option>
            </select>
          </label>
          <label class="ed-field">
            <span class="field-label">任务完成时限<em>*</em></span>
            <input v-model="subForm.dueDate" type="date" class="input" />
          </label>
        </div>

        <label class="ed-field ed-field--full">
          <span class="field-label">任务内容<em>*</em></span>
          <textarea v-model="subForm.content" class="textarea" rows="2" />
        </label>
        <label class="ed-field ed-field--full">
          <span class="field-label">详细计划<em>*</em></span>
          <textarea v-model="subForm.plan" class="textarea" rows="2" />
        </label>

        <p v-if="subError" class="ed-error">{{ subError }}</p>
      </div>
      <template #footer>
        <div class="modal-scope portal-scope ed-foot">
          <Button @click="subOpen = false">取消</Button>
          <Button type="primary" @click="saveSub">确定</Button>
        </div>
      </template>
    </Modal>
  </div>
</template>

<style scoped>
.ed-head {
  display: flex;
  align-items: center;
  gap: 10px;
}
.ed-head h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--ink-1);
}
.ed-body {
  padding: 4px 2px 6px;
}
.ed-section {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 14px 0 10px;
  font-size: 13px;
  color: var(--ink-1);
}
.ed-section i {
  width: 3px;
  height: 13px;
  border-radius: 2px;
  background: var(--brand);
}
.ed-section:first-child {
  margin-top: 4px;
}
.ed-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 16px;
}
.ed-grid--3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.ed-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ed-field--wide {
  grid-column: span 2;
}
.ed-field--full {
  margin-top: 12px;
}
.field-label em {
  margin-left: 2px;
  color: var(--danger);
  font-style: normal;
}
.ed-table {
  border: 1px solid var(--line-soft);
  border-radius: 10px;
  max-height: 420px;
  overflow: auto;
}
.ed-table .table thead th {
  position: sticky;
  top: 0;
}
.col-basis {
  max-width: 180px;
  white-space: normal;
  color: var(--ink-3);
}
.col-content {
  max-width: 220px;
  white-space: normal;
}
.col-detail {
  max-width: 200px;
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
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.dot--yellow {
  background: var(--warn);
}
.link-btn.is-danger {
  color: var(--danger);
}
.add-row {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  height: 34px;
  padding: 0 14px;
  border-radius: 8px;
  border: 1px dashed var(--brand-200);
  background: var(--brand-50);
  color: var(--brand-700);
  font-size: 13px;
  font-weight: 500;
}
.add-row:hover {
  border-color: var(--brand-400);
  background: #e9f1fe;
}
.ed-error {
  margin-top: 10px;
  font-size: 13px;
  color: var(--danger);
}
/* 弹窗内容被 teleport 到 body，用 .portal-scope 包一层把设计令牌带进去；
   这一层只作为令牌作用域，不承担视觉，所以底色透明、无内边距 */
.modal-scope {
  background: transparent;
  padding: 0;
}
.ed-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 16px;
  margin-top: 16px;
  border-top: 1px solid var(--line-soft);
}
</style>
