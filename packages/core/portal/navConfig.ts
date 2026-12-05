/**
 * 门户顶栏导航的**版式配置**。
 *
 * 只描述「哪些路由上顶栏、在左半边还是右半边、一级菜单叫什么」这些**呈现规则**，
 * 不描述权限：菜单是否存在、能不能进，一律由 JeeSite 的菜单与路由（`/a/menuRoute`
 * → permission store → `getMenus()`）决定——后端把菜单摘掉或改名，顶栏会自动跟着变。
 *
 * 一级菜单名沿用源门户（「工作台」「数据目录」），JeeSite 菜单名是页面名
 * （「工作台首页」「资源目录」），两者是层级关系，不冲突。
 * 图标在这里按源门户自绘图标名固定：后台菜单用的是 JeeSite `icon-*` 口径，
 * 两套图标命名空间不通用，所以门户顶栏不取菜单的 meta.icon。
 */
export interface PortalNavConfig {
  /** 对应 JeeSite 菜单里的路由路径，找不到即不渲染 */
  path: string;
  /** 顶栏一级菜单名（源门户口径） */
  title: string;
  /** 品牌板左侧还是右侧，源门户为「左 2 右 2 + 后台管理」 */
  side: 'left' | 'right';
  /** 门户顶栏图标（portal/components/icons.ts 的自绘图标名） */
  icon: string;
  /** 区级普通用户是否可见（源门户区级用户顶栏只有「应用入口」） */
  districtVisible?: boolean;
}

export const PORTAL_NAV_CONFIG: PortalNavConfig[] = [
  { path: '/workbench', title: '工作台', side: 'left', icon: 'home' },
  { path: '/map', title: '一张图', side: 'left', icon: 'map' },
  { path: '/catalog', title: '数据目录', side: 'right', icon: 'database' },
  { path: '/apps', title: '应用入口', side: 'right', icon: 'apps', districtVisible: true },
];

/** 后台管理入口：JeeSite 系统管理分组，菜单里存在才显示（权限门槛仍由 JeeSite 菜单决定） */
export const PORTAL_ADMIN_PATH = '/sys';

/**
 * 后台管理实际落地地址：门户本身不承载后台页面，点「后台管理」直接开已上线的管理系统。
 * 与源门户一致用新窗口打开，避免把用户端门户替换掉。
 */
export const PORTAL_ADMIN_URL = 'http://192.168.100.43:8706/home/sys/office/index';

/** 走门户布局（顶栏一体化）的路由前缀；其余路由仍用基座默认布局（侧边栏 + 多页签） */
export const PORTAL_ROUTE_PREFIXES = [
  '/workbench',
  '/dashboard',
  '/map',
  '/catalog',
  '/apps',
  '/ai',
  '/search',
  '/messages',
  '/profile',
];

export function isPortalRoute(path: string) {
  if (!path) return false;
  return PORTAL_ROUTE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

/**
 * 自带顶栏的**独立页签**路由前缀。
 *
 * 这类模块（目前是任务清单 `/task`）由工作台快捷入口 `window.open` 新开浏览器页签进入，
 * 页签内顶部菜单是这个模块自己的四个功能页，因此外层不套门户顶栏、也不套后台侧边栏。
 */
export const STANDALONE_APP_PREFIXES = ['/task'];

export function isStandaloneAppRoute(path: string) {
  if (!path) return false;
  return STANDALONE_APP_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

/** 用于顶栏高亮：取路径首段 */
export function topSegment(path: string) {
  const seg = path.split('/').filter(Boolean)[0] ?? '';
  return seg ? `/${seg}` : '/';
}
