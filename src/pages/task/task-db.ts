/**
 * 任务清单模块 mock 数据与业务计算。
 *
 * 口径以《任务清单 — 设计确认稿 v3》为准，这里落地的关键规则：
 * 1. **任务状态只看自己**：是否确认、是否超完成时限、是否完结
 * 2. **督办状态由任务聚合**：全部完结→已完结；任一逾期未完结→逾期；其余→进行中
 * 3. **进展填报的「督办情况」列展示所属清单状态**，不是本条任务状态
 *
 * 数据量：40 条处室字典、9 张清单（含 1 张草稿、1 张 2025 年度）、53 条任务，
 * 以及三条月的进展记录与督办记录。日期全部按「相对今天」生成，任何时候打开都是新鲜的。
 *
 * 移动端说明：本文件从 jeesite-web 的 portal/mock/db/tasklist.ts 原样移植，
 * 只为保证「总览」「督办榜」与 web 同算同数；移动端只调用其中的查询/统计函数。
 */
import type {
  CheckLight,
  CheckStatus,
  Dept,
  DeptBar,
  DeptRank,
  ListStatus,
  MonthStat,
  NameValue,
  ReportWay,
  SuperviseRecord,
  TaskDetailRow,
  TaskListDraft,
  TaskListRow,
  TaskListSummary,
  TaskProgress,
  TaskRow,
  TaskStatus,
  TrendPoint,
  YearStat,
} from './types/tasklist'

/* ============================ 日期工具 ============================ */

const pad = (value: number) => String(value).padStart(2, '0')

export function toDateString(value: Date) {
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`
}

export function addDays(base: string, days: number) {
  const date = new Date(`${base}T00:00:00`)
  date.setDate(date.getDate() + days)
  return toDateString(date)
}

export function addMonths(month: string, delta: number) {
  const [year, mon] = month.split('-').map(Number)
  const date = new Date(year, mon - 1 + delta, 1)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`
}

/** 当月天数 */
function monthEnd(month: string) {
  const [year, mon] = month.split('-').map(Number)
  return `${month}-${pad(new Date(year, mon, 0).getDate())}`
}

const monthOf = (dateStr: string) => dateStr.slice(0, 7)
const yearOf = (dateStr: string) => dateStr.slice(0, 4)
/** mmddyy：编号前缀，如 2026-12-05 → 120526 */
function mmddyy(dateStr: string) {
  const [year, mon, day] = dateStr.split('-')
  return `${mon}${day}${year.slice(2)}`
}

export const TODAY = toDateString(new Date())
export const THIS_MONTH = monthOf(TODAY)
export const THIS_YEAR = yearOf(TODAY)

/* ============================ 处室字典（40 条） ============================ */

const DEPT_SEED: [string, string, '局机关' | '直属单位'][] = [
  ['局领导', 'JLD', '局机关'],
  ['一级调研员（总师）', 'YJDY', '局机关'],
  ['办公室', 'JBGS', '局机关'],
  ['法规处', 'FGC', '局机关'],
  ['审批处', 'SPC', '局机关'],
  ['计财处', 'JCC', '局机关'],
  ['前期处', 'QQC', '局机关'],
  ['城更处', 'CGC', '局机关'],
  ['工程处', 'GCC', '局机关'],
  ['设施处', 'SSC', '局机关'],
  ['保障处', 'BZC', '局机关'],
  ['开发处', 'KFC', '局机关'],
  ['交易处', 'JYC', '局机关'],
  ['租赁处', 'ZLC', '局机关'],
  ['物业处', 'WYC', '局机关'],
  ['质安处', 'ZAC', '局机关'],
  ['房安处', 'FAC', '局机关'],
  ['发改处', 'FGW', '局机关'],
  ['信数处', 'XSC', '局机关'],
  ['信访处', 'XFC', '局机关'],
  ['人事处', 'RSC', '局机关'],
  ['机关党委（机关纪委）', 'JGDW', '局机关'],
  ['运维组', 'YWZ', '局机关'],
  ['会务组', 'HWZ', '局机关'],
  ['派驻市住更局纪检监察组', 'PZZ', '局机关'],
  ['建设中心', 'JSZX', '直属单位'],
  ['建设学校', 'JSXX', '直属单位'],
  ['设施中心', 'SSZX', '直属单位'],
  ['城建档案馆', 'CJDAG', '直属单位'],
  ['征保中心', 'ZBZX', '直属单位'],
  ['招标中心', 'ZBC', '直属单位'],
  ['质安中心', 'ZAZX', '直属单位'],
  ['城更中心', 'CGZX', '直属单位'],
  ['保租中心', 'BZZX', '直属单位'],
  ['交易中心', 'JYZX', '直属单位'],
  ['市场中心', 'SCZX', '直属单位'],
  ['测绘中心', 'CHZX', '直属单位'],
  ['智能中心', 'ZNZX', '直属单位'],
  ['房安中心', 'FAZX', '直属单位'],
  ['物管中心', 'WGZX', '直属单位'],
]

export const DEPTS: Dept[] = DEPT_SEED.map(([name, abbr, type], index) => ({
  id: `D${pad(index + 1)}`,
  name,
  abbr,
  type,
  sort: index,
}))

const DEPT_SORT = new Map(DEPTS.map(item => [item.name, item.sort]))

function abbrOf(name: string) {
  return DEPTS.find(item => item.name === name)?.abbr ?? 'UNKNOWN'
}

function deptOrder(name: string) {
  return DEPT_SORT.get(name) ?? 99
}

/* ============================ 枚举与文案池 ============================ */

