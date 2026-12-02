import type { InternalAxiosRequestConfig } from 'axios';

import { MENU_TREE } from '@jeesite/core/portal/menu-seed';

/** `/a/login`、`/a/index` 共用的登录态返回体（结构与 JeeSite 后端一致） */
export const mockLoginResult = {
  result: 'true',
  message: 'ok',
  sessionid: 'mock-session',
  isValidCodeLogin: false,
  demoMode: false,
  useCorpModel: false,
  currentCorpCode: 'portal',
  currentCorpName: '数字住更统一门户',
  modifyPasswordTip: '',
  modifyPasswordMsg: '',
  msgEnabled: false,
  sysCode: 'default',
  roleCode: 'portal_user',
  postCode: '',
  title: '数字住更综合管理平台',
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
    userCode: 'mock',
    loginCode: 'mock',
    userName: '演示用户',
    avatarUrl: '',
    homePath: '/workbench',
  },
};

export const authMockHandlers: Record<string, (config: InternalAxiosRequestConfig) => unknown> = {
  'POST /a/login': () => mockLoginResult,
  'GET /a/index': () => mockLoginResult,
  'GET /a/authInfo': () => ({ stringPermissions: [], roles: ['portal_user'] }),
  'GET /a/logout': () => ({ result: 'true', message: 'ok' }),
  // 菜单由种子给定，不按角色过滤：菜单可见性由前端菜单渲染层与 JeeSite 角色体系共同约束
  'GET /a/menuRoute': () => MENU_TREE,
};
