import { portalRequest } from './request'
import type { DashboardData } from '@jeesite/core/portal/types/domain'

export function fetchDashboard() {
  return portalRequest<DashboardData>('/dashboard')
}