const SOURCES = ['局党组会', '局长办公会', '专题会议', '领导批示', '上级交办', '处室申报']
const TYPES = ['日常任务', '专项任务', '领导交办', '会议议定', '督查整改']
const BASES = [
  '《2026 年全市住房和城市更新工作要点》',
  '局党组会 2026 年第 12 次会议纪要',
  '市政府专题会议纪要〔2026〕18 号',
  '市领导在《督查专报》上的批示',
  '《城市更新行动年度实施计划》',
]
const PLAN_TEXTS = [
  '第 1 周完成方案编制，第 2-3 周组织实施，第 4 周汇总报送',
  '分三个阶段推进：摸底排查、集中整治、总结验收',
  '按月报送进度，季度末形成阶段性成果并报局领导',
  '牵头处室每周调度一次，重大事项即时报告',
]
const DETAIL_TEXTS = [
  '已完成阶段性任务，正在按计划推进后续工作',
  '已完成方案编制并报分管领导审定',
  '协调相关处室完成数据核对，进度符合预期',
  '受外部条件影响进度略有滞后，已明确赶工措施',
  '本月完成现场核查 12 处，问题整改率 83%',
  '已完成资金拨付流程，待财政下达',
]
const NAMES = [
  '王振国',
  '李慧敏',
  '张永强',
  '刘书芳',
  '陈志远',
  '周文君',
  '杨海涛',
  '吴晓东',
  '何丽娟',
  '赵启明',
  '徐建国',
  '马晓琳',
]
const SUPERVISE_TEXTS = [
  '任务进度滞后，请任务处室说明原因并明确赶工措施',
  '请加快办理，本周内报送阶段性进展',
  '该任务已连续两个周期进度未达预期，予以督办',
  '请对照任务时限倒排工期，逾期将纳入年度考核',
]

/* ============================ 清单/任务种子 ============================ */

type Cat = 'ended' | 'overdue' | 'active' | 'pending'

interface TaskSeed {
  cat: Cat
  dept: string
  content: string
  coDept?: string
  /** 覆盖默认时限（相对今天的天数） */
  dueOffset?: number
}

interface ListSeed {
  fromDept: string
  name: string
  /** 提交下发的天数间隔，null 表示草稿 */
  submitAgo: number | null
  /** 督办次数 */
  sup: number
  tasks: TaskSeed[]
}

const LIST_SEEDS: ListSeed[] = [
  {
    fromDept: '办公室',
    name: '2026 年四季度住更重点工作督办清单',
    submitAgo: 30,
    sup: 1,
    tasks: [
      { cat: 'ended', dept: '办公室', content: '完成年度重点工作台账梳理并形成四季度推进报告' },
      { cat: 'ended', dept: '计财处', content: '完成年度预算执行分析并提出调整建议' },
      { cat: 'ended', dept: '信数处', content: '完成门户与政务服务平台统一认证对接', coDept: '智能中心' },
      { cat: 'overdue', dept: '前期处', content: '完成 2027 年政府投资项目前期手续办理', dueOffset: -6 },
      { cat: 'overdue', dept: '物业处', content: '完成老旧小区改造项目物业承接查验', dueOffset: -11 },
      { cat: 'active', dept: '法规处', content: '完成住房租赁地方性法规立法调研并形成草案' },
      { cat: 'active', dept: '人事处', content: '完成干部年度考核与培训计划落实' },
    ],
  },
  {
    fromDept: '工程处',
    name: '市政基础设施补短板专项督办清单',
    submitAgo: 45,
    sup: 3,
    tasks: [
      { cat: 'ended', dept: '工程处', content: '完成市政道路病害普查并提交整治计划' },
      { cat: 'ended', dept: '工程处', content: '完成 3 条断头路打通工程竣工验收' },
      { cat: 'ended', dept: '设施中心', content: '完成桥梁隧道年度定期检测报告' },
      { cat: 'ended', dept: '招标中心', content: '完成市政工程施工招标全流程电子化改造' },
      { cat: 'overdue', dept: '工程处', content: '推进轨道交通配套道路工程建设', dueOffset: -12 },
      { cat: 'overdue', dept: '设施处', content: '完成老旧供水管网改造年度任务', dueOffset: -38 },
      { cat: 'active', dept: '质安中心', content: '开展在建市政工程质量安全专项检查' },
    ],
  },
  {
    fromDept: '城更处',
    name: '城市更新单元攻坚任务督办清单',
    submitAgo: 20,
    sup: 2,
    tasks: [
      { cat: 'ended', dept: '城更处', content: '完成 5 个城市更新单元规划方案报审' },
      { cat: 'overdue', dept: '城更处', content: '推进重点更新单元征收签约率达到 80%', dueOffset: -4 },
      { cat: 'active', dept: '城更中心', content: '组织更新单元实施方案专家评审', coDept: '前期处' },
      { cat: 'active', dept: '开发处', content: '完成更新项目社会资本合作方案编制' },
      { cat: 'pending', dept: '测绘中心', content: '完成更新单元基础测绘成果汇交' },
      { cat: 'pending', dept: '征保中心', content: '完成更新范围内房屋征收前期调查' },
    ],
  },
  {
    fromDept: '设施处',
    name: '地下管网与综合管廊建设督办清单',
    submitAgo: 12,
    sup: 0,
    tasks: [
      { cat: 'ended', dept: '设施处', content: '完成综合管廊运维监测设备接入调试' },
      { cat: 'ended', dept: '智能中心', content: '完成管线普查数据入库与图属一致性校验' },
      { cat: 'active', dept: '设施中心', content: '推进地下管线信息系统与一张图对接' },
      { cat: 'active', dept: '设施处', content: '完成年度管线迁改计划编制' },
      { cat: 'active', dept: '建设中心', content: '推进共同沟土建工程形象进度达 70%' },
      { cat: 'pending', dept: '城建档案馆', content: '完成管线竣工档案归集整理' },
    ],
  },
  {
    fromDept: '保障处',
    name: '保障性住房筹建任务督办清单',
    submitAgo: 8,
    sup: 0,
    tasks: [
      { cat: 'ended', dept: '保障处', content: '完成首批保障性租赁住房项目认定' },
      { cat: 'active', dept: '保租中心', content: '推进 3 个新建保租房项目开工', coDept: '前期处' },
      { cat: 'active', dept: '保障处', content: '完成保障房轮候库数据清理与公示' },
      { cat: 'pending', dept: '建设中心', content: '完成配售型保障房项目选址方案' },
      { cat: 'pending', dept: '计财处', content: '落实保障房建设中央补助资金拨付' },
      { cat: 'pending', dept: '房安中心', content: '完成保障房项目质量回访' },
    ],
  },
  {
    fromDept: '交易处',
    name: '房产交易与产权登记规范化督办清单',
    submitAgo: 60,
    sup: 0,
    tasks: [
      { cat: 'ended', dept: '交易处', content: '完成房产交易网签系统与不动产登记数据对接' },
      { cat: 'ended', dept: '交易中心', content: '完成存量房交易资金监管办法修订' },
      { cat: 'ended', dept: '交易处', content: '完成商品房预售方案备案全流程线上化' },
      { cat: 'ended', dept: '市场中心', content: '完成二手房市场月度监测报告编制' },
      { cat: 'ended', dept: '交易中心', content: '完成经纪机构备案与信用档案更新' },
      { cat: 'ended', dept: '法规处', content: '完成交易合同示范文本合法性审查' },
    ],
  },
  {
    fromDept: '物业处',
    name: '物业服务提质与老旧小区改造督办清单',
    submitAgo: 25,
    sup: 1,
    tasks: [
      { cat: 'overdue', dept: '物业处', content: '完成物业服务企业信用评价与红黑榜发布', dueOffset: -3 },
      { cat: 'active', dept: '物管中心', content: '推进 42 个老旧小区改造项目开工' },
      { cat: 'active', dept: '物业处', content: '完成业主委员会组建率提升专项行动' },
      { cat: 'pending', dept: '房安处', content: '完成老旧小区房屋安全隐患排查' },
      { cat: 'pending', dept: '信访处', content: '完成物业领域信访积案化解回访' },
    ],
  },
  {
    fromDept: '信数处',
    name: '2026 年数据治理与信创改造督办清单',
    submitAgo: null,
    sup: 0,
    tasks: [
      { cat: 'pending', dept: '信数处', content: '完成数据共享责任清单编制' },
      { cat: 'pending', dept: '信数处', content: '完成 12 个业务系统信创适配改造' },
      { cat: 'pending', dept: '智能中心', content: '完成数据中台指标口径统一' },
      { cat: 'pending', dept: '智能中心', content: '完成统一门户移动端适配上线' },
      { cat: 'pending', dept: '建设学校', content: '完成行业从业人员数据归集' },
      { cat: 'pending', dept: '运维组', content: '完成机房设备年度巡检与隐患整改' },
    ],
  },
  {
    fromDept: '计财处',
    name: '2025 年度预算执行专项督办清单',
    submitAgo: 420,
    sup: 1,
    tasks: [
      { cat: 'ended', dept: '计财处', content: '完成 2025 年度部门决算编制报送' },
      { cat: 'ended', dept: '计财处', content: '完成专项资金绩效自评全覆盖' },
      { cat: 'ended', dept: '前期处', content: '完成 2025 年政府投资项目资金结算' },
      { cat: 'ended', dept: '建设中心', content: '完成在建项目工程款支付清理' },
      { cat: 'ended', dept: '设施中心', content: '完成设施维护资金使用情况核查' },
    ],
  },
]

