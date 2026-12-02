/** 业务蓝本：组织、用户、角色、区划。数值取自项目蓝图（武汉 13 区 口径）。 */
import type { Role, UserInfo } from '@jeesite/core/portal/types/domain'

export interface District {
  code: string
  name: string
  shortName: string
  /** 城市更新单元数（用于地图着色与榜单） */
  units: number
  /** 更新项目数 */
  projects: number
  /** 市政工程数 */
  works: number
  /** 房屋交易套数 */
  deals: number
}

export const DISTRICTS: District[] = [
  { code: '420102', name: '江岸区', shortName: '江岸', units: 46, projects: 78, works: 12, deals: 9820 },
  { code: '420103', name: '江汉区', shortName: '江汉', units: 42, projects: 71, works: 9, deals: 10430 },
  { code: '420104', name: '硚口区', shortName: '硚口', units: 44, projects: 66, works: 11, deals: 8610 },
  { code: '420105', name: '汉阳区', shortName: '汉阳', units: 45, projects: 73, works: 14, deals: 9270 },
  { code: '420106', name: '武昌区', shortName: '武昌', units: 46, projects: 82, works: 10, deals: 11860 },
  { code: '420107', name: '青山区', shortName: '青山', units: 41, projects: 54, works: 8, deals: 5320 },
  { code: '420111', name: '洪山区', shortName: '洪山', units: 45, projects: 79, works: 13, deals: 12640 },
  { code: '420112', name: '东西湖区', shortName: '东西湖', units: 43, projects: 51, works: 7, deals: 6210 },
  { code: '420113', name: '汉南区', shortName: '汉南', units: 41, projects: 23, works: 4, deals: 1840 },
  { code: '420114', name: '蔡甸区', shortName: '蔡甸', units: 42, projects: 34, works: 5, deals: 3110 },
  { code: '420115', name: '江夏区', shortName: '江夏', units: 44, projects: 46, works: 6, deals: 4980 },
  { code: '420116', name: '黄陂区', shortName: '黄陂', units: 42, projects: 41, works: 5, deals: 3760 },
  { code: '420117', name: '新洲区', shortName: '新洲', units: 41, projects: 30, works: 4, deals: 2340 },
]

export interface OrgNode {
  id: string
  name: string
  parentId: string | null
  type: '市局' | '处室' | '区局' | '中心'
  leader: string
  memberCount: number
  districtCode?: string
  order: number
}

export const ORGS: OrgNode[] = [
  { id: 'ORG-000', name: '武汉市住房和城市更新局', parentId: null, type: '市局', leader: '王建国', memberCount: 186, order: 1 },
  { id: 'ORG-101', name: '城市更新处', parentId: 'ORG-000', type: '处室', leader: '李文博', memberCount: 18, order: 2 },
  { id: 'ORG-102', name: '市政工程处', parentId: 'ORG-000', type: '处室', leader: '张海涛', memberCount: 21, order: 3 },
  { id: 'ORG-103', name: '房产交易中心', parentId: 'ORG-000', type: '中心', leader: '陈静', memberCount: 34, order: 4 },
  { id: 'ORG-104', name: '房屋管理处', parentId: 'ORG-000', type: '处室', leader: '周敏', memberCount: 16, order: 5 },
  { id: 'ORG-105', name: '审批处', parentId: 'ORG-000', type: '处室', leader: '刘振华', memberCount: 12, order: 6 },
  { id: 'ORG-106', name: '质安处', parentId: 'ORG-000', type: '处室', leader: '赵鹏', memberCount: 14, order: 7 },
  { id: 'ORG-107', name: '住房保障中心', parentId: 'ORG-000', type: '中心', leader: '孙丽', memberCount: 22, order: 8 },
  ...DISTRICTS.map((district, index) => ({
    id: `ORG-${200 + index}`,
    name: `${district.name}住房和城市更新局`,
    parentId: 'ORG-000',
    type: '区局' as const,
    leader: ['胡明', '高翔', '林芳', '马涛', '徐倩', '何军', '蔡颖', '彭亮', '邓超', '曾静', '程勇', '邵敏', '熊波'][index] ?? '负责人',
    memberCount: 12 + ((index * 3) % 9),
    districtCode: district.code,
    order: 20 + index,
  })),
]

interface UserSeed {
  id: string
  account: string
  name: string
  role: Role
  orgId: string
  title: string
  dataScope: 'city' | 'district'
  districtCode?: string
}

