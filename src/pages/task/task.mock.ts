import type { DeptBar, DeptRank, MonthKpi, MonthMonitor, TaskDetailRow, YearKpi } from './types/tasklist'
/**
 * 任务清单模块 Mock 数据
 * 列表 / 详情 / 总览 / 督办榜全部复用 jeesite-web 的 task-db.ts（同数据、同算法、同排序），
 * 保证与 web 任务清单模块的口径与数值一致。接口接入后由 /tasklist/* 替换本文件。
 */
import {
  DEPTS,
  filterTasks as queryTasks,
  statMonthly,
  statYearly,
  superviseSummary,
  TASK_TYPE_OPTIONS,
  taskDetail,
  taskProgressHistory,
  yearOptions,
} from './task-db'

export type { TaskDetailRow, TaskProgress, TaskStatus } from './types/tasklist'

/* ---------- 任务清单列表 ---------- */

/** 移动端筛选四态：全部 / 已完结 / 进行中 / 超期未完结（沿用列表页截图） */
export const TASK_STATUS_TABS = ['全部', '已完结', '进行中', '超期未完结'] as const
export type TaskStatusTab = (typeof TASK_STATUS_TABS)[number]

/** 胶囊四态 → web 任务四态（web 用「逾期」，「超期未完结」是同一语义） */
const STATUS_OF_TAB: Record<TaskStatusTab, string> = {
  全部: '',
  已完结: '已完结',
  进行中: '进行中',
  超期未完结: '逾期',
}

export const TASK_YEARS = yearOptions()
export const TASK_MONTHS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12']

/* ---------- 统计口径：数据与算法直接复用 web（task-db.ts） ---------- */

/** 统计用筛选项：处室取 web 处室字典（局机关 + 直属单位共 40 个） */
export const STAT_DEPTS = ['全部处室', ...DEPTS.map(item => item.name)]
/** 任务类型：与 web 下拉同源 */
export const TASK_TYPES = ['全部', ...TASK_TYPE_OPTIONS]
/** 周期类型：与 web 下拉一致 */
export const TASK_REPORT_WAYS = ['全部', '月报', '周报']

/** 与 web pctText 一致：百分比统一保留 1 位小数 */
export function pctText(value: number) {
  return `${value.toFixed(1)}%`
}

export interface StatQuery {
  year: string
  /** 两位月份（01-12），年度统计不用 */
  month?: string
  dept: string
  type: string
  reportWay: string
}

/**
 * 转成 web 的统计筛选：处室「全部处室」→「全部」；
 * 月份必须在适配层补成 web 要求的 YYYY-MM（web 内部按 YYYY-MM 比较与取月末）
 */
function toDbQuery(query: StatQuery) {
  return {
    year: query.year,
    month: query.month ? `${query.year}-${query.month}` : undefined,
    dept: query.dept === '全部处室' ? '全部' : query.dept,
    type: query.type,
    reportWay: query.reportWay,
  }
}

/* ---------- 总览：月度统计 ---------- */

export interface MonthStat {
  /** 7 张 KPI 卡：应报数、已报数/率、提前完结数、应完结数、实际完结数/率、待确认数、新增数 */
  kpi: MonthKpi
  /** 月度重点监控：逾期任务数/总数、核查任务数、逾期责任处室、连续两月逾期处室、督办≥2次处室 */
  monitor: MonthMonitor
  /** 处室任务完成情况：total = 该处室任务数，done = 本月完成数，按处室字典顺序 */
  deptBars: DeptBar[]
}

export function getMonthStat(query: StatQuery): MonthStat {
  const stat = statMonthly(toDbQuery(query))
  return { kpi: stat.kpi, monitor: stat.monitor, deptBars: stat.deptBars }
}

/* ---------- 总览：年度统计 ---------- */

export interface YearStat {
  kpi: YearKpi
  /** 处室完成率排名：按完成率降序 */
  deptRank: DeptRank[]
}

export function getYearStat(query: StatQuery): YearStat {
  const stat = statYearly(toDbQuery(query))
  return { kpi: stat.kpi, deptRank: stat.deptRank }
}

/* ---------- 督办榜 ---------- */

export interface SuperviseUnit {
  name: string
  count: number
}

export interface SuperviseStat {
  /** 全局督办总数 */
  total: number
  /** 涉及单位数 */
  unitCount: number
  /** 各单位督办任务统计 */
  units: SuperviseUnit[]
}

/**
 * 督办榜不新增 web 页面，按 web 已有数据口径汇总：
 * - 各单位督办次数＝该处室所有任务所在清单的督办条数合计（同 web「督办≥2次处室」）
 * - 全局督办总数＝涉及清单的督办记录条数合计
 * - 涉及单位数＝督办次数大于 0 的处室数
 * - month 传「全部」时＝整年累计（与 web 同式），传具体月份＝该月督办记录下钻
 */
export function getSuperviseStat(year: string, month: string, dept = '全部处室'): SuperviseStat {
  return superviseSummary({
    year,
    month: month && month !== '全部' ? `${year}-${month}` : undefined,
    dept: dept === '全部处室' ? '全部' : dept,
  })
}

/** 督办榜月份选项：默认「全部」＝与 web「督办≥2次处室」整年口径一致 */
export const SUPERVISE_MONTHS = ['全部', ...TASK_MONTHS]

/* ---------- 列表 / 详情 ---------- */

export interface TaskFilter {
  keyword: string
  year: string
  month: string
  dept: string
  status: TaskStatusTab
}

/**
 * 任务列表：筛选与排序直接复用 web（task-db.ts）。
 * 月份不参与过滤：web 列表只按任务年度筛，日期列是完成时限，可能与所选月份不同。
 */
export function filterTasks(filter: TaskFilter): TaskDetailRow[] {
  return queryTasks({
    keyword: filter.keyword,
    year: filter.year,
    dept: filter.dept === '全部处室' ? undefined : filter.dept,
    status: STATUS_OF_TAB[filter.status] || undefined,
  })
}

/** 单条任务详情：与 web 任务详情页同字段、同派生口径 */
export function getTaskDetail(taskId: string) {
  return taskDetail(taskId)
}

/** 任务进展填报记录（含历史版本），按周期倒序 */
export function getTaskProgressHistory(taskId: string) {
  return taskProgressHistory(taskId)
}