/* ============================ 内存表 ============================ */

const lists: TaskListRow[] = []
const tasks: TaskRow[] = []
const progresses: TaskProgress[] = []
const supervises: SuperviseRecord[] = []

const seqMap = new Map<string, number>()
function nextSeq(dateStr: string, abbr: string) {
  const key = `${dateStr}|${abbr}`
  const next = (seqMap.get(key) ?? 0) + 1
  seqMap.set(key, next)
  return String(next).padStart(3, '0')
}

function clock(dateStr: string, hour: number, minute: number) {
  return `${dateStr} ${pad(hour)}:${pad(minute)}`
}

let idSeed = 0
const nextId = (prefix: string) => `${prefix}${String((idSeed += 1)).padStart(4, '0')}`

/* ---------- 生成清单与任务 ---------- */

LIST_SEEDS.forEach((seed, listIndex) => {
  const createDate = seed.submitAgo === null ? TODAY : addDays(TODAY, -seed.submitAgo)
  const listId = nextId('TL')
  lists.push({
    id: listId,
    listNo: `${mmddyy(createDate)}${abbrOf(seed.fromDept)}`,
    name: seed.name,
    fromDept: seed.fromDept,
    submitTime: seed.submitAgo === null ? null : clock(createDate, 9, 30),
    createTime: clock(createDate, 9, 10),
  })

  seed.tasks.forEach((item, taskIndex) => {
    const abbr = abbrOf(item.dept)
    const planDays = 30 + ((listIndex * 7 + taskIndex * 11) % 45)
    let dueDate: string
    if (item.cat === 'ended')
      dueDate = addDays(createDate, planDays)
    else if (item.cat === 'overdue')
      dueDate = addDays(TODAY, item.dueOffset ?? -(2 + ((listIndex + taskIndex) % 13)))
    else if (item.cat === 'active')
      dueDate = addDays(TODAY, item.dueOffset ?? 4 + ((listIndex * 5 + taskIndex * 3) % 36))
    else dueDate = addDays(TODAY, item.dueOffset ?? 8 + ((listIndex * 3 + taskIndex * 7) % 42))

    const confirmDate = item.cat === 'pending' ? null : addDays(createDate, 1 + (taskIndex % 3))
    let finishDate: string | null = null
    if (item.cat === 'ended' && confirmDate) {
      /* 时限已过：在时限内几天完结；时限未到：提前完结（今天前不久） */
      finishDate = dueDate < TODAY ? addDays(dueDate, -(1 + (taskIndex % 5))) : addDays(TODAY, -(1 + (taskIndex % 4)))
      if (finishDate < confirmDate)
        finishDate = addDays(confirmDate, 1)
      if (finishDate > TODAY)
        finishDate = TODAY
    }

    const reportWay: ReportWay
      = TYPES[(listIndex + taskIndex) % TYPES.length] === '专项任务' ? '周报' : '月报'

    tasks.push({
      id: nextId('TK'),
      taskNo: `${mmddyy(createDate)}${abbr}${nextSeq(createDate, abbr)}`,
      listId,
      source: SOURCES[(listIndex * 2 + taskIndex) % SOURCES.length],
      type: TYPES[(listIndex + taskIndex) % TYPES.length],
      basis: BASES[(listIndex + taskIndex * 3) % BASES.length],
      dept: item.dept,
      coDept: item.coDept ?? '',
      content: item.content,
      plan: PLAN_TEXTS[(listIndex + taskIndex) % PLAN_TEXTS.length],
      reportWay,
      dueDate,
      createTime: clock(createDate, 9, 10),
      confirmTime: confirmDate ? clock(confirmDate, 10, 20) : null,
      finishTime: finishDate ? clock(finishDate, 16, 40) : null,
      deleted: false,
    })
  })

  /* ---------- 督办记录 ---------- */
  for (let i = 0; i < seed.sup; i += 1) {
    const at = addDays(createDate, 6 + i * 9)
    supervises.push({
      id: nextId('SV'),
      listId,
      supervisor: NAMES[(listIndex + i) % NAMES.length],
      content: SUPERVISE_TEXTS[(listIndex + i) % SUPERVISE_TEXTS.length],
      time: clock(at > TODAY ? TODAY : at, 15, 10),
    })
  }
})

