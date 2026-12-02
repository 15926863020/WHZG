import { portalRequest } from './request';
import type {
  FavoriteCatalogGroup,
  MeetingSchedule,
  WorkbenchOverview,
} from '@jeesite/core/portal/types/domain';

export function fetchWorkbenchOverview() {
  return portalRequest<WorkbenchOverview>('/workbench/overview');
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
