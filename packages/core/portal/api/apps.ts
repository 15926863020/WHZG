import { portalRequest } from './request'
import type { AppItem } from '@jeesite/core/portal/types/domain'

export interface AppQuery {
  category?: string
  keyword?: string
}

export function fetchApps(query: AppQuery = {}) {
  return portalRequest<AppItem[]>('/apps', {
    params: { category: query.category ?? '', keyword: query.keyword ?? '' },
  })
}