/* ---------- 生成进展记录（近三个月，含同周期覆盖更新的历史版本） ---------- */

const MONTHS = [addMonths(THIS_MONTH, -2), addMonths(THIS_MONTH, -1), THIS_MONTH]

function periodKeysIn(month: string, reportWay: ReportWay) {
  if (reportWay === '月报')
    return [month]
  return [1, 2, 3, 4].map(week => `${month}-W${week}`)
}

function reportTimeOf(periodKey: string, isThisMonth: boolean, offset: number) {
  if (isThisMonth)
    return clock(addDays(TODAY, -(offset % 3)), 14 + (offset % 4), 20)
  const month = periodKey.slice(0, 7)
  const week = periodKey.includes('-W') ? Number(periodKey.split('-W')[1]) : 4
  const day = addDays(monthEnd(month), -(4 - week) * 7)
  return clock(day, 15, 30)
}

tasks.forEach((task, index) => {
  if (!task.confirmTime)
    return
  const startMonth = monthOf(task.confirmTime)
  const finishMonth = task.finishTime ? monthOf(task.finishTime) : ''

  MONTHS.forEach((month) => {
    if (month < startMonth)
      return
    if (finishMonth && month > finishMonth)
      return
    const isThisMonth = month === THIS_MONTH
    periodKeysIn(month, task.reportWay).forEach((periodKey, weekIndex) => {
      /* 当前月只填一部分任务，其余计入漏报，贴近真实填报节奏；历史月份也留少量漏报 */
      if (isThisMonth && (index + weekIndex) % 3 === 0)
        return
      if (!isThisMonth && (index + weekIndex) % 6 === 0)
        return
      const isDone = isThisMonth ? (index + weekIndex) % 4 !== 0 : (index + weekIndex) % 5 !== 0
      const isFinish = !!finishMonth && month === finishMonth && (!task.reportWay.includes('周') || weekIndex === 3)
      const checked = !isThisMonth || (index + weekIndex) % 5 >= 2
      const light: CheckLight = checked ? (['绿灯', '绿灯', '黄灯', '红灯'] as CheckLight[])[(index + weekIndex) % 4] : ''
      progresses.push({
        id: nextId('PG'),
        taskId: task.id,
        periodType: task.reportWay,
        periodKey,
        isDone,
        isFinish,
        detail: DETAIL_TEXTS[(index + weekIndex) % DETAIL_TEXTS.length],
        checkStatus: (checked ? '已核查' : '待核查') as CheckStatus,
        checkLight: light,
        reporter: NAMES[index % NAMES.length],
        reportTime: reportTimeOf(periodKey, isThisMonth, index + weekIndex),
        isCurrent: true,
        version: 1,
      })
    })
  })

  /* 每 7 条任务留一条「同周期覆盖更新」的示例：旧版转历史、新版置为当期 */
  if (task.confirmTime && index % 7 === 3) {
    const target = progresses.filter(item => item.taskId === task.id && monthOf(item.periodKey) === THIS_MONTH).pop()
    if (target) {
      target.isCurrent = false
      progresses.push({
        ...target,
        id: nextId('PG'),
        isDone: true,
        detail: '已按督办要求补充材料，本月任务全部完成',
        checkStatus: '待核查',
        checkLight: '',
        reportTime: clock(TODAY, 16, 10),
        isCurrent: true,
        version: 2,
      })
    }
  }
})

/* ============================ 派生计算 ============================ */

/** 任务状态：只看自己（确认 / 时限 / 完结），与清单无关 */
export function taskStatusOf(task: TaskRow, today = TODAY): TaskStatus {
  if (task.finishTime)
    return '已完结'
  if (!task.confirmTime)
    return '待确认'
  if (today > task.dueDate)
    return '逾期'
  return '进行中'
}

/** 清单的督办状态：由任务聚合，不可手工维护 */
export function listStatusOf(list: TaskListRow, listTasks: TaskRow[], today = TODAY): ListStatus {
  if (!list.submitTime)
    return '草稿'
  if (!listTasks.length)
    return '进行中'
  if (listTasks.every(task => !!task.finishTime))
    return '已完结'
  const overdue = listTasks.some(
    task => !task.finishTime && (today > task.dueDate || (taskStatusOf(task, today) === '逾期')),
  )
  return overdue ? '逾期' : '进行中'
}

/** 督办次数 = 该清单的督办记录条数 */
export function superviseCountOf(listId: string) {
  return supervises.filter(item => item.listId === listId).length
}

function tasksOfList(listId: string) {
  return tasks.filter(task => task.listId === listId && !task.deleted)
}

function listOf(task: TaskRow): TaskListRow {
  return lists.find(item => item.id === task.listId) ?? lists[0]
}

function daysBetween(from: string, to: string) {
  const start = new Date(`${from.slice(0, 10)}T00:00:00`).getTime()
  const end = new Date(`${to.slice(0, 10)}T00:00:00`).getTime()
  return Math.max(0, Math.round((end - start) / 86400000))
}

/** 当期进展：当年月内 isCurrent 的最新一条 */
function currentProgressOf(taskId: string) {
  const rows = progresses.filter(
    item => item.taskId === taskId && item.isCurrent && monthOf(item.periodKey) === THIS_MONTH,
  )
  return rows.length ? rows[rows.length - 1] : null
}

function toDetailRow(task: TaskRow): TaskDetailRow {
  const list = listOf(task)
  const listTasks = tasksOfList(task.listId)
  const current = currentProgressOf(task.id)
  const status = taskStatusOf(task)
  return {
    ...task,
    status,
    listNo: list.listNo,
    listName: list.name,
    listStatus: listStatusOf(list, listTasks),
    superviseCount: superviseCountOf(task.listId),
    progressDone: current ? current.isDone : null,
    progressFinish: current ? current.isFinish : null,
    progressDetail: current?.detail ?? '',
    checkStatus: current?.checkStatus ?? '',
    checkLight: current?.checkLight ?? '',
    reporter: current?.reporter ?? '',
    reportTime: current?.reportTime ?? '',
    overdueDays: status === '逾期' ? daysBetween(task.dueDate, TODAY) : 0,
  }
}