const DEMO_USERS: UserSeed[] = [
  { id: 'U-0001', account: '13800000001', name: '王建国', role: 'admin', orgId: 'ORG-000', title: '局长', dataScope: 'city' },
  { id: 'U-0004', account: '13800000004', name: '陈雅琴', role: 'user', orgId: 'ORG-103', title: '业务经办人员', dataScope: 'city' },
  { id: 'U-0013', account: '13800000013', name: '吴倩', role: 'user', orgId: 'ORG-204', title: '区局 综合科 科员', dataScope: 'district', districtCode: '420105' },
  { id: 'U-0002', account: '13800000002', name: '李文博', role: 'operator_city', orgId: 'ORG-101', title: '处长', dataScope: 'city' },
  { id: 'U-0003', account: '13800000003', name: '胡明', role: 'operator_district', orgId: 'ORG-200', title: '副局长', dataScope: 'district', districtCode: '420102' },
]

const EXTRA_USERS: UserSeed[] = [
  { id: 'U-0005', account: '13800000005', name: '张海涛', role: 'user', orgId: 'ORG-102', title: '市政工程处 处长', dataScope: 'city' },
  { id: 'U-0006', account: '13800000006', name: '陈静', role: 'user', orgId: 'ORG-103', title: '房产交易中心 主任', dataScope: 'city' },
  { id: 'U-0007', account: '13800000007', name: '周敏', role: 'user', orgId: 'ORG-104', title: '房屋管理处 副处长', dataScope: 'city' },
  { id: 'U-0008', account: '13800000008', name: '刘振华', role: 'user', orgId: 'ORG-105', title: '审批处 处长', dataScope: 'city' },
  { id: 'U-0009', account: '13800000009', name: '赵鹏', role: 'user', orgId: 'ORG-106', title: '质安处 副处长', dataScope: 'city' },
  { id: 'U-0010', account: '13800000010', name: '孙丽', role: 'user', orgId: 'ORG-107', title: '住房保障中心 主任', dataScope: 'city' },
  { id: 'U-0011', account: '13800000011', name: '高翔', role: 'user', orgId: 'ORG-201', title: '区局 更新科 科长', dataScope: 'district', districtCode: '420103' },
  { id: 'U-0012', account: '13800000012', name: '林芳', role: 'user', orgId: 'ORG-202', title: '区局 房管科 科长', dataScope: 'district', districtCode: '420104' },
]

const ROLE_NAMES: Record<Role, string> = {
  admin: '超级管理员',
  operator_city: '市级管理员',
  operator_district: '区级管理员',
  user: '市级用户',
}

/** 普通用户按数据范围区分市级 / 区级，其余角色名称固定 */
function roleDisplayName(role: Role, dataScope: 'city' | 'district') {
  return role === 'user' && dataScope === 'district' ? '区级用户' : ROLE_NAMES[role]
}

export const DEMO_PASSWORD = '123456'

export const USERS: UserInfo[] = [...DEMO_USERS, ...EXTRA_USERS].map((seed) => {
  const org = ORGS.find((item) => item.id === seed.orgId)
  const rootOrg = org?.parentId ? ORGS.find((item) => item.id === org.parentId) : org
  const district = DISTRICTS.find((item) => item.code === seed.districtCode)
  return {
    id: seed.id,
    account: seed.account,
    name: seed.name,
    role: seed.role,
    roleName: roleDisplayName(seed.role, seed.dataScope),
    orgId: seed.orgId,
    orgName: org?.name ?? '武汉市住房和城市更新局',
    dataScope: seed.dataScope,
    districtCode: seed.districtCode ?? '420100',
    districtName: district?.name ?? '全市',
    title: seed.title,
    companyName: rootOrg?.name ?? '武汉市住房和城市更新局',
    deptName: org && org.type !== '市局' && org.type !== '区局' ? org.name : '局机关',
  }
})

/** 演示账号（登录页角色下拉直接使用） */
export const DEMO_ACCOUNTS = DEMO_USERS.map((seed) => ({
  account: seed.account,
  name: seed.name,
  role: seed.role,
  roleName: roleDisplayName(seed.role, seed.dataScope),
  password: DEMO_PASSWORD,
}))

export interface PortalRole {
  id: string
  name: string
  code: string
  scope: 'city' | 'district'
  memberCount: number
  description: string
  builtin: boolean
}

export const PORTAL_ROLES: PortalRole[] = [
  { id: 'R-01', name: '普通用户', code: 'user', scope: 'city', memberCount: 1286, description: '门户使用者：市级可见工作台 / 一张图 / 数据目录 / 应用入口，区级仅见应用入口', builtin: true },
  { id: 'R-02', name: '市级管理员', code: 'operator_city', scope: 'city', memberCount: 6, description: '全市范围的门户内容、数据目录与菜单运营', builtin: true },
  { id: 'R-03', name: '区级管理员', code: 'operator_district', scope: 'district', memberCount: 13, description: '本区范围的门户运营，数据范围仅本区', builtin: true },
  { id: 'R-04', name: '超级管理员', code: 'admin', scope: 'city', memberCount: 2, description: '门户管理员全部权限 + 用户身份底座管理', builtin: true },
]
