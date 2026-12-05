/**
 * 首页 Mock 数据
 * 应用清单与 jeesite-web 应用入口（packages/core/portal/mock/db/portal.ts 的 APPS）保持一致，
 * 移动端只保留名称、业务分组与图标；接口接入后由应用列表接口替换本文件。
 */

export interface HomeApp {
  id: string
  name: string
  /** 业务分组，顺序同 jeesite-web APP_CATEGORIES */
  category: string
  /** UnoCSS 图标类名（carbon 图标集） */
  icon: string
}

/** 应用业务分组 */
export const APP_CATEGORIES = ['城市更新', '市政工程', '房屋管理', '综合应用']

/** 快捷入口：全部已授权应用 */
export const ALL_APPS: HomeApp[] = [
  { id: 'AP-URB-01', name: '武汉城市体检平台', category: '城市更新', icon: 'i-carbon-chart-line' },
  { id: 'AP-URB-02', name: '城市更新综合管理平台', category: '城市更新', icon: 'i-carbon-dashboard' },

  { id: 'AP-WRK-01', name: '武汉市智慧建管一体化服务平台', category: '市政工程', icon: 'i-carbon-view' },
  { id: 'AP-WRK-02', name: '武汉市市政工程招标投标监督管理系统', category: '市政工程', icon: 'i-carbon-layers' },
  { id: 'AP-WRK-03', name: '市政基础设施综合管理平台（综合管廊管理系统）', category: '市政工程', icon: 'i-carbon-layers' },
  { id: 'AP-WRK-04', name: '武汉市市政道路基础信息管理系统', category: '市政工程', icon: 'i-carbon-document' },
  { id: 'AP-WRK-05', name: '武汉市地下基础设施管理系统', category: '市政工程', icon: 'i-carbon-layers' },
  { id: 'AP-WRK-06', name: '武汉城市地下管线技术信息平台', category: '市政工程', icon: 'i-carbon-layers' },
  { id: 'AP-WRK-07', name: '城市生命线综合管廊管理系统', category: '市政工程', icon: 'i-carbon-security' },

  { id: 'AP-HSE-01', name: '武汉市住房保障信息管理系统', category: '房屋管理', icon: 'i-carbon-home' },
  { id: 'AP-HSE-02', name: '项目手册管理系统', category: '房屋管理', icon: 'i-carbon-document' },
  { id: 'AP-HSE-03', name: '商品房预售方案备案系统', category: '房屋管理', icon: 'i-carbon-document' },
  { id: 'AP-HSE-04', name: '开发企业信用管理系统', category: '房屋管理', icon: 'i-carbon-security' },
  { id: 'AP-HSE-05', name: '市场分析评价系统', category: '房屋管理', icon: 'i-carbon-chart-line' },
  { id: 'AP-HSE-06', name: '房屋交易与产权管理系统', category: '房屋管理', icon: 'i-carbon-link' },
  { id: 'AP-HSE-07', name: '房地产经纪服务系统', category: '房屋管理', icon: 'i-carbon-key' },
  { id: 'AP-HSE-08', name: '楼盘表管理系统', category: '房屋管理', icon: 'i-carbon-layers' },
  { id: 'AP-HSE-09', name: '商品房合同备案系统', category: '房屋管理', icon: 'i-carbon-document' },
  { id: 'AP-HSE-10', name: '商品房预售资金监管系统', category: '房屋管理', icon: 'i-carbon-security' },
  { id: 'AP-HSE-11', name: '武汉市住房租赁管理服务平台', category: '房屋管理', icon: 'i-carbon-key' },
  { id: 'AP-HSE-12', name: '武汉市物业管理综合信息系统', category: '房屋管理', icon: 'i-carbon-home' },
  { id: 'AP-HSE-13', name: '武汉房屋安全信息管理系统', category: '房屋管理', icon: 'i-carbon-security' },

  { id: 'AP-OFC-01', name: '房管政务服务平台', category: '综合应用', icon: 'i-carbon-document' },
  { id: 'AP-OFC-02', name: '住更局网站', category: '综合应用', icon: 'i-carbon-grid' },
  { id: 'AP-OFC-03', name: '行政审批综合管理系统', category: '综合应用', icon: 'i-carbon-document' },
  { id: 'AP-OFC-04', name: '住更智慧信访系统', category: '综合应用', icon: 'i-carbon-document' },
  { id: 'AP-OFC-05', name: '智慧档案系统', category: '综合应用', icon: 'i-carbon-document' },
  { id: 'AP-OFC-06', name: '武汉市BIM管理信息平台', category: '综合应用', icon: 'i-carbon-layers' },
  { id: 'AP-OFC-07', name: '汉智办协同办公平台', category: '综合应用', icon: 'i-carbon-grid' },
  { id: 'AP-OFC-08', name: '市电子公文集约化平台', category: '综合应用', icon: 'i-carbon-document' },
  { id: 'AP-OFC-09', name: '湖北省数字住建政务服务综合平台', category: '综合应用', icon: 'i-carbon-document' },
  { id: 'AP-OFC-10', name: '湖北省建筑市场监督与诚信一体化平台', category: '综合应用', icon: 'i-carbon-security' },
  { id: 'AP-OFC-11', name: '湖北省施工图数字化联合审查系统', category: '综合应用', icon: 'i-carbon-document' },
]

/** 快捷入口：与 jeesite-web 工作台「快捷入口」一致，只放站内应用（任务清单） */
export const SHORTCUT_APPS: HomeApp[] = [
  { id: 'portal-task', name: '任务清单', category: '站内应用', icon: 'i-carbon-task' },
]

/** 手机号 Mock：后端登录信息未下发手机号时展示 */
export const MOCK_PHONE = '138****0001'
