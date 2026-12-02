import { portalRequest } from './request'
import type { CatalogNavItem, CatalogResource } from '@jeesite/core/portal/types/domain'

/** 数据目录左侧分类导航（含各项计数） */
export function fetchCatalogNav() {
  return portalRequest<CatalogNavItem[]>('/catalog/nav')
}

/** 数据资源全量列表，分类 / 类型 / 关键词筛选在页面端即时完成 */
export function fetchCatalogResources() {
  return portalRequest<CatalogResource[]>('/catalog/resources')
}
