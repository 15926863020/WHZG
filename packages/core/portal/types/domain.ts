/**
 * 领域模型：接口层、Mock 层、视图层共用同一份类型，避免三处各写一遍。
 */

/* ---- 通用分页 ---- */

export interface PageResult<T> {
  list: T[]
  total: number
}

/* ---- 门户演示账号模型（mock 数据与个人资料页共用） ---- */

export type Role = 'user' | 'operator_city' | 'operator_district' | 'admin'

export type DataScope = 'city' | 'district'

export interface UserInfo {
  id: string
  account: string
  name: string
  role: Role
  roleName: string
  orgId: string
  orgName: string
  dataScope: DataScope
  districtCode: string
  districtName: string
  title: string
  /** 所属单位（组织树根节点） */
  companyName?: string
  /** 部门（用户所在组织节点） */
  deptName?: string
}

export interface LoginResult {
  token: string
  userInfo: UserInfo
}

export interface WorkbenchOverview {
  /** 已授权应用数 */
  appCount: number
  news: NewsItem[]
  /** 我的应用：按分类 Tab 展示 */
  apps: AppItem[]
}

/** 工作台待办统计项 */
export interface TodoStatItem {
  key: string
  /** 统计名称，如「任务清单待办」 */
  name: string
  value: number
  /** 单位，如「项」「条」 */
  unit: string
  /** 点击跳转路径 */
  path: string
}

/** 工作台待办统计 */
export interface WorkbenchTodos {
  items: TodoStatItem[]
}

/** 已收藏的数据目录（二级目录） */
export interface FavoriteCatalogItem {
  key: string
  name: string
  categoryKey: string
  category: string
  datasetCount: number
  collectedAt: string
}

/** 我的数据：按所属一级目录分组 */
export interface FavoriteCatalogGroup {
  categoryKey: string
  category: string
  items: FavoriteCatalogItem[]
}

/* ---- 会议日程 ---- */

/** 会议室 */
export interface MeetingRoom {
  id: string
  /** 房间号，如 1101 */
  code: string
  /** 会议室名称，如「第一会议室」 */
  name: string
  /** 可容纳人数 */
  seats: number
}

/** 会议室预定 */
export interface MeetingBooking {
  id: string
  /** 所属会议室 id */
  roomId: string
  /** 申请人 */
  applicant: string
  /** 开始时间 HH:mm */
  start: string
  /** 结束时间 HH:mm */
  end: string
  /** 用途 */
  purpose: string
}

/** 会议日程：按会议室正序分组 */
export interface MeetingGroup {
  room: MeetingRoom
  /** 当日该会议室的预定，按开始时间正序 */
  bookings: MeetingBooking[]
}

export interface MeetingSchedule {
  /** 当天日期 YYYY-MM-DD */
  date: string
  groups: MeetingGroup[]
}

/* ---- 住更资讯 ---- */

export type NewsCategory = '工作动态' | '通知公告' | '政策文件' | '行业观察'

/** 资讯正文块：字符串为段落，对象为插图 */
export type NewsContentBlock = string | { image: string; alt?: string }

export interface NewsItem {
  id: string
  title: string
  summary: string
  category: NewsCategory
  source: string
  publishedAt: string
  views: number
  tags: string[]
  content: NewsContentBlock[]
}

/* ---- 数据目录 ---- */

/** 数据目录六个一级目录（与 mock/db/portal.ts 的 CATALOG_CATEGORIES 保持一致） */
export const CATALOG_CATEGORY_OPTIONS: { key: string; label: string }[] = [
  { key: 'urban', label: '城市更新' },
  { key: 'works', label: '市政工程' },
  { key: 'house', label: '房屋管理' },
  { key: 'zjj', label: '资建局' },
  { key: 'rsj', label: '人社局' },
  { key: 'hq', label: '高质量数据集' },
]

/** key → 中文名；含房屋管理合并前的四个历史口径，用于解析旧收藏键 */
export const CATALOG_CATEGORY_LABELS: Record<string, string> = {
  ...Object.fromEntries(CATALOG_CATEGORY_OPTIONS.map((item) => [item.key, item.label])),
  deal: '房屋交易',
  rent: '住房租赁',
  security: '住房保障',
  property: '物业服务',
  safety: '房屋安全',
}

export interface CatalogCategory {
  key: string
  label: string
  count: number
  children: { key: string; label: string; count: number }[]
}

export interface DatasetField {
  name: string
  label: string
  type: string
  description: string
}

export type DatasetLevel = '无条件开放' | '有条件开放' | '不予开放'

export interface DatasetItem {
  id: string
  name: string
  code: string
  categoryKey: string
  category: string
  subCategory: string
  level: DatasetLevel
  updateCycle: '实时' | '每日' | '每周' | '每月' | '每季' | '每年'
  format: 'API' | 'CSV' | '库表'
  rowCount: number
  provider: string
  updatedAt: string
  description: string
  fields: DatasetField[]
  applied: boolean
  downloads: number
}

