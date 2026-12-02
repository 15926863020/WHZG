import { portalRequest } from './request'
import type { PageResult } from '@jeesite/core/portal/types/domain'
import type { NewsItem } from '@jeesite/core/portal/types/domain'

export interface NewsQuery {
  category?: string
  keyword?: string
  pageNum?: number
  pageSize?: number
}

export function fetchNews(query: NewsQuery = {}) {
  return portalRequest<PageResult<NewsItem>>('/news', {
    params: {
      category: query.category ?? '',
      keyword: query.keyword ?? '',
      pageNum: query.pageNum ?? 1,
      pageSize: query.pageSize ?? 10,
    },
  })
}

export function fetchNewsDetail(id: string) {
  return portalRequest<NewsItem>(`/news/${id}`)
}
