/**
 * 任务清单模块的共用常量与工具。
 * 四个页面共用：页签定义、状态配色、CSV 导出、月份选项。
 */
import type { CheckLight, ListStatus, TaskStatus } from '@jeesite/core/portal/types/tasklist';

export interface TaskTabItem {
  key: string;
  label: string;
  path: string;
  icon: string;
}

/** 页签内四个菜单：任务清单 / 计划填报 / 进展填报 / 统计分析
 *  路由挂在 `/task` 下，由 `views/portal/tasklist/layout.vue` 作为独立页签外壳渲染 */
export const TASK_TABS: TaskTabItem[] = [
  { key: 'list', label: '任务清单', path: '/task/list', icon: 'list' },
  { key: 'plan', label: '计划填报', path: '/task/plan', icon: 'clipboard' },
  { key: 'progress', label: '进展填报', path: '/task/progress', icon: 'edit' },
  { key: 'stat', label: '统计分析', path: '/task/stat', icon: 'chart' },
];

/** 任务状态 → 门户标签配色 */
export const TASK_STATUS_TONE: Record<TaskStatus, string> = {
  待确认: 'tag-grey',
  进行中: 'tag-blue',
  逾期: 'tag-red',
  已完结: 'tag-green',
};

/** 督办状态 → 门户标签配色 */
export const LIST_STATUS_TONE: Record<ListStatus, string> = {
  草稿: 'tag-grey',
  进行中: 'tag-blue',
  逾期: 'tag-red',
  已完结: 'tag-green',
};

/** 红黄绿灯 → 圆点配色（黄色门户未内置，页内补一条规则） */
export const LIGHT_TONE: Record<string, string> = {
  红灯: 'dot--red',
  黄灯: 'dot--yellow',
  绿灯: 'dot--green',
};

export function lightClass(light: CheckLight) {
  return LIGHT_TONE[light] || 'dot--grey';
}

/** 百分比展示 */
export function pctText(value: number) {
  return `${value.toFixed(1)}%`;
}

export function pad2(value: number) {
  return String(value).padStart(2, '0');
}

/** 月份选项：给定年度的 1-12 月 */
export function monthOptions(year: string) {
  return Array.from({ length: 12 }, (_, index) => {
    const month = `${year}-${pad2(index + 1)}`;
    return { value: month, label: `${index + 1} 月` };
  });
}

/** 导出 CSV（带 BOM，Excel 直接打开不乱码） */
export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (value: string | number) => {
    const text = String(value ?? '');
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const content = [headers, ...rows].map((row) => row.map(escape).join(',')).join('\r\n');
  const blob = new Blob([`\ufeff${content}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/** 当期周期标识：月报取月份，周报取当月第 4 周（演示口径） */
export function currentPeriodKey(month: string, reportWay: string) {
  return reportWay === '月报' ? month : `${month}-W4`;
}
