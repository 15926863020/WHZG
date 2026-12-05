/**
 * 任务清单模块领域模型。
 *
 * 口径见《任务清单 — 设计确认稿 v3》：
 * - **任务清单（督办）** 是局办一次下发的一整张清单（t_list），状态由任务聚合，不可手工改
 * - **任务（子任务）** 是清单里派给某个处室的一条具体工作（t_task），状态只看自己
 * - **进展** 是任务处室按周报/月报周期提交的填报（t_progress），同周期仅一条 is_current
 * - **督办记录** 是督办人对整张清单发起的督办（t_supervise），条数即督办次数
 */

export type DeptType = '局机关' | '直属单位';

export interface Dept {
  id: string;
  name: string;
  /** 编号用的处室缩写，如 JBGS */
  abbr: string;
  type: DeptType;
  /** 字典顺序，用于展示排序 */
  sort: number;
}

/** 任务（子任务）4 态 */
export type TaskStatus = '待确认' | '进行中' | '逾期' | '已完结';

/** 督办（任务清单）4 态，由任务聚合 */
export type ListStatus = '草稿' | '进行中' | '逾期' | '已完结';

/** 报告方式：周报每周一重置、月报每月 1 日重置 */
export type ReportWay = '周报' | '月报';

export type CheckStatus = '待核查' | '已核查';

/** 核查评价红黄绿灯，默认空 */
export type CheckLight = '' | '红灯' | '黄灯' | '绿灯';

/** 督办记录（t_supervise） */
export interface SuperviseRecord {
  id: string;
  listId: string;
  supervisor: string;
  content: string;
  time: string;
}

/** 进展填报记录（t_progress） */
export interface TaskProgress {
  id: string;
  taskId: string;
  periodType: ReportWay;
  /** 周期标识：月报 2026-12，周报 2026-12-W2 */
  periodKey: string;
  isDone: boolean;
  isFinish: boolean;
  detail: string;
  checkStatus: CheckStatus;
  checkLight: CheckLight;
  reporter: string;
  reportTime: string;
  /** 同周期仅一条为 true，其余为历史存档 */
  isCurrent: boolean;
  version: number;
}

/** 任务（t_task） */
export interface TaskRow {
  id: string;
  taskNo: string;
  listId: string;
  /** 任务来源 */
  source: string;
  /** 任务类型 */
  type: string;
  /** 依据支持 */
  basis: string;
  /** 任务处室 */
  dept: string;
  /** 配合处室，可为空 */
  coDept: string;
  /** 任务内容 */
  content: string;
  /** 详细计划 */
  plan: string;
  reportWay: ReportWay;
  /** 任务完成时限 YYYY-MM-DD */
  dueDate: string;
  createTime: string;
  /** 确认任务时写入的开始任务时间 */
  confirmTime: string | null;
  /** 标记完结时写入 */
  finishTime: string | null;
  /** 软删除 */
  deleted: boolean;
}

/** 任务清单（t_list） */
export interface TaskListRow {
  id: string;
  listNo: string;
  name: string;
  /** 发起处室 */
  fromDept: string;
  /** 提交下发时间，草稿为 null */
  submitTime: string | null;
  createTime: string;
}

/** 任务清单列表行：带派生的督办状态与计数 */
export interface TaskListSummary extends TaskListRow {
  /** 督办状态，由任务聚合 */
  superviseStatus: ListStatus;
  taskCount: number;
  doneCount: number;
  overdueCount: number;
  /** 督办次数（t_supervise 条数） */
  superviseCount: number;
}

/** 任务明细行：列表/看板/进展填报共用 */
export interface TaskDetailRow extends TaskRow {
  /** 任务状态 */
  status: TaskStatus;
  listNo: string;
  listName: string;
  /** 所属清单的督办状态（进展填报「督办情况」列展示这个） */
  listStatus: ListStatus;
  superviseCount: number;
  /** 当期进展（无当期记录时为 null） */
  progressDone: boolean | null;
  progressFinish: boolean | null;
  progressDetail: string;
  checkStatus: CheckStatus | '';
  checkLight: CheckLight;
  reporter: string;
  reportTime: string;
  /** 超期天数，未超期为 0 */
  overdueDays: number;
}

/** 计划填报提交体：主任务 + 多条子任务 */
export interface TaskDraft {
  id?: string;
  taskNo: string;
  source: string;
  type: string;
  basis: string;
  dept: string;
  coDept: string;
  content: string;
  plan: string;
  reportWay: ReportWay;
  dueDate: string;
}

export interface TaskListDraft {
  id?: string;
  listNo: string;
  name: string;
  fromDept: string;
  tasks: TaskDraft[];
}

/** 列表/看板筛选 */
export interface TaskQuery {
  year?: string;
  source?: string;
  dept?: string;
  type?: string;
  status?: string;
  checkStatus?: string;
  reportWay?: string;
  keyword?: string;
  pageNum?: number;
  pageSize?: number;
}

/* ---------- 统计分析 ---------- */

export interface MonthKpi {
  /** 本月应报总数 */
  shouldReport: number;
  /** 本月已填报数 */
  reported: number;
  /** 填报完成率 % */
  reportRate: number;
  /** 本月漏报总数 */
  missReport: number;
  /** 本月应完成任务数 */
  shouldFinish: number;
  /** 本月实际完成数 */
  finished: number;
  /** 本月提前完结数：本月完结且完结日期早于完成时限 */
  finishEarly: number;
  /** 本月完成率 % */
  finishRate: number;
  /** 待确认任务数（存量） */
  pendingConfirm: number;
  /** 本月新增总数 */
  newCount: number;
}

export interface MonthMonitor {
  /** 逾期任务数：本月内新进入逾期 */
  overdueNew: number;
  /** 逾期任务总数：当前存量 */
  overdueTotal: number;
  /** 核查任务数：待核查的进展条数 */
  pendingCheck: number;
  /** 逾期责任处室 */
  overdueDepts: string[];
  /** 连续两月逾期处室 */
  twoMonthDepts: string[];
  /** 督办 ≥2 次处室 */
  superviseDepts: string[];
}

export interface NameValue {
  name: string;
  value: number;
}

export interface DeptBar {
  name: string;
  total: number;
  done: number;
}

export interface MonthStat {
  month: string;
  kpi: MonthKpi;
  monitor: MonthMonitor;
  statusDist: NameValue[];
  deptBars: DeptBar[];
}

export interface DeptRank extends DeptBar {
  /** 完成率 % */
  rate: number;
}

export interface YearKpi {
  total: number;
  shouldFinish: number;
  finished: number;
  finishRate: number;
  overdue: number;
  /** 平均办结时长（天） */
  avgDays: number;
}

export interface TrendPoint {
  month: string;
  shouldReport: number;
  reported: number;
  finished: number;
}

export interface YearStat {
  year: string;
  kpi: YearKpi;
  deptRank: DeptRank[];
  typeDist: NameValue[];
  sourceDist: NameValue[];
  trend: TrendPoint[];
}

/** 统计口径说明（「下载模板」用） */
export interface StatTemplateRow {
  code: string;
  name: string;
  unit: string;
  rule: string;
}