/* ============================ 查询：清单 / 任务 ============================ */

export function listSummaries(): TaskListSummary[] {
  return lists
    .slice()
    .sort((a, b) => (b.submitTime ?? b.createTime).localeCompare(a.submitTime ?? a.createTime))
    .map((list) => {
      const listTasks = tasksOfList(list.id)
      return {
        ...list,
        superviseStatus: listStatusOf(list, listTasks),
        taskCount: listTasks.length,
        doneCount: listTasks.filter(task => !!task.finishTime).length,
        overdueCount: listTasks.filter(task => !task.finishTime && TODAY > task.dueDate).length,
        superviseCount: superviseCountOf(list.id),
      }
    })
}

export function listDetail(id: string) {
  const list = lists.find(item => item.id === id)
  if (!list)
    return null
  const listTasks = tasksOfList(id)
  return {
    ...list,
    superviseStatus: listStatusOf(list, listTasks),
    superviseCount: superviseCountOf(id),
    tasks: listTasks.map(toDetailRow),
    supervises: supervises.filter(item => item.listId === id),
  }
}

/** 单条任务详情（只读），与 web fetchTaskDetail 对应 */
export function taskDetail(id: string) {
  const task = tasks.find(item => item.id === id && !item.deleted)
  return task ? toDetailRow(task) : null
}

export interface TaskFilter {
  year?: string
  source?: string
  dept?: string
  type?: string
  status?: string
  checkStatus?: string
  reportWay?: string
  keyword?: string
  listId?: string
  /** 只看已确认（进展填报页用） */
  confirmedOnly?: boolean
}

export function filterTasks(query: TaskFilter) {
  const year = query.year && query.year !== '全部' ? query.year : ''
  const dept = query.dept && query.dept !== '全部' ? query.dept : ''
  const source = query.source && query.source !== '全部' ? query.source : ''
  const type = query.type && query.type !== '全部' ? query.type : ''
  const status = query.status && query.status !== '全部' ? query.status : ''
  const checkStatus = query.checkStatus && query.checkStatus !== '全部' ? query.checkStatus : ''
  const reportWay = query.reportWay && query.reportWay !== '全部' ? query.reportWay : ''
  const keyword = (query.keyword ?? '').trim().toLowerCase()

  return tasks
    .filter(task => !task.deleted)
    .map(toDetailRow)
    .filter((row) => {
      if (query.listId && row.listId !== query.listId)
        return false
      if (query.confirmedOnly && !row.confirmTime)
        return false
      if (year) {
        const list = lists.find(item => item.id === row.listId)
        if (!list?.submitTime || yearOf(list.submitTime) !== year)
          return false
      }
      if (dept && row.dept !== dept)
        return false
      if (source && row.source !== source)
        return false
      if (type && row.type !== type)
        return false
      if (reportWay && row.reportWay !== reportWay)
        return false
      if (status && row.status !== status)
        return false
      if (checkStatus && row.checkStatus !== checkStatus)
        return false
      if (keyword) {
        const text = `${row.taskNo} ${row.content} ${row.dept} ${row.listName}`.toLowerCase()
        if (!text.includes(keyword))
          return false
      }
      return true
    })
    .sort((a, b) => {
      const order: Record<TaskStatus, number> = { 逾期: 0, 待确认: 1, 进行中: 2, 已完结: 3 }
      if (order[a.status] !== order[b.status])
        return order[a.status] - order[b.status]
      return a.dueDate.localeCompare(b.dueDate)
    })
}

export function taskProgressHistory(taskId: string) {
  const task = tasks.find(item => item.id === taskId)
  return {
    reportWay: task?.reportWay ?? '月报',
    rows: progresses
      .filter(item => item.taskId === taskId)
      .sort((a, b) => b.periodKey.localeCompare(a.periodKey) || b.version - a.version),
  }
}

/* ============================ 变更操作 ============================ */

/** 新建或保存清单（存草稿 / 提交都走这里，提交由 submit 标记） */
export function saveList(draft: TaskListDraft, submit: boolean) {
  const createDate = TODAY
  let list = draft.id ? lists.find(item => item.id === draft.id) : undefined

  if (!list) {
    list = {
      id: nextId('TL'),
      listNo: draft.listNo || `${mmddyy(createDate)}${abbrOf(draft.fromDept)}`,
      name: draft.name,
      fromDept: draft.fromDept,
      submitTime: null,
      createTime: clock(createDate, 9, 0),
    }
    lists.push(list)
  }
  list.name = draft.name
  list.fromDept = draft.fromDept
  list.listNo = draft.listNo || list.listNo

  const existed = tasksOfList(list.id)
  const keepIds = new Set(draft.tasks.map(item => item.id).filter(Boolean) as string[])
  existed.forEach((task) => {
    if (!keepIds.has(task.id))
      task.deleted = true
  })

  draft.tasks.forEach((item) => {
    const abbr = abbrOf(item.dept)
    const target = item.id ? tasks.find(task => task.id === item.id) : undefined
    if (target) {
      Object.assign(target, {
        source: item.source,
        type: item.type,
        basis: item.basis,
        dept: item.dept,
        coDept: item.coDept,
        content: item.content,
        plan: item.plan,
        reportWay: item.reportWay,
        dueDate: item.dueDate,
        deleted: false,
      })
      return
    }
    tasks.push({
      id: nextId('TK'),
      taskNo: item.taskNo || `${mmddyy(createDate)}${abbr}${nextSeq(createDate, abbr)}`,
      listId: list!.id,
      source: item.source,
      type: item.type,
      basis: item.basis,
      dept: item.dept,
      coDept: item.coDept,
      content: item.content,
      plan: item.plan,
      reportWay: item.reportWay,
      dueDate: item.dueDate,
      createTime: clock(createDate, 9, 0),
      confirmTime: null,
      finishTime: null,
      deleted: false,
    })
  })

  if (submit && !list.submitTime)
    list.submitTime = clock(TODAY, 10, 0)
  return {
    id: list.id,
    listNo: list.listNo,
    superviseStatus: listStatusOf(list, tasksOfList(list.id)),
  }
}

