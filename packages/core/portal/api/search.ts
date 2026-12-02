import { portalRequest } from './request'
import type { SearchResult } from '@jeesite/core/portal/types/domain'

export type SearchScope = 'all' | 'data' | 'news' | 'app' | 'ai'

export function fetchSearch(keyword: string, scope: SearchScope = 'all') {
  return portalRequest<SearchResult>('/search', { params: { keyword, scope } })
}
