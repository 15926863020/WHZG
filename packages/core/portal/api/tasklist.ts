import { portalRequest } from './request';
import type { PageResult } from '@jeesite/core/portal/types/domain';
import type {
  CheckLight,
  Dept,
  MonthStat,
  StatTemplateRow,
  TaskDetailRow,
  TaskListDraft,
  TaskListSummary,
  TaskProgress,
  TaskQuery,
  YearStat,
} from '@jeesite/core/portal/types/tasklist';

/* ---- 处室字典 ---- */
export function fetchDepts() {
  return portalRequest<Dept[]>('/tasklist/depts');
}

/** 来源、类型、年度下拉选项（枚举由后端下发，页面不写死） */
export function fetchTaskOptions() {
  return portalRequest<{ sources: string[]; types: string[]; years: string[] }>('/tasklist/options');
}

/** 新建时的编号预览：主任务编号 + 子任务编号 */
export function fetchTaskNumbers(dept: string) {
  return portalRequest<{ listNo: string; taskNo: string }>('/tasklist/number', { params: { dept } });
}

/* ---- 任务清单（督办） ---- */
export function fetchTaskLists() {
  return portalRequest<TaskListSummary[]>('/tasklist/lists');
}

export function fetchTaskListDetail(id: string) {
  return portalRequest<
    TaskListSummary & {
      tasks: TaskDetailRow[];
      supervises: { id: string; listId: string; supervisor: string; content: string; time: string }[];
    }
  >(`/tasklist/lists/${id}`);
}

export function saveTaskList(draft: TaskListDraft, submit: boolean) {
  return portalRequest<{ id: string; listNo: string; superviseStatus: string }>('/tasklist/lists', {
    method: 'POST',
    body: { ...draft, submit } as unknown as Record<string, unknown>,
  });
}

export function removeTaskList(id: string) {
  return portalRequest<{ ok: boolean }>(`/tasklist/lists/${id}`, { method: 'DELETE' });
}

export function superviseTaskList(id: string, content: string) {
  return portalRequest<{ superviseCount: number }>(`/tasklist/lists/${id}/supervise`, {
    method: 'POST',
    body: { content },
  });
}

/* ---- 任务 ---- */
export function fetchTasks(query: TaskQuery = {}) {
  return portalRequest<PageResult<TaskDetailRow>>('/tasklist/tasks', {
    params: {
      year: query.year ?? '',
      source: query.source ?? '',
      dept: query.dept ?? '',
      type: query.type ?? '',
      status: query.status ?? '',
      checkStatus: query.checkStatus ?? '',
      reportWay: query.reportWay ?? '',
      keyword: query.keyword ?? '',
      pageNum: query.pageNum ?? 1,
      pageSize: query.pageSize ?? 10,
    },
  });
}

/** 单条任务详情（任务清单 / 进展填报点编号进入） */
export function fetchTaskDetail(taskId: string) {
  return portalRequest<TaskDetailRow>(`/tasklist/tasks/${taskId}`);
}

export function fetchTaskProgress(taskId: string) {
  return portalRequest<{ reportWay: string; rows: TaskProgress[] }>(`/tasklist/tasks/${taskId}/progress`);
}

export function confirmTask(taskId: string) {
  return portalRequest<TaskDetailRow>(`/tasklist/tasks/${taskId}/confirm`, { method: 'POST' });
}

export function submitProgress(
  taskId: string,
  payload: { isDone: boolean; isFinish: boolean; detail: string; periodKey?: string },
) {
  return portalRequest<TaskDetailRow>(`/tasklist/tasks/${taskId}/progress`, {
    method: 'POST',
    body: payload,
  });
}

export function checkTaskProgress(taskId: string, checkLight: CheckLight) {
  return portalRequest<TaskDetailRow>(`/tasklist/tasks/${taskId}/check`, {
    method: 'POST',
    body: { checkLight },
  });
}

/* ---- 统计分析 ---- */
export function fetchMonthStat(filter: { year: string; month: string; dept?: string; type?: string; reportWay?: string }) {
  return portalRequest<MonthStat>('/tasklist/stat/monthly', { params: { ...filter } });
}

export function fetchYearStat(filter: { year: string; dept?: string; type?: string }) {
  return portalRequest<YearStat>('/tasklist/stat/yearly', { params: { ...filter } });
}

export function fetchStatTemplate() {
  return portalRequest<StatTemplateRow[]>('/tasklist/stat/template');
}