export function deleteList(id: string) {
  const target = lists.find(item => item.id === id)
  if (target)
    target.submitTime = null
  tasksOfList(id).forEach((task) => {
    task.deleted = true
  })
  const index = lists.findIndex(item => item.id === id)
  if (index >= 0)
    lists.splice(index, 1)
  return { ok: true }
}

/** 确认任务：写入开始任务时间，状态转进行中 */
export function confirmTask(id: string) {
  const task = tasks.find(item => item.id === id)
  if (!task)
    throw new Error('任务不存在')
  if (!task.confirmTime)
    task.confirmTime = clock(TODAY, 10, 30)
  return toDetailRow(task)
}

/** 更新进展：同周期覆盖更新，旧记录转历史存档（is_current=0, version+1） */
export function saveProgress(
  id: string,
  payload: { isDone: boolean, isFinish: boolean, detail: string, periodKey?: string, reporter?: string },
) {
  const task = tasks.find(item => item.id === id)
  if (!task)
    throw new Error('任务不存在')
  const periodKey = payload.periodKey || (task.reportWay === '月报' ? THIS_MONTH : `${THIS_MONTH}-W4`)
  const samePeriod = progresses.filter(item => item.taskId === id && item.periodKey === periodKey)
  const version = samePeriod.length + 1
  samePeriod.forEach((item) => {
    item.isCurrent = false
  })
  const record: TaskProgress = {
    id: nextId('PG'),
    taskId: id,
    periodType: task.reportWay,
    periodKey,
    isDone: payload.isDone,
    isFinish: payload.isFinish,
    detail: payload.detail,
    checkStatus: '待核查',
    checkLight: '',
    reporter: payload.reporter ?? NAMES[0],
    reportTime: clock(TODAY, 16, 0),
    isCurrent: true,
    version,
  }
  progresses.push(record)
  if (payload.isFinish && !task.finishTime)
    task.finishTime = clock(TODAY, 16, 0)
  if (!payload.isFinish && task.finishTime && monthOf(task.finishTime) === THIS_MONTH) {
    /* 取消完结：回到未完结，状态由时限重新判定 */
    task.finishTime = null
  }
  return toDetailRow(task)
}

/** 核查：置已核查并给红黄绿灯 */
export function checkProgress(
  id: string,
  payload: { checkLight: CheckLight, periodKey?: string },
) {
  const task = tasks.find(item => item.id === id)
  if (!task)
    throw new Error('任务不存在')
  const rows = progresses.filter(
    item => item.taskId === id && item.isCurrent && monthOf(item.periodKey) === THIS_MONTH,
  )
  const target = rows.length ? rows[rows.length - 1] : null
  if (!target)
    throw new Error('该任务当期没有进展记录，无法核查')
  target.checkStatus = '已核查'
  target.checkLight = payload.checkLight
  return toDetailRow(task)
}

/** 发起督办：写入督办记录，督办次数由条数累计 */
export function addSupervise(listId: string, content: string, supervisor = NAMES[1]) {
  const list = lists.find(item => item.id === listId)
  if (!list)
    throw new Error('任务清单不存在')
  supervises.push({
    id: nextId('SV'),
    listId,
    supervisor,
    content: content || SUPERVISE_TEXTS[0],
    time: clock(TODAY, 16, 20),
  })
  return { superviseCount: superviseCountOf(listId) }
}

/* ============================ 统计分析 ============================ */

export interface StatFilter {
  year?: string
  month?: string
  dept?: string
  type?: string
  reportWay?: string
}

function scopedTasks(filter: StatFilter) {
  const year = filter.year || THIS_YEAR
  const dept = filter.dept && filter.dept !== '全部' ? filter.dept : ''
  const type = filter.type && filter.type !== '全部' ? filter.type : ''
  const reportWay = filter.reportWay && filter.reportWay !== '全部' ? filter.reportWay : ''
  return tasks
    .filter(task => !task.deleted)
    .filter((task) => {
      const list = lists.find(item => item.id === task.listId)
      if (!list?.submitTime || yearOf(list.submitTime) !== year)
        return false
      if (dept && task.dept !== dept)
        return false
      if (type && task.type !== type)
        return false
      if (reportWay && task.reportWay !== reportWay)
        return false
      return true
    })
}

/** 任务在某月末是否尚未完结 */
function openAtMonthEnd(task: TaskRow, month: string) {
  return !task.finishTime || monthOf(task.finishTime) > month
}

function reportedIn(taskId: string, month: string) {
  return progresses.some(
    item => item.taskId === taskId && item.isCurrent && monthOf(item.periodKey) === month,
  )
}

const pct = (a: number, b: number) => (b > 0 ? Number(((a / b) * 100).toFixed(1)) : 0)
const unique = (values: string[]) => Array.from(new Set(values))

