/**
 * 门户菜单种子 → JeeSite 路由树。
 * 数据源：packages/core/portal/menu-seed.json，两层结构：
 * 1 个门户分组 + 6 个后台分组（component 为空 → JeeSite 用 LAYOUT 渲染成子菜单），
 * 组内 36 个末级页面：门户 13 页（与 web/src/router/menu.ts 逐项对应，
 * 已剔除「我的待办」「待阅详情」，补入 /profile）+ 后台 23 页
 * （JeeSite 原生 sys/job/msg/state 视图）。
 *
 * 后台 23 页的**分组口径与真实后端一致**（组织管理 / 权限管理 / 系统设置 /
 * 系统监控 / 消息推送 / 任务调度），不再是「系统管理」单一父节点下平铺；
 * 早期版本按平铺写，导致本地预览与真实后端登录后的侧边栏结构对不上。
 *
 * 仅用于 mock：GET /a/menuRoute 返回 MENU_TREE，由 permission store 走
 * transformObjToRoute → transformRouteToMenu 建路由与菜单。
 */
import type { AppRouteRecordRaw } from '@jeesite/core/router/types';

import seed from './menu-seed.json';

export type SeedRole = 'ALL' | 'MANAGE' | 'SUPER';

export interface SeedItem {
  menuName: string;
  menuHref: string;
  component: string;
  menuIcon: string;
  roles: SeedRole;
  hidden?: boolean;
  menuRemarks: string;
  menuUrl: string;
  menuTarget: string;
  /** 分组节点专用：点一级菜单时落到组内首页，避免停留在空白的分组根路径 */
  redirect?: string;
  children?: SeedItem[];
}

const groups = seed as SeedItem[];

function seedToRoute(i: SeedItem): AppRouteRecordRaw {
  const meta: Record<string, unknown> = {
    title: i.menuName,
    icon: i.menuIcon,
    remarks: i.menuRemarks,
  };
  if (i.hidden) meta.hideMenu = true;
  if (i.menuUrl) meta.frameSrc = i.menuUrl;
  const route: Record<string, unknown> = {
    path: i.menuHref,
    name: i.menuHref.replace(/[/:]/g, '-').replace(/^-/, ''),
    component: i.component,
    meta,
  };
  if (i.children?.length) route.children = i.children.map(seedToRoute);
  if (i.redirect) route.redirect = i.redirect;
  return route as unknown as AppRouteRecordRaw;
}

export const MENU_TREE: AppRouteRecordRaw[] = groups.map(seedToRoute);

/** 摊平后的 36 个末级页面：可见性与计数一律按叶子算，不含分组节点 */
const LEAVES: SeedItem[] = groups.flatMap((g) => (g.children?.length ? g.children : [g]));

/** 门户原分层 → JeeSite 角色编码对应关系（仅作实现参考，真实授权在角色体系里配） */
const LAYER_MAP: Record<SeedRole, string[]> = {
  ALL: ['portal_user', 'portal_operator_city', 'portal_operator_district', 'portal_admin'],
  MANAGE: ['portal_operator_city', 'portal_operator_district', 'portal_admin'],
  SUPER: ['portal_admin'],
};

function hrefsFor(role: string) {
  return LEAVES.filter((i) => LAYER_MAP[i.roles].includes(role)).map((i) => i.menuHref);
}

export const MENU_VISIBILITY: Record<string, string[]> = {
  portal_user: hrefsFor('portal_user'),
  portal_operator_city: hrefsFor('portal_operator_city'),
  portal_operator_district: hrefsFor('portal_operator_district'),
  portal_admin: hrefsFor('portal_admin'),
};
