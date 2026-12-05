import { portalRequest } from './request';
import type {
  FavoriteCatalogGroup,
  MeetingSchedule,
  WorkbenchOverview,
  WorkbenchTodos,
} from '@jeesite/core/portal/types/domain';

export function fetchWorkbenchOverview() {
  return portalRequest<WorkbenchOverview>('/workbench/overview');
}

/** 工作台待办统计：任务清单待办、应用系统待办、待核查进展、未读消息 */
export function fetchWorkbenchTodos() {
  return portalRequest<WorkbenchTodos>('/workbench/todos');
}

/** 我的数据：按收藏目录 key 返回分组后的数据目录 */
export function fetchFavoriteCatalogs(keys: string[]) {
  return portalRequest<{ total: number; groups: FavoriteCatalogGroup[] }>('/workbench/favorites', {
    params: { keys: keys.join(',') },
  });
}

/** 会议日程：指定日期（默认当天）的已预定会议，按会议室正序分组 */
export function fetchMeetingSchedule(date?: string) {
  return portalRequest<MeetingSchedule>('/workbench/meetings', {
    params: date ? { date } : {},
  });
}
