import { portalRequest } from './request'
import type { LoginResult, UserInfo } from '@jeesite/core/portal/types/domain'

export interface LoginParams {
  /** 登录账号，即手机号 */
  account: string
  password: string
}

export function login(params: LoginParams) {
  return portalRequest<LoginResult>('/auth/login', { method: 'POST', body: { ...params } })
}

export function logout() {
  return portalRequest<null>('/auth/logout', { method: 'POST' })
}

export interface ChangePasswordParams {
  account: string
  oldPassword: string
  newPassword: string
}

export function changePassword(params: ChangePasswordParams) {
  return portalRequest<null>('/auth/password', { method: 'POST', body: { ...params } })
}

export interface ResetPasswordParams {
  account: string
  /** 短信验证码（演示环境为 888888） */
  code: string
  newPassword: string
}

/** 忘记原密码：手机短信验证码重置 */
export function resetPassword(params: ResetPasswordParams) {
  return portalRequest<null>('/auth/reset-password', { method: 'POST', body: { ...params } })
}

/** 个人资料：所属单位、部门、岗位等 */
export function fetchProfile(userId: string) {
  return portalRequest<UserInfo>('/auth/profile', { params: { userId } })
}

export interface DemoAccount {
  account: string
  name: string
  role: string
  roleName: string
  password: string
}

/** 演示账号：登录页「一键填入」用 */
export function fetchDemoAccounts() {
  return portalRequest<DemoAccount[]>('/auth/demo-accounts')
}
