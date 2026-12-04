import type { InternalAxiosRequestConfig } from 'axios';

import { MENU_TREE } from '@jeesite/core/portal/menu-seed';
import { getToken } from '@jeesite/core/utils/auth';

/** `/a/login`、`/a/index` 共用的登录态返回体（结构与 JeeSite 后端一致） */
export const mockLoginResult = {
  result: 'true',
  message: 'ok',
  sessionid: 'mock-session',
  isValidCodeLogin: false,
  demoMode: false,
  useCorpModel: false,
  currentCorpCode: 'portal',
  currentCorpName: '数智住更统一门户',
  modifyPasswordTip: '',
  modifyPasswordMsg: '',
  msgEnabled: false,
  sysCode: 'default',
  roleCode: 'portal_user',
  postCode: '',
  title: '数智住更综合管理平台',
  company: '武汉市住房和城市更新局',
  version: '1.0.0',
  year: '2026',
  lang: 'zh_CN',
  postRolePermi: false,
  switchOffice: false,
  officeCode: '',
  officeName: '',
  desktopUrl: '/workbench',
  roleList: [{ roleCode: 'portal_user', roleName: '市级用户' }],
  postList: [],
  user: {
    // 与门户演示数据同一身份（U-0001 王建国）：个人中心 /auth/profile?userId=U-0001 才能取到部门、岗位
    userCode: 'U-0001',
    loginCode: '13800000001',
    userName: '王建国',
    avatarUrl: '',
    homePath: '/workbench',
  },
};

/** 未登录时的 `/a/index` 返回：不带 sessionid / user，仅提供登录页所需的页面配置 */
export const mockGuestResult = {
  result: 'false',
  message: '',
  isValidCodeLogin: false,
  demoMode: mockLoginResult.demoMode,
  useCorpModel: mockLoginResult.useCorpModel,
  modifyPasswordTip: '',
  modifyPasswordMsg: '',
  msgEnabled: false,
  sysCode: mockLoginResult.sysCode,
  roleCode: '',
  postCode: '',
  title: mockLoginResult.title,
  company: mockLoginResult.company,
  version: mockLoginResult.version,
  year: mockLoginResult.year,
  postRolePermi: false,
  switchOffice: false,
  officeCode: '',
  officeName: '',
};

export const authMockHandlers: Record<string, (config: InternalAxiosRequestConfig) => unknown> = {
  'POST /a/login': () => mockLoginResult,
  // LoginForm.onMounted 会先请求 /a/index 探测登录态：未登录时不能返回 result:'true'，
  // 否则登录页会被自动登录短路；同时要带上页面配置字段供 initPageCache 使用
  'GET /a/index': () => (getToken() ? mockLoginResult : mockGuestResult),
  'GET /a/authInfo': () => ({ stringPermissions: [], roles: ['portal_user'] }),
  'GET /a/logout': () => ({ result: 'true', message: 'ok' }),
  // 菜单由种子给定，不按角色过滤：菜单可见性由前端菜单渲染层与 JeeSite 角色体系共同约束
  // 必须返回副本：transformObjToRoute 会就地改写 component（字符串 → 组件），
  // 复用同一份 MENU_TREE 会在第二次建路由时抛 component.toUpperCase is not a function
  'GET /a/menuRoute': () => JSON.parse(JSON.stringify(MENU_TREE)),
};
