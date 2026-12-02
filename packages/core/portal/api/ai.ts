import { portalRequest } from './request'
import type { AiCase, AiDoc } from '@jeesite/core/portal/types/domain'

export interface AiCaseQuery {
  category?: string
  keyword?: string
}

/** AI 场景案例列表 */
export function fetchAiCases(query: AiCaseQuery = {}) {
  return portalRequest<AiCase[]>('/ai/scenes', {
    params: { category: query.category ?? '', keyword: query.keyword ?? '' },
  })
}

/** AI 场景案例详情 */
export function fetchAiCase(id: string) {
  return portalRequest<AiCase>(`/ai/scenes/${id}`)
}

/** AI 助手预置知识库文档 */
export function fetchAiDocs() {
  return portalRequest<AiDoc[]>('/ai/knowledge')
}