export function statMonthly(filter: StatFilter): MonthStat {
  const month = filter.month || THIS_MONTH
  const pool = scopedTasks(filter)
  const isCurrentMonth = month === THIS_MONTH
  const end = isCurrentMonth ? TODAY : monthEnd(month)

  const shouldReportPool = pool.filter(
    task => !!task.confirmTime && task.confirmTime <= `${monthEnd(month)} 23:59` && openAtMonthEnd(task, month),
  )
  const reported = shouldReportPool.filter(task => reportedIn(task.id, month))
  const shouldFinish = pool.filter(task => monthOf(task.dueDate) === month)
  const finished = pool.filter(task => !!task.finishTime && monthOf(task.finishTime) === month)
  /* 提前完结：完结日期早于完成时限（不看逾期后补完结） */
  const finishEarly = finished.filter(task => (task.finishTime as string).slice(0, 10) < task.dueDate).length
  const pendingConfirm = pool.filter(task => !task.confirmTime).length
  const newCount = pool.filter(task => monthOf(task.createTime) === month).length

  const overdueNew = pool.filter(
    task => monthOf(task.dueDate) === month && !task.finishTime && task.dueDate <= end,
  )
  const overdueTotal = pool.filter(task => !task.finishTime && TODAY > task.dueDate)
  const pendingCheck = progresses.filter(
    item =>
      item.isCurrent
      && item.checkStatus === '待核查'
      && monthOf(item.periodKey) === month
      && pool.some(task => task.id === item.taskId),
  ).length

  const overdueDepts = unique(overdueTotal.map(task => task.dept)).sort((a, b) => deptOrder(a) - deptOrder(b))

  const prevMonth = addMonths(month, -1)
  const overdueDeptsOf = (target: string) =>
    unique(
      pool
        .filter(task => monthOf(task.dueDate) === target && !task.finishTime && task.dueDate <= end)
        .map(task => task.dept),
    )
  const thisMonthDepts = overdueDeptsOf(month)
  const lastMonthDepts = overdueDeptsOf(prevMonth)
  const twoMonthDepts = thisMonthDepts
    .filter(name => lastMonthDepts.includes(name))
    .sort((a, b) => deptOrder(a) - deptOrder(b))

  /* 督办 ≥2 次处室：该处室所在清单的督办条数合计 ≥2 */
  const superviseDepts = unique(pool.map(task => task.dept))
    .filter((dept) => {
      const listIds = unique(pool.filter(task => task.dept === dept).map(task => task.listId))
      const total = listIds.reduce((sum, listId) => sum + superviseCountOf(listId), 0)
      return total >= 2
    })
    .sort((a, b) => deptOrder(a) - deptOrder(b))

  const statusKeys: TaskStatus[] = ['待确认', '进行中', '逾期', '已完结']
  const statusDist: NameValue[] = statusKeys.map(name => ({
    name,
    value: pool.filter(task => taskStatusOf(task) === name).length,
  }))

  const deptBars: DeptBar[] = unique(pool.map(task => task.dept))
    .map((name) => {
      const own = pool.filter(task => task.dept === name)
      return {
        name,
        total: own.length,
        done: own.filter(task => !!task.finishTime && monthOf(task.finishTime) === month).length,
      }
    })
    /* 不按总数倒序：按处室字典顺序（局机关→直属单位） */
    .sort((a, b) => deptOrder(a.name) - deptOrder(b.name))

  return {
    month,
    kpi: {
      shouldReport: shouldReportPool.length,
      reported: reported.length,
      reportRate: pct(reported.length, shouldReportPool.length),
      missReport: shouldReportPool.length - reported.length,
      shouldFinish: shouldFinish.length,
      finished: finished.length,
      finishEarly,
      finishRate: pct(finished.length, shouldFinish.length),
      pendingConfirm,
      newCount,
    },
    monitor: {
      overdueNew: overdueNew.length,
      overdueTotal: overdueTotal.length,
      pendingCheck,
      overdueDepts,
      twoMonthDepts,
      superviseDepts,
    },
    statusDist,
    deptBars,
  }
}

export function statYearly(filter: StatFilter): YearStat {
  const year = filter.year || THIS_YEAR
  const pool = scopedTasks({ ...filter, year })
  const finishedTasks = pool.filter(task => !!task.finishTime && yearOf(task.finishTime) === year)
  const shouldFinish = pool.filter(task => yearOf(task.dueDate) === year)
  const overdue = shouldFinish.filter(task => !task.finishTime && TODAY > task.dueDate)

  const durations = finishedTasks
    .filter(task => !!task.confirmTime)
    .map(task => daysBetween(task.confirmTime as string, task.finishTime as string))
  const avgDays = durations.length
    ? Number((durations.reduce((sum, item) => sum + item, 0) / durations.length).toFixed(1))
    : 0

  const deptNames = unique(pool.map(task => task.dept))
  const deptRank: DeptRank[] = deptNames
    .map((name) => {
      const own = pool.filter(task => task.dept === name)
      const ownShould = own.filter(task => yearOf(task.dueDate) === year)
      const ownDone = own.filter(task => !!task.finishTime && yearOf(task.finishTime) === year)
      return {
        name,
        total: own.length,
        done: ownDone.length,
        rate: pct(ownDone.length, ownShould.length || own.length),
      }
    })
    .sort((a, b) => b.rate - a.rate || b.total - a.total)

  const groupBy = (field: 'type' | 'source'): NameValue[] => {
    const keys = unique(pool.map(task => task[field]))
    return keys
      .map(name => ({ name, value: pool.filter(task => task[field] === name).length }))
      .sort((a, b) => b.value - a.value)
  }

  const trend: TrendPoint[] = Array.from({ length: 12 }, (_, index) => {
    const month = `${year}-${pad(index + 1)}`
    const shouldReport = pool.filter(
      task => !!task.confirmTime && task.confirmTime.slice(0, 7) <= month && openAtMonthEnd(task, month),
    )
    return {
      month: `${index + 1} 月`,
      shouldReport: shouldReport.length,
      reported: shouldReport.filter(task => reportedIn(task.id, month)).length,
      finished: pool.filter(task => !!task.finishTime && monthOf(task.finishTime) === month).length,
    }
  })

  return {
    year,
    kpi: {
      total: pool.length,
      shouldFinish: shouldFinish.length,
      finished: finishedTasks.length,
      finishRate: pct(finishedTasks.length, shouldFinish.length),
      overdue: overdue.length,
      avgDays,
    },
    deptRank,
    typeDist: groupBy('type'),
    sourceDist: groupBy('source'),
    trend,
  }
}

/** 年度可选值：按清单提交年份倒序 */
export function yearOptions() {
  const years = unique(lists.filter(item => !!item.submitTime).map(item => yearOf(item.submitTime as string)))
  if (!years.includes(THIS_YEAR))
    years.push(THIS_YEAR)
  return years.sort((a, b) => b.localeCompare(a))
}

/** 新建清单时预览编号：mmddyy + 发起处室缩写 */
export function nextListNo(deptName: string) {
  return `${mmddyy(TODAY)}${abbrOf(deptName)}`
}

/** 新建子任务时预览编号：mmddyy + 任务处室缩写 + 3 位流水（同处室同日期内自增） */
export function nextTaskNo(deptName: string) {
  const abbr = abbrOf(deptName)
  const used = tasks.filter(task => task.taskNo.startsWith(`${mmddyy(TODAY)}${abbr}`)).length
  return `${mmddyy(TODAY)}${abbr}${String(used + 1).padStart(3, '0')}`
}