export type CatalogResourceType = 'table' | 'api' | 'layer' | 'file'

/** 数据资源（数据目录资源行 + 详情弹窗共用） */
export interface CatalogResource {
  id: string
  name: string
  /** out 开放共享 / in 汇聚接入 */
  branch: 'out' | 'in'
  dept: string
  deptFull: string
  sector: 'urban' | 'works' | 'house' | 'other'
  type: CatalogResourceType
  desc: string
  shareType: string
  shareCond: string
  openFlag: string
  openCond: string
  source: string
  pubDate: string
  sync: string
  freq: string
  system: string
  owner: string
  area: string
  high: boolean
  /** 数据量（万条） */
  size: number
  unit: string
  updated: string
  provider: string
  fmt: string
  /** 开放标记：free 无条件 / cond 有条件 / in 汇聚接入 */
  open: string
  /** 分类,类目名称,类目编码 */
  cls: string
  kw: string
  dict: string
  /** 数据项：中文名|英文名|数据类型|长度|值域/注释|是否加密，多项以 ; 分隔 */
  items: string
}

/** 数据目录左侧分类导航项 */
export interface CatalogNavItem {
  key: string
  label: string
  /** 0 一级 / 1 二级 */
  level: 0 | 1
  count: number
  /** 项前是否有分隔线 */
  sep: boolean
}

/* ---- 应用入口 ---- */

/** 应用分组：按业务条线聚合，顺序即应用入口页的展示顺序 */
export type AppCategory = '城市更新' | '市政工程' | '房屋管理' | '综合应用'

export const APP_CATEGORIES: AppCategory[] = ['城市更新', '市政工程', '房屋管理', '综合应用']

export interface AppItem {
  id: string
  name: string
  category: AppCategory
  /** 一句话功能说明 */
  description: string
  /** 工作台快捷入口使用的内置图标名 */
  icon: string
  /** 责任处室 / 权属单位 */
  owner: string
  url: string
  /** 单点登录方式 */
  sso: string
  users: number
  visits: number
  updated: string
}

/* ---- AI 服务 ---- */

export interface AiCase {
  id: string
  /** 案例标题 */
  title: string
  /** 十大类别（数智工程 / 数智住房 / 数智城市 / 数智村镇 / 数智政务 / 数据服务 / 其它） */
  cat: string
  /** 场景类别 */
  scene: string
  publish: string
  deadline: string
  views: number
  /** 业主单位（提供单位） */
  org: string
  addr: string
  mode: string
  scope: string
  contact: string
  phone: string
  /** 合作需求 */
  need: string
  /** 建设基础 */
  base: string
}

/** AI 助手知识库文档 */
export interface AiDoc {
  id: string
  name: string
  size: string
  time: string
  /** 1 表示预置文档，0 表示用户上传 */
  seed: number
  content: string
}

/* ---- 统一消息 ---- */

export type MessageType = '系统通知' | '待办提醒' | '数据共享' | 'AI 服务'

export interface MessageItem {
  id: string
  title: string
  content: string
  type: MessageType
  read: boolean
  createdAt: string
  link?: string
}

/* ---- 数据看板 ---- */

export interface DashboardKpi {
  key: string
  label: string
  value: string
  unit: string
  delta: string
  trend: 'up' | 'down'
  icon: string
}

export interface DashboardData {
  kpis: DashboardKpi[]
  trend: { months: string[]; deals: number[]; rents: number[]; security: number[] }
  rank: { name: string; value: number; ratio: number }[]
  structure: { name: string; value: number }[]
  urban: { name: string; value: number }[]
  works: { name: string; value: number }[]
}

/* ---- 一张图 ---- */

export interface MapDistrict {
  code: string
  name: string
  shortName: string
  units: number
  projects: number
  works: number
  investment: number
  progress: number
}

export type MapProjectType = '城市更新' | '市政工程' | '保障住房'

export interface MapProject {
  id: string
  name: string
  district: string
  type: MapProjectType
  investment: number
  progress: number
  status: '前期' | '在建' | '完工'
}

export interface MapOverview {
  districts: MapDistrict[]
  projects: MapProject[]
  totals: { units: number; projects: number; works: number; investment: number }
}

/* ---- 工作台数据资源 ---- */

export interface ResourceMetric {
  key: string
  label: string
  value: string
  unit: string
  delta: string
}

/* ---- 统一搜索 ---- */

export interface SearchHit {
  id: string
  title: string
  summary: string
  meta: string
  link: string
}

export interface SearchGroup {
  key: string
  label: string
  items: SearchHit[]
}

export interface SearchResult {
  keyword: string
  total: number
  groups: SearchGroup[]
}
