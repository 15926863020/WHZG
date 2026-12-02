/**
 * 门户菜单种子 → JeeSite 路由树。
 * 数据源：packages/core/portal/menu-seed.json（逐项抄自 web/src/router/menu.ts，
 * 已剔除「我的待办」「待阅详情」两项，补入 /profile）。
 * 仅用于 mock：GET /a/menuRoute 返回 MENU_TREE，由 permission store 走
 * transformObjToRoute → transformRouteToMenu 建路由与侧边栏。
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
}

const items = seed as SeedItem[];

export const MENU_TREE: AppRouteRecordRaw[] = items.map((i) => {
  const meta: Record<string, unknown> = {
    title: i.menuName,
    icon: i.menuIcon,
    remarks: i.menuRemarks,
  };
  if (i.hidden) meta.hideMenu = true;
  if (i.menuUrl) meta.frameSrc = i.menuUrl;
  return {
    path: i.menuHref,
    name: i.menuHref.replace(/[/:]/g, '-').replace(/^-/, ''),
    component: i.component,
    meta,
  };
}) as unknown as AppRouteRecordRaw[];

/** 门户原分层 → JeeSite 角色编码对应关系（仅作实现参考，真实授权在角色体系里配） */
const LAYER_MAP: Record<SeedRole, string[]> = {
  ALL: ['portal_user', 'portal_operator_city', 'portal_operator_district', 'portal_admin'],
  MANAGE: ['portal_operator_city', 'portal_operator_district', 'portal_admin'],
  SUPER: ['portal_admin'],
};

function hrefsFor(role: string) {
  return items.filter((i) => LAYER_MAP[i.roles].includes(role)).map((i) => i.menuHref);
}

export const MENU_VISIBILITY: Record<string, string[]> = {
  portal_user: hrefsFor('portal_user'),
  portal_operator_city: hrefsFor('portal_operator_city'),
  portal_operator_district: hrefsFor('portal_operator_district'),
  portal_admin: hrefsFor('portal_admin'),
};
