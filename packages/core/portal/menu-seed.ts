/**
 * 门户菜单种子 → JeeSite 路由树。
 * 数据源：packages/core/portal/menu-seed.json，**与主分支完全同构的三层结构**：
 *
 * - 顶栏一级「系统管理 `/sys`」（component 为 /portal/common/pass-through，
 *   JeeSite 用 LAYOUT 渲染）→ 其下 6 个分组 → 组内 27 个末级页面。
 * - 顶栏一级「门户 `/portal`」标记为 hidden（**后台顶栏不出现「门户」菜单**，
 *   用户点 logo 名称回用户端）；其下门户页面仍注册为路由，
 *   由 PortalLayout 的顶栏消费。
 * - 另有「任务清单 `/task`」一组 hidden 路由（任务清单 / 计划填报 / 进展填报 / 统计分析）：
 *   由工作台快捷入口 `window.open` 新开浏览器页签进入，外层用 TaskAppLayout，
 *   页签内顶部菜单即这四页（见 navConfig 的 STANDALONE_APP_PREFIXES）。
 *
 * 6 个分组 = 主分支真实后端下发的 **5 个一级菜单**（组织管理 / 权限管理 /
 * 系统设置 / 系统监控 / 消息推送，2026-12-03 用 system 账号登录
 * GET /mh/a/menuRoute 抓取核对）+ 门户侧新增的「门户管理」（数据目录配置、
 * 数据源接入、数据申请审批、应用授权、应用分类、首页模块配置 6 页）。
 * 图标一律用主分支的 `icon-*` / `fa fa-*` 口径，交给基座 Icon 组件渲染；
 * 门户顶栏的 4 个自绘图标改由 navConfig 固定，避免两套命名空间串味。
 *
 * 口径说明：早期版本把后台 23 页平铺在单一父节点下、后又把 6 组直接提到顶栏，
 * 都与真实后端「顶栏一个系统管理 + 左侧分组折叠树」对不上；现按后端同口径收敛，
 * 且不再单列「任务调度」（后端把作业监控放在系统监控组内）。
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

/** 摊平后的末级页面：可见性与计数一律按叶子算，不含分组节点（现在是三层树） */
function collectLeaves(items: SeedItem[], acc: SeedItem[] = []): SeedItem[] {
  items.forEach((item) => {
    if (item.children?.length) collectLeaves(item.children, acc);
    else acc.push(item);
  });
  return acc;
}
const LEAVES: SeedItem[] = collectLeaves(groups);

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