/** 统计口径说明（「下载模板」导出用） */
export function statTemplateRows() {
  return [
    { code: '1', name: '本月应报总数', unit: '条', rule: '已下发、已确认接收、截至本月末尚未完结的任务数，每条计 1 条' },
    { code: '2', name: '本月已填报数', unit: '条', rule: '应报任务中本月至少提交过一次进展的任务数，同月多次仍计 1 条' },
    { code: '3', name: '填报完成率', unit: '%', rule: '本月已填报数 ÷ 本月应报总数' },
    { code: '4', name: '本月漏报总数', unit: '条', rule: '本月应报总数 − 本月已填报数' },
    { code: '5', name: '本月应完成任务数', unit: '条', rule: '任务完成时限落在本月的任务数' },
    { code: '6', name: '本月实际完成数', unit: '条', rule: '本月内被标记完结的任务数' },
    { code: '7', name: '本月完成率', unit: '%', rule: '本月实际完成数 ÷ 本月应完成任务数' },
    { code: '8', name: '待确认任务数', unit: '条', rule: '当前仍未被任务处室确认接收的任务数，看存量' },
    { code: '9', name: '本月新增总数', unit: '条', rule: '本月新建的任务数，已删除不计' },
    { code: '10', name: '逾期任务数', unit: '条', rule: '本月内新进入逾期的任务数' },
    { code: '11', name: '逾期任务总数', unit: '条', rule: '当前全部已超完成时限且未完结的任务数' },
    { code: '12', name: '核查任务数', unit: '条', rule: '已提交进展但尚未核查的进展条数，按条计' },
    { code: '13', name: '逾期责任处室', unit: '个', rule: '当前有逾期任务的处室清单，同处室只出现一次' },
    { code: '14', name: '连续两月逾期处室', unit: '个', rule: '本月与上月都出现过逾期任务的处室' },
    { code: '15', name: '督办≥2次处室', unit: '个', rule: '所属任务清单被督办累计达到 2 次及以上的处室' },
    { code: '16', name: '任务进度状态', unit: '条/%', rule: '按任务状态分组，占比＝该类条数 ÷ 合计' },
    { code: '17', name: '处室任务完成情况', unit: '条', rule: '按任务处室分组，对比任务总数与本月完成数，按处室字典顺序' },
    { code: '18', name: '年度任务总数', unit: '条', rule: '任务年度为所选年度的任务数' },
    { code: '19', name: '年度应完成任务数', unit: '条', rule: '完成时限落在该年度的任务数' },
    { code: '20', name: '年度完成数/完成率', unit: '条/%', rule: '该年度内完结的任务数 ÷ 年度应完成任务数' },
    { code: '21', name: '年度逾期任务数', unit: '条', rule: '时限在该年度、至今未完结且已超期的任务数' },
    { code: '22', name: '平均办结时长', unit: '天', rule: '已完结任务从确认接收到完结的平均天数' },
    { code: '23', name: '处室完成率排名', unit: '条/%', rule: '按处室算年度完成率，从高到低排序' },
    { code: '24', name: '任务类型/来源分布', unit: '条/%', rule: '按任务类型、任务来源分组统计条数与占比' },
    { code: '25', name: '月度趋势', unit: '条', rule: '1-12 月分别算应报数、已填报数、完成数' },
  ]
}

export const TASK_SOURCE_OPTIONS = SOURCES
export const TASK_TYPE_OPTIONS = TYPES

/* ============================ 督办榜（移动端口径，源数据同 web） ============================ */

export interface SuperviseFilter {
  year?: string
  /** 督办发生月份 YYYY-MM；不传＝整年累计（与 web「督办≥2次处室」同式） */
  month?: string
  dept?: string
}

export interface SuperviseUnit {
  name: string
  count: number
}

export interface SuperviseSummary {
  /** 全局督办总数：所涉及清单的督办记录条数合计（web 原生口径 superviseCountOf） */
  total: number
  /** 涉及单位数：被督办清单覆盖到的处室数 */
  unitCount: number
  /** 各单位被督办清单数＝该处室承接任务涉及到的被督办清单个数（按清单去重） */
  units: SuperviseUnit[]
}

/**
 * 督办榜汇总：web 的督办记录只挂在任务清单上（listId），没有「处室督办次数」这个指标，
 * 因此这里不按清单督办条数向处室累加（同一清单下有多个处室的任务会重复计数），
 * 改成处室维度可自洽的口径：
 * - 各单位数值＝该处室承接任务涉及到的被督办清单个数（按 listId 去重，无重复计数）；
 * - 全局督办总数＝所涉及清单的督办记录条数合计（web 原生 superviseCountOf 汇总）；
 * - 涉及单位数＝被督办清单覆盖到的处室数。
 * 不传月份＝整年累计；传月份＝只认该月产生过督办记录的清单。
 */
export function superviseSummary(filter: SuperviseFilter): SuperviseSummary {
  const year = filter.year || THIS_YEAR
  const dept = filter.dept && filter.dept !== '全部' ? filter.dept : ''
  const pool = tasks.filter((task) => {
    if (task.deleted)
      return false
    const list = lists.find(item => item.id === task.listId)
    if (!list?.submitTime || yearOf(list.submitTime) !== year)
      return false
    if (dept && task.dept !== dept)
      return false
    return true
  })

  const month = filter.month
  /** 该清单是否有督办记录 */
  const isSupervised = (listId: string) =>
    month
      ? supervises.some(item => item.listId === listId && monthOf(item.time) === month)
      : superviseCountOf(listId) > 0
  /** 该清单的督办条数 */
  const superviseTimesOf = (listId: string) =>
    month
      ? supervises.filter(item => item.listId === listId && monthOf(item.time) === month).length
      : superviseCountOf(listId)

  const units = unique(pool.map(task => task.dept))
    .map((name) => {
      const listIds = unique(pool.filter(task => task.dept === name).map(task => task.listId))
      return { name, count: listIds.filter(isSupervised).length }
    })
    .filter(unit => unit.count > 0)
    .sort((a, b) => b.count - a.count || deptOrder(a.name) - deptOrder(b.name))

  const listIds = unique(pool.map(task => task.listId)).filter(isSupervised)
  const total = listIds.reduce((sum, listId) => sum + superviseTimesOf(listId), 0)

  return { total, unitCount: units.length, units }
}
