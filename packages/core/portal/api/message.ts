import { portalRequest } from './request'
import type { PageResult } from '@jeesite/core/portal/types/domain'
import type { MessageItem } from '@jeesite/core/portal/types/domain'

export interface MessageQuery {
  type?: string
  keyword?: string
  unreadOnly?: boolean
  pageNum?: number
  pageSize?: number
}

export function fetchMessages(query: MessageQuery = {}) {
  return portalRequest<PageResult<MessageItem>>('/messages', {
    params: {
      type: query.type ?? '',
      keyword: query.keyword ?? '',
      unreadOnly: query.unreadOnly ?? false,
      pageNum: query.pageNum ?? 1,
      pageSize: query.pageSize ?? 10,
    },
  })
}

export function getUnreadCount() {
  return portalRequest<number>('/messages/unread-count')
}

export function markMessageRead(id: string) {
  return portalRequest<{ unread: number }>(`/messages/${id}/read`, { method: 'POST' })
}

export function readAllMessages() {
  return portalRequest<{ unread: number }>('/messages/read-all', { method: 'POST' })
}
