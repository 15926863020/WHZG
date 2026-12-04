/**
 * 门户业务蓝本数据。口径取自《数字住更统一门户（一期）完整版 PRD》：
 * 房屋交易 92,190 套、租赁住房 112.23 万套（间）、公租房 59,864 套、
 * 市政工程 106 个、城市更新 182 个片区 / 668 个项目。
 */
import { publicPath } from '@jeesite/core/utils/env'
import { DISTRICTS } from './base'
import type {
  AiCase,
  AiDoc,
  AppItem,
  CatalogCategory,
  DashboardData,
  DatasetField,
  DatasetItem,
  FavoriteCatalogGroup,
  FavoriteCatalogItem,
  MapDistrict,
  MapProject,
  MeetingBooking,
  MeetingRoom,
  MessageItem,
  NewsItem,
} from '@jeesite/core/portal/types/domain'

/* ============ 会议日程 ============ */

/** 会议室（按房间号正序） */
export const MEETING_ROOMS: MeetingRoom[] = [
  { id: 'MR-1101', code: '1101', name: '第一会议室', seats: 55 },
  { id: 'MR-1102', code: '1102', name: '第三会议室（接待）', seats: 12 },
  { id: 'MR-1103', code: '1103', name: '第二会议室', seats: 88 },
  { id: 'MR-1104', code: '1104', name: '第四会议室', seats: 40 },
  { id: 'MR-1105', code: '1105', name: '第五会议室', seats: 30 },
  { id: 'MR-1106', code: '1106', name: '第六会议室', seats: 24 },
  { id: 'MR-1107', code: '1107', name: '视频会议室', seats: 18 },
  { id: 'MR-1108', code: '1108', name: '党员活动室', seats: 36 },
]

/** 会议室预定：dayOffset 为相对今天的天数（0 = 当天） */
export const MEETING_SEEDS: Array<MeetingBooking & { dayOffset: number }> = [
  /* 当天 */
  { id: 'MB-01', dayOffset: 0, roomId: 'MR-1101', applicant: '安海波', start: '09:00', end: '12:00', purpose: '系统整治' },
  { id: 'MB-02', dayOffset: 0, roomId: 'MR-1101', applicant: '李敏', start: '14:30', end: '16:00', purpose: '城市更新项目周调度' },
  { id: 'MB-03', dayOffset: 0, roomId: 'MR-1102', applicant: '王凯杰', start: '10:00', end: '11:30', purpose: '接待省厅调研组' },
  { id: 'MB-04', dayOffset: 0, roomId: 'MR-1103', applicant: '张莉', start: '08:30', end: '10:00', purpose: '房屋安全隐患排查例会' },
  { id: 'MB-05', dayOffset: 0, roomId: 'MR-1103', applicant: '陈志刚', start: '13:30', end: '15:30', purpose: '数智住更平台建设评审' },
  { id: 'MB-06', dayOffset: 0, roomId: 'MR-1102', applicant: '刘芷若', start: '15:00', end: '17:00', purpose: '物业服务信用评价研讨' },
  { id: 'MB-16', dayOffset: 0, roomId: 'MR-1105', applicant: '胡靖', start: '09:30', end: '11:00', purpose: '物业服务质量抽查调度' },
  { id: 'MB-17', dayOffset: 0, roomId: 'MR-1106', applicant: '徐蕾', start: '14:00', end: '15:00', purpose: '数据目录编目会商' },
  { id: 'MB-18', dayOffset: 0, roomId: 'MR-1107', applicant: '郑楠', start: '10:30', end: '12:00', purpose: '区局视频联调' },
  /* 第二天 */
  { id: 'MB-07', dayOffset: 1, roomId: 'MR-1101', applicant: '周敏', start: '09:30', end: '11:00', purpose: '城市更新专项债申报' },
  { id: 'MB-08', dayOffset: 1, roomId: 'MR-1103', applicant: '黄涛', start: '14:00', end: '16:30', purpose: '市政工程季度调度' },
  /* 第二天：接待室 + 第四会议室 */
  { id: 'MB-09', dayOffset: 2, roomId: 'MR-1102', applicant: '陈曦', start: '09:00', end: '10:00', purpose: '信访案件会商' },
  { id: 'MB-10', dayOffset: 2, roomId: 'MR-1104', applicant: '吴磊', start: '15:00', end: '17:00', purpose: '物业服务考核评议' },
  /* 第三天 */
  { id: 'MB-11', dayOffset: 3, roomId: 'MR-1103', applicant: '郑楠', start: '09:30', end: '11:30', purpose: '数据目录资源编目审核' },
  /* 第四天 */
  { id: 'MB-12', dayOffset: 4, roomId: 'MR-1101', applicant: '何静', start: '10:00', end: '12:00', purpose: '住房保障政策宣讲' },
  { id: 'MB-13', dayOffset: 4, roomId: 'MR-1104', applicant: '孙鹏', start: '14:00', end: '15:30', purpose: '房屋安全鉴定复核' },
  /* 第五天：接待室 */
  { id: 'MB-14', dayOffset: 5, roomId: 'MR-1102', applicant: '邓超', start: '09:30', end: '11:00', purpose: '开发企业座谈' },
  /* 第六天 */
  { id: 'MB-15', dayOffset: 6, roomId: 'MR-1103', applicant: '罗鑫', start: '14:30', end: '17:00', purpose: '平台上线演练' },
]

/* ============ 住更资讯 ============ */

export const NEWS: NewsItem[] = [
  {
    id: 'NW-009',
    title: '数智赋能招投标 智慧监管启新程——市住更局顺利召开市政工程招标投标监管系统业务培训会',
    summary:
      '12 月 1 日，市住更局行政审批处联合市招标中心召开市政工程招标投标监督管理系统业务培训会，各区招投标监管部门及相关单位约 60 人参会。',
    category: '工作动态',
    source: '市招标中心',
    publishedAt: '2026-12-02 17:19',
    views: 132,
    tags: ['招投标监管', '业务培训'],
    content: [
      '根据国家、省、市关于加强招投标管理、推进数智化应用的工作部署和推进招标投标领域突出问题系统整治工作要求，市住更局组织完成了全市市政工程招标投标监督管理系统升级改造。为抓实系统推广运用，持续提升监管队伍业务能力，按照《2026 年深化拓展干部素质提升业务培训活动实施方案》培训安排，12 月 1 日，市住更局行政审批处联合市招标中心组织各区招投标监管部门召开专题业务培训会。市住更局行政审批处二级调研员周军，市招标中心领导和全体干部职工、市智能中心相关系统培训专家以及各区招投标监管负责人共约 60 人参会。',
      {
        image: `${publicPath}/resource/img/news/bidding-training-01.jpg`,
        alt: '市政工程招标投标监督管理系统业务培训会现场',
      },
      '培训会上，市招标中心副主任付建华介绍系统升级改造总体情况，并就系统推广应用提出工作要求。一要提高思想认识，深刻领会招投标数智化监管重要意义。推进数智化监管是中央、省、市及局党组明确部署任务，探索「人工智能+」监管模式，是规范招标投标监管、提升治理效能的重要支撑。二要聚焦重点方向，准确把握智慧监管建设路径。武汉市市政工程招标投标监督管理系统正式投用，标志我市市政工程招投标智慧监管迈入新阶段、开启新起点。要依托监管平台打通标前、标中、标后全业务链条，构建事前预警、事中管控、事后溯源的一体化智能监管体系。三要压实工作责任，有力推动系统落地见行见效。各区监管部门要坚持依托系统开展监管工作，做到账号应登尽登、信息应录尽录、项目应纳尽纳，确保系统常态规范运用。',
      {
        image: `${publicPath}/resource/img/news/bidding-training-02.jpg`,
        alt: '各区招投标监管部门参会人员',
      },
      '随后，市智能中心系统培训专家王烁对武汉市市政工程招标投标监督管理系统各项业务功能、操作流程开展详细讲解演示，现场答疑交流，帮助参会人员吃透功能模块、熟练操作应用。',
      '此次培训会的顺利举办，既是推行「人工智能+监管」，通过数智赋能，强化招投标系统整治的重要抓手，标志着我市市政工程招标投标监管工作迈上智慧化发展新台阶；也是深化「干部素质提升年」，打造「四气」课堂党建品牌，坚持党建引领赋能干部素质提升的重要举措。下一步，全市招投标监管战线将以本次培训为契机，持续深化智能监管场景运用，做实做细全流程数字化监管，不断补齐监管短板、创新监管方式，持续规范市政工程招标投标市场秩序，以数智赋能推动招投标监管提质增效。',
    ],
  },
  {
    id: 'NW-001',
    title: '以案为鉴鸣警钟 以案促改筑防线——市物业指导中心召开物业服务领域警示教育会',
    summary: '会议通报了近年来物业服务领域典型问题案例，要求全市物业服务企业对照自查、限期整改。',
    category: '工作动态',
    source: '市物业指导中心',
    publishedAt: '2026-11-26 09:20',
    views: 98,
    tags: ['物业服务', '警示教育'],
    content: [
      '11 月 25 日，市物业指导中心组织召开全市物业服务领域警示教育会，各区物业主管部门及重点物业服务企业负责人参加会议。',
      '会议通报了近年来物业服务领域收费不规范、服务不到位、公共收益管理混乱等典型问题案例，逐案剖析问题根源与整改要求。',
      '会议要求，全市物业服务企业要对照案例开展自查自纠，12 月底前完成问题整改并报属地主管部门备案。',
    ],
  },
  {
    id: 'NW-002',
    title: '党课宣讲进社区 暖心慰问送温情——市房屋安全管理中心赴江汉区开展结对共建',
    summary: '党员骨干走进社区讲党课、访住户，同步开展房屋安全知识宣传与困难家庭慰问。',
    category: '工作动态',
    source: '市房屋安全管理中心',
    publishedAt: '2026-11-26 08:40',
    views: 30,
    tags: ['结对共建', '房屋安全'],
    content: [
      '近日，市房屋安全管理中心组织党员骨干赴江汉区常青花园社区开展结对共建活动。',
      '活动现场，党员代表围绕房屋使用安全为社区居民讲授专题党课，并发放房屋安全使用手册 500 余份。',
      '活动期间，中心还走访慰问了 12 户困难家庭，实地查看房屋安全状况，对存在隐患的房屋现场登记并纳入管控。',
    ],
  },
  {
    id: 'NW-003',
    title: '立足城市更新实践 构建管廊造价参考体系——市招标中心发布城市更新工程造价指标',
    summary: '首批发布 6 类城市更新工程造价指标，为更新项目投资估算与招标控制价编制提供参考。',
    category: '工作动态',
    source: '市招标中心',
    publishedAt: '2026-11-25 15:10',
    views: 45,
    tags: ['城市更新', '造价指标'],
    content: [
      '为破解城市更新项目造价缺乏统一参考的问题，市招标中心结合近年更新项目实施数据，编制完成首批城市更新工程造价指标。',
      '指标覆盖老旧小区改造、历史建筑修缮、管廊建设、完整社区提升等 6 类工程，明确各分部分项工程的造价区间与影响因素。',
      '指标已在市局门户发布，供各区局、实施主体在投资估算、方案比选与招标控制价编制中参考使用。',
    ],
  },
  {
    id: 'NW-004',
    title: '走湘鄂西红色路 做新时代职教人——市建设学校赴洪湖市瞿家湾开展红色教育',
    summary: '教职工走进湘鄂西革命根据地旧址，重温革命历史，开展现场教学与主题研讨。',
    category: '工作动态',
    source: '市建设学校',
    publishedAt: '2026-11-24 10:30',
    views: 83,
    tags: ['红色教育', '队伍建设'],
    content: [
      '11 月 22 日至 23 日，市建设学校组织教职工赴洪湖市瞿家湾湘鄂西革命根据地旧址开展红色教育活动。',
      '参加人员参观了湘鄂西苏区革命历史纪念馆，聆听现场教学，重温入党誓词，并结合职业教育工作实际开展主题研讨。',
      '大家表示，要把红色精神转化为教书育人的实际行动，为住更行业培养更多高素质技术技能人才。',
    ],
  },
  {
    id: 'NW-005',
    title: '把主题党日开进盾构施工现场 联学共建聚力破解民生工程建设难题',
    summary: '建设、施工、监理三方党组织在盾构施工现场开展联学共建，现场协调解决管线迁改等难题。',
    category: '工作动态',
    source: '市市政工程质量监督站',
    publishedAt: '2026-11-23 16:05',
    views: 120,
    tags: ['主题党日', '市政工程'],
    content: [
      '11 月 21 日，市市政工程质量监督站党支部联合项目建设、施工、监理单位党组织，在轨道交通配套盾构施工现场开展主题党日活动。',
      '活动围绕工程质量安全管控开展联学研讨，三方现场梳理管线迁改、渣土运输、夜间施工噪声等 6 项难题，逐项明确责任单位与办结时限。',
      '通过联学共建，把组织优势转化为攻坚合力，推动民生工程建设提速增效。',
    ],
  },
  {
    id: 'NW-006',
    title: '提升信访业务能力 守牢物业民生底线——市物业指导中心举办信访业务培训',
    summary: '培训围绕物业类信访件受理、办理、回访全流程开展实操讲解，120 余名业务骨干参加。',
    category: '工作动态',
    source: '市物业指导中心',
    publishedAt: '2026-11-22 09:15',
    views: 76,
    tags: ['信访', '业务培训'],
    content: [
      '为提升物业领域信访办理质效，市物业指导中心举办信访业务专题培训，各区物业主管部门及重点企业 120 余名业务骨干参加。',
      '培训围绕物业类信访件的受理登记、分类转办、限时办结、满意度回访等环节开展实操讲解，并剖析典型重复投诉案例。',
      '培训要求，各单位要落实首接负责制，对群众反映的电梯、消防、停车等高频问题做到接诉即办、办后回访。',
    ],
  },
  {
    id: 'NW-007',
    title: '全市城镇房屋安全隐患排查整治工作推进会召开',
    summary: '会议要求 12 月底前完成城镇房屋安全隐患全覆盖排查，C、D 级危房严格落实「一房一策」。',
    category: '通知公告',
    source: '市房屋安全管理中心',
    publishedAt: '2026-11-21 14:20',
    views: 152,
    tags: ['房屋安全', '排查整治'],
    content: [
      '11 月 20 日，全市城镇房屋安全隐患排查整治工作推进会召开，通报各区排查进展并部署下阶段重点任务。',
      '会议指出，全市已排查城镇房屋 12.6 万栋，发现 C、D 级危房 386 栋，均已落实管控措施。',
      '会议要求，各区要于 12 月底前完成全覆盖排查，对 C、D 级危房严格落实「一房一策」，做到该停用的停用、该加固的加固、该拆除的拆除。',
    ],
  },
  {
    id: 'NW-008',
    title: '关于做好 2026 年冬季城镇房屋安全防范工作的通知',
    summary: '要求各区于 12 月底前完成隐患排查，重点排查 2000 年以前建成的砖混结构住宅等房屋。',
    category: '通知公告',
    source: '市住房和城市更新局',
    publishedAt: '2026-11-20 09:00',
    views: 268,
    tags: ['房屋安全', '冬季防范'],
    content: [
      '冬季是房屋安全事故易发期。为切实保障人民群众生命财产安全，现就做好 2026 年冬季城镇房屋安全防范工作通知如下。',
      '各区要于 12 月底前完成城镇房屋安全隐患全覆盖排查，重点排查 2000 年以前建成的砖混结构住宅、经营性自建房、改变用途的房屋。',
      '对排查出的 C、D 级危房，要严格落实「一房一策」管控措施，同时做好应急值守与信息报送，重大情况及时上报。',
    ],
  },
]

/* ============ 数据目录 ============ */

const FIELD_SETS: Record<string, DatasetField[]> = {
  deal: [
    { name: 'contract_no', label: '合同编号', type: 'String', description: '网签合同唯一编号' },
    { name: 'district', label: '所在区', type: 'String', description: '房屋所在行政区' },
    { name: 'project_name', label: '项目名称', type: 'String', description: '新建商品房项目名称' },
    { name: 'house_type', label: '房屋类型', type: 'String', description: '住宅 / 商业 / 办公' },
    { name: 'area', label: '建筑面积', type: 'Decimal', description: '单位：平方米' },
    { name: 'price', label: '成交单价', type: 'Decimal', description: '单位：元/平方米' },
    { name: 'sign_date', label: '网签时间', type: 'DateTime', description: '合同网签时间' },
  ],
  rent: [
    { name: 'contract_no', label: '租赁合同编号', type: 'String', description: '租赁合同唯一编号' },
    { name: 'district', label: '所在区', type: 'String', description: '房源所在行政区' },
    { name: 'rent', label: '月租金', type: 'Decimal', description: '单位：元/月' },
    { name: 'area', label: '建筑面积', type: 'Decimal', description: '单位：平方米' },
    { name: 'rent_type', label: '租赁类型', type: 'String', description: '整租 / 合租' },
    { name: 'start_date', label: '起租日期', type: 'Date', description: '合同起租日期' },
  ],
  security: [
    { name: 'family_no', label: '保障家庭编号', type: 'String', description: '保障对象唯一编号' },
    { name: 'district', label: '所在区', type: 'String', description: '所属行政区' },
    { name: 'house_type', label: '保障类型', type: 'String', description: '公租房 / 保障性租赁住房 / 租赁补贴' },
    { name: 'household_size', label: '家庭人数', type: 'Int', description: '保障家庭人口数' },
    { name: 'subsidy', label: '补贴金额', type: 'Decimal', description: '单位：元/月' },
  ],
  urban: [
    { name: 'unit_code', label: '更新单元编号', type: 'String', description: '城市更新单元唯一编号' },
    { name: 'unit_name', label: '更新单元名称', type: 'String', description: '单元名称' },
    { name: 'district', label: '所在区', type: 'String', description: '所属行政区' },
    { name: 'range_area', label: '更新范围', type: 'Decimal', description: '单位：公顷' },
    { name: 'households', label: '涉及户数', type: 'Int', description: '涉及居民户数' },
    { name: 'progress', label: '实施进度', type: 'String', description: '前期 / 实施 / 完工' },
  ],
  works: [
    { name: 'project_code', label: '工程编号', type: 'String', description: '市政工程唯一编号' },
    { name: 'project_name', label: '工程名称', type: 'String', description: '市政工程名称' },
    { name: 'district', label: '所在区', type: 'String', description: '所属行政区' },
    { name: 'category', label: '工程类别', type: 'String', description: '道路 / 排水 / 桥梁 / 亮化' },
    { name: 'investment', label: '总投资', type: 'Decimal', description: '单位：万元' },
    { name: 'status', label: '建设状态', type: 'String', description: '在建 / 完工 / 前期' },
  ],
  property: [
    { name: 'company_name', label: '物业企业名称', type: 'String', description: '物业服务企业全称' },
    { name: 'district', label: '所在区', type: 'String', description: '所属行政区' },
    { name: 'project_count', label: '服务项目数', type: 'Int', description: '在管项目数量' },
    { name: 'credit_score', label: '信用评分', type: 'Decimal', description: '信用评价得分' },
    { name: 'complaints', label: '投诉件数', type: 'Int', description: '年度有效投诉件数' },
  ],
  safety: [
    { name: 'building_code', label: '房屋编码', type: 'String', description: '城镇房屋唯一编码' },
    { name: 'district', label: '所在区', type: 'String', description: '所属行政区' },
    { name: 'build_year', label: '建成年份', type: 'Int', description: '房屋竣工年份' },
    { name: 'structure', label: '结构类型', type: 'String', description: '砖混 / 框架 / 剪力墙' },
    { name: 'danger_level', label: '危房等级', type: 'String', description: 'A / B / C / D 级' },
  ],
  zjj: [
    { name: 'approval_no', label: '审批文号', type: 'String', description: '建设项目审批文号' },
    { name: 'project_name', label: '项目名称', type: 'String', description: '建设项目全称' },
    { name: 'district', label: '所在区', type: 'String', description: '项目所在行政区' },
    { name: 'land_use', label: '用地性质', type: 'String', description: '居住 / 商业 / 公共服务' },
    { name: 'build_area', label: '建筑面积', type: 'Decimal', description: '单位：平方米' },
    { name: 'approve_date', label: '审批日期', type: 'Date', description: '审批通过日期' },
  ],
  rsj: [
    { name: 'unit_code', label: '单位编号', type: 'String', description: '参保单位唯一编号' },
    { name: 'unit_name', label: '单位名称', type: 'String', description: '参保单位全称' },
    { name: 'district', label: '所在区', type: 'String', description: '单位参保所属区' },
    { name: 'insured_count', label: '参保人数', type: 'Int', description: '单位参保职工人数' },
    { name: 'industry', label: '行业类别', type: 'String', description: '国民经济行业分类' },
  ],
  hq: [
    { name: 'batch_no', label: '批次编号', type: 'String', description: '数据集加工批次编号' },
    { name: 'subject', label: '专题名称', type: 'String', description: '所属专题子集名称' },
    { name: 'indicator_count', label: '指标数量', type: 'Int', description: '纳入指标个数' },
    { name: 'record_count', label: '记录数', type: 'Int', description: '数据集记录条数' },
    { name: 'quality_score', label: '质量得分', type: 'Decimal', description: '按完整性 / 准确性评分' },
    { name: 'update_date', label: '更新日期', type: 'Date', description: '最近一次加工更新日期' },
  ],
}

const DATASET_SEEDS: Array<[string, string, string, string, DatasetItem['level'], DatasetItem['updateCycle'], DatasetItem['format'], number, string]> = [
  ['城市更新单元基础信息', 'urban', '城市更新', '更新单元', '无条件开放', '每月', 'API', 182, '城市更新处'],
  ['城市更新项目实施进度信息', 'urban', '城市更新', '更新项目', '无条件开放', '每周', 'API', 668, '城市更新处'],
  ['老旧小区改造项目清单', 'urban', '城市更新', '老旧小区', '无条件开放', '每季', 'CSV', 1286, '城市更新处'],
  ['历史建筑保护名录', 'urban', '城市更新', '历史保护', '无条件开放', '每季', 'CSV', 246, '城市更新处'],
  ['城市更新专项规划成果', 'urban', '城市更新', '规划成果', '有条件开放', '每季', 'CSV', 46, '城市更新处'],
  ['完整社区建设试点信息', 'urban', '城市更新', '完整社区', '无条件开放', '每季', 'CSV', 128, '城市更新处'],
  ['市政道路工程项目信息', 'works', '市政工程', '道路工程', '无条件开放', '每周', 'API', 106, '市政工程处'],
  ['排水管网改造工程信息', 'works', '市政工程', '排水工程', '无条件开放', '每周', 'API', 84, '市政工程处'],
  ['城市桥梁基础信息', 'works', '市政工程', '桥梁工程', '无条件开放', '每季', 'CSV', 386, '市政工程处'],
  ['城市照明设施台账', 'works', '市政工程', '亮化工程', '无条件开放', '每月', 'CSV', 12486, '市政工程处'],
  ['市政基础设施补短板项目库', 'works', '市政工程', '项目储备', '有条件开放', '每月', 'API', 286, '市政工程处'],
  ['新建商品房网签备案信息', 'deal', '房屋管理', '商品房交易', '有条件开放', '每日', 'API', 92190, '房产交易中心'],
  ['存量房买卖合同备案信息', 'deal', '房屋管理', '存量房交易', '有条件开放', '每日', 'API', 74620, '房产交易中心'],
  ['商品房预售许可信息', 'deal', '房屋管理', '预售管理', '无条件开放', '每周', 'CSV', 1286, '审批处'],
  ['房地产开发企业资质信息', 'deal', '房屋管理', '企业资质', '无条件开放', '每月', 'CSV', 862, '房产交易中心'],
  ['新建商品房价格备案信息', 'deal', '房屋管理', '价格备案', '有条件开放', '每周', 'API', 4862, '房产交易中心'],
  ['二手房交易资金监管信息', 'deal', '房屋管理', '资金监管', '不予开放', '每日', '库表', 62480, '房产交易中心'],
  ['房地产经纪机构备案信息', 'deal', '房屋管理', '经纪机构', '无条件开放', '每月', 'CSV', 3862, '房产交易中心'],
  ['住房租赁合同备案信息', 'rent', '房屋管理', '租赁市场', '有条件开放', '每日', 'API', 48216, '房产交易中心'],
  ['公租房在保家庭信息', 'security', '房屋管理', '公租房', '不予开放', '每月', '库表', 59864, '住房保障中心'],
  ['公租房房源分布信息', 'security', '房屋管理', '公租房', '无条件开放', '每季', 'CSV', 8642, '住房保障中心'],
  ['保障性租赁住房房源信息', 'security', '房屋管理', '保障性租赁住房', '无条件开放', '每月', 'API', 1122300, '住房保障中心'],
  ['租赁补贴发放信息', 'security', '房屋管理', '租赁补贴', '不予开放', '每月', '库表', 28640, '住房保障中心'],
  ['人才公寓认定信息', 'security', '房屋管理', '人才公寓', '有条件开放', '每月', 'CSV', 16200, '住房保障中心'],
  ['住房公积金缴存单位信息', 'security', '房屋管理', '公积金', '有条件开放', '每月', 'API', 86420, '住房保障中心'],
  ['公积金贷款与提取信息', 'security', '房屋管理', '公积金', '不予开放', '每日', '库表', 286400, '住房保障中心'],
  ['住房保障申请轮候信息', 'security', '房屋管理', '轮候管理', '不予开放', '每日', '库表', 42680, '住房保障中心'],
  ['物业服务企业信用信息', 'property', '房屋管理', '企业信用', '无条件开放', '每月', 'API', 1286, '房屋管理处'],
  ['住宅小区基本信息', 'property', '房屋管理', '小区台账', '有条件开放', '每月', 'API', 4286, '房屋管理处'],
  ['物业服务投诉处理信息', 'property', '房屋管理', '投诉处理', '不予开放', '每日', '库表', 8642, '房屋管理处'],
  ['住宅专项维修资金信息', 'property', '房屋管理', '维修资金', '不予开放', '每月', '库表', 1286400, '房屋管理处'],
  ['城镇房屋安全排查信息', 'safety', '房屋管理', '安全排查', '有条件开放', '每月', 'API', 386240, '质安处'],
  ['危险房屋管控信息', 'safety', '房屋管理', '危房管控', '不予开放', '每周', '库表', 1286, '质安处'],
  ['房屋安全鉴定机构名录', 'safety', '房屋管理', '鉴定机构', '无条件开放', '每季', 'CSV', 62, '质安处'],
  ['白蚁防治服务信息', 'safety', '房屋管理', '白蚁防治', '无条件开放', '每季', 'CSV', 386, '房屋管理处'],
  ['建设项目用地预审与选址意见', 'zjj', '资建局', '建设项目审批', '有条件开放', '每周', 'API', 2680, '市自然资源和城乡建设局'],
  ['建设工程规划许可信息', 'zjj', '资建局', '建设项目审批', '有条件开放', '每周', 'API', 3460, '市自然资源和城乡建设局'],
  ['建筑工程施工许可信息', 'zjj', '资建局', '施工许可', '有条件开放', '每日', 'API', 5820, '市自然资源和城乡建设局'],
  ['建设工程竣工联合验收备案', 'zjj', '资建局', '联合验收', '有条件开放', '每周', 'CSV', 1860, '市自然资源和城乡建设局'],
  ['不动产登记信息（共享）', 'zjj', '资建局', '不动产登记', '不予开放', '每日', '库表', 426800, '市自然资源和城乡建设局'],
  ['城镇地籍与宗地信息', 'zjj', '资建局', '不动产登记', '有条件开放', '每月', '库表', 86240, '市自然资源和城乡建设局'],
  ['单位参保登记信息', 'rsj', '人社局', '参保单位', '有条件开放', '每月', 'API', 86420, '市人力资源和社会保障局'],
  ['职工参保缴费明细', 'rsj', '人社局', '参保单位', '不予开放', '每日', '库表', 2684000, '市人力资源和社会保障局'],
  ['就业失业登记信息', 'rsj', '人社局', '就业登记', '有条件开放', '每周', 'API', 42680, '市人力资源和社会保障局'],
  ['用工备案信息', 'rsj', '人社局', '用工备案', '有条件开放', '每周', 'API', 31860, '市人力资源和社会保障局'],
  ['技能人才与职称信息', 'rsj', '人社局', '用工备案', '有条件开放', '每月', 'CSV', 12860, '市人力资源和社会保障局'],
  ['城市体检指标数据集', 'hq', '高质量数据集', '城市体检', '无条件开放', '每年', 'CSV', 186, '信息中心'],
  ['城市体检居民问卷数据集', 'hq', '高质量数据集', '城市体检', '有条件开放', '每年', 'CSV', 42680, '信息中心'],
  ['房屋安全专题数据集', 'hq', '高质量数据集', '房屋安全', '有条件开放', '每季', 'API', 38624, '信息中心'],
  ['城市更新专题数据集', 'hq', '高质量数据集', '城市更新', '无条件开放', '每季', 'API', 1826, '信息中心'],
  ['市政设施运行专题数据集', 'hq', '高质量数据集', '市政设施', '有条件开放', '每月', 'API', 8642, '信息中心'],]

export const DATASETS: DatasetItem[] = DATASET_SEEDS.map((seed, index) => {
  const [name, fieldKey, category, subCategory, level, updateCycle, format, rowCount, provider] = seed
  return {
    id: `DS-${String(index + 1).padStart(3, '0')}`,
    name,
    code: `WHZG_${fieldKey.toUpperCase()}_${String(index + 1).padStart(3, '0')}`,
    categoryKey: fieldKey,
    category,
    subCategory,
    level,
    updateCycle,
    format,
    rowCount: rowCount as number,
    provider,
    updatedAt: `2026-11-${String(28 - (index % 12)).padStart(2, '0')} ${String(8 + (index % 10)).padStart(2, '0')}:30`,
    description: `${name}，由${provider}提供，更新周期为${updateCycle}，数据格式为${format}。`,
    fields: FIELD_SETS[fieldKey],
    applied: index % 5 === 0,
    downloads: 126 + ((index * 137) % 2860),
  }
})

export const CATALOG_CATEGORIES: Array<{ key: string; label: string; caption: string }> = [
  { key: 'urban', label: '城市更新', caption: 'URBAN RENEWAL' },
  { key: 'works', label: '市政工程', caption: 'MUNICIPAL WORKS' },
  { key: 'house', label: '房屋管理', caption: 'HOUSING' },
  { key: 'zjj', label: '资建局', caption: 'NATURAL RESOURCES' },
  { key: 'rsj', label: '人社局', caption: 'HUMAN RESOURCES' },
  { key: 'hq', label: '高质量数据集', caption: 'HIGH-QUALITY DATASET' },
]

/** 房屋管理由交易、保障、物业、安全四个业务口径合并而来 */
const CATEGORY_KEY_ALIAS: Record<string, string> = {
  deal: 'house',
  rent: 'house',
  security: 'house',
  property: 'house',
  safety: 'house',
  urban: 'urban',
  works: 'works',
  zjj: 'zjj',
  rsj: 'rsj',
  hq: 'hq',
}

/** 把历史口径（deal/rent/security/property/safety）归一到六个一级目录 key */
export function normalizeCategoryKey(key: string) {
  return CATEGORY_KEY_ALIAS[key] ?? key
}

export const CATALOG_TREE: CatalogCategory[] = CATALOG_CATEGORIES.map((category) => {
  const picked = DATASETS.filter((item) => CATEGORY_KEY_ALIAS[item.categoryKey] === category.key)
  const subs = new Map<string, number>()
  picked.forEach((item) => subs.set(item.subCategory, (subs.get(item.subCategory) ?? 0) + 1))
  return {
    key: category.key,
    label: category.label,
    count: picked.length,
    children: [...subs.entries()].map(([subLabel, count]) => ({ key: `${category.key}-${subLabel}`, label: subLabel, count })),
  }
})

/** 可收藏的数据目录：以二级目录为收藏单元 */
export const CATALOG_FAVORITE_SEEDS: FavoriteCatalogItem[] = CATALOG_TREE.flatMap((category, categoryIndex) =>
  category.children.map((child, childIndex) => ({
    key: child.key,
    name: child.label,
    categoryKey: category.key,
    category: category.label,
    datasetCount: child.count,
    collectedAt: `2026-11-${String(28 - ((categoryIndex * 3 + childIndex) % 12)).padStart(2, '0')} ${String(9 + ((categoryIndex + childIndex) % 9)).padStart(2, '0')}:20`,
  })),
)

/** 按收藏目录 key 组装「我的数据」分组；分组顺序固定按一级目录顺序，组内按收藏时间倒序 */
export function buildFavoriteGroups(keys: string[]): FavoriteCatalogGroup[] {
  const picked = CATALOG_FAVORITE_SEEDS.filter((item) => keys.includes(item.key)).sort((a, b) =>
    b.collectedAt.localeCompare(a.collectedAt),
  )
  const groups: FavoriteCatalogGroup[] = []
  picked.forEach((item) => {
    let group = groups.find((current) => current.categoryKey === item.categoryKey)
    if (!group) {
      group = { categoryKey: item.categoryKey, category: item.category, items: [] }
      groups.push(group)
    }
    group.items.push(item)
  })
  const order = CATALOG_CATEGORIES.map((item) => item.key)
  return groups.sort((a, b) => order.indexOf(a.categoryKey) - order.indexOf(b.categoryKey))
}

/* ============ 应用入口 ============ */

export const APPS: AppItem[] = [
  { id: 'AP-URB-01', name: '武汉城市体检平台', category: '城市更新', icon: 'chart', owner: '市住更局 · 城市更新处', description: '城市体检指标评估', sso: '票据免登', users: 186, visits: 1240, updated: '2026-11-24', url: 'https://appurb-01.wuhan.gov.cn/portal' },
  { id: 'AP-URB-02', name: '城市更新综合管理平台', category: '城市更新', icon: 'dashboard', owner: '市住更局 · 城市更新处', description: '更新单元全流程', sso: '票据免登', users: 412, visits: 3180, updated: '2026-11-18', url: 'https://appurb-02.wuhan.gov.cn/portal' },
  { id: 'AP-WRK-01', name: '武汉市智慧建管一体化服务平台', category: '市政工程', icon: 'eye', owner: '市住更局 · 市政工程处', description: '建管一体化协同', sso: '票据免登', users: 268, visits: 2140, updated: '2026-11-20', url: 'https://appwrk-01.wuhan.gov.cn/portal' },
  { id: 'AP-WRK-02', name: '武汉市市政工程招标投标监督管理系统', category: '市政工程', icon: 'layers', owner: '市住更局 · 市政工程处', description: '招投标在线监管', sso: '票据免登', users: 154, visits: 980, updated: '2026-11-11', url: 'https://appwrk-02.wuhan.gov.cn/portal' },
  { id: 'AP-WRK-03', name: '市政基础设施综合管理平台（综合管廊管理系统）', category: '市政工程', icon: 'layers', owner: '市住更局 · 市政工程处', description: '管廊运行监测', sso: '票据免登', users: 132, visits: 860, updated: '2026-11-06', url: 'https://appwrk-03.wuhan.gov.cn/portal' },
  { id: 'AP-WRK-04', name: '武汉市市政道路基础信息管理系统', category: '市政工程', icon: 'file', owner: '市住更局 · 市政工程处', description: '市政道路台账', sso: '票据免登', users: 98, visits: 520, updated: '2026-10-29', url: 'https://appwrk-04.wuhan.gov.cn/portal' },
  { id: 'AP-WRK-05', name: '武汉市地下基础设施管理系统', category: '市政工程', icon: 'layers', owner: '市住更局 · 市政工程处', description: '地下设施普查', sso: '票据免登', users: 121, visits: 640, updated: '2026-11-03', url: 'https://appwrk-05.wuhan.gov.cn/portal' },
  { id: 'AP-WRK-06', name: '武汉城市地下管线技术信息平台', category: '市政工程', icon: 'layers', owner: '市住更局 · 市政工程处', description: '地下管线一张图', sso: '票据免登', users: 176, visits: 1120, updated: '2026-11-15', url: 'https://appwrk-06.wuhan.gov.cn/portal' },
  { id: 'AP-WRK-07', name: '城市生命线综合管廊管理系统', category: '市政工程', icon: 'shield', owner: '市住更局 · 市政工程处', description: '生命线安全监测', sso: '票据免登', users: 143, visits: 730, updated: '2026-11-19', url: 'https://appwrk-07.wuhan.gov.cn/portal' },
  { id: 'AP-HSE-01', name: '武汉市住房保障信息管理系统', category: '房屋管理', icon: 'home', owner: '市住更局 · 住房保障处', description: '保障房申请轮候', sso: '票据免登', users: 274, visits: 1730, updated: '2026-11-06', url: 'https://apphse-01.wuhan.gov.cn/portal' },
  { id: 'AP-HSE-02', name: '项目手册管理系统', category: '房屋管理', icon: 'file', owner: '市住更局 · 房产交易中心', description: '项目手册在线填报', sso: '票据免登', users: 208, visits: 1240, updated: '2026-11-10', url: 'https://apphse-02.wuhan.gov.cn/portal' },
  { id: 'AP-HSE-03', name: '商品房预售方案备案系统', category: '房屋管理', icon: 'file', owner: '市住更局 · 房产交易中心', description: '预售方案备案', sso: '票据免登', users: 231, visits: 1480, updated: '2026-11-14', url: 'https://apphse-03.wuhan.gov.cn/portal' },
  { id: 'AP-HSE-04', name: '开发企业信用管理系统', category: '房屋管理', icon: 'shield', owner: '市住更局 · 房产交易中心', description: '开发企业信用评价', sso: '票据免登', users: 143, visits: 690, updated: '2026-10-31', url: 'https://apphse-04.wuhan.gov.cn/portal' },
  { id: 'AP-HSE-05', name: '市场分析评价系统', category: '房屋管理', icon: 'chart', owner: '市住更局 · 房产交易中心', description: '市场监测与分析', sso: '票据免登', users: 167, visits: 940, updated: '2026-11-08', url: 'https://apphse-05.wuhan.gov.cn/portal' },
  { id: 'AP-HSE-06', name: '房屋交易与产权管理系统', category: '房屋管理', icon: 'link', owner: '市住更局 · 房产交易中心', description: '交易与产权登记', sso: '票据免登', users: 611, visits: 5240, updated: '2026-11-22', url: 'https://apphse-06.wuhan.gov.cn/portal' },
  { id: 'AP-HSE-07', name: '房地产经纪服务系统', category: '房屋管理', icon: 'key', owner: '市住更局 · 房产交易中心', description: '经纪机构备案', sso: '票据免登', users: 189, visits: 1060, updated: '2026-11-13', url: 'https://apphse-07.wuhan.gov.cn/portal' },
  { id: 'AP-HSE-08', name: '楼盘表管理系统', category: '房屋管理', icon: 'layers', owner: '市住更局 · 房产交易中心', description: '楼盘表动态维护', sso: '票据免登', users: 254, visits: 1620, updated: '2026-11-21', url: 'https://apphse-08.wuhan.gov.cn/portal' },
  { id: 'AP-HSE-09', name: '商品房合同备案系统', category: '房屋管理', icon: 'file', owner: '市住更局 · 房产交易中心', description: '合同网签备案', sso: '票据免登', users: 332, visits: 2410, updated: '2026-11-17', url: 'https://apphse-09.wuhan.gov.cn/portal' },
  { id: 'AP-HSE-10', name: '商品房预售资金监管系统', category: '房屋管理', icon: 'shield', owner: '市住更局 · 房产交易中心', description: '预售资金监管', sso: '票据免登', users: 178, visits: 1180, updated: '2026-11-16', url: 'https://apphse-10.wuhan.gov.cn/portal' },
  { id: 'AP-HSE-11', name: '武汉市住房租赁管理服务平台', category: '房屋管理', icon: 'key', owner: '市住更局 · 租赁管理处', description: '租赁备案与补贴', sso: '票据免登', users: 392, visits: 2980, updated: '2026-11-19', url: 'https://apphse-11.wuhan.gov.cn/portal' },
  { id: 'AP-HSE-12', name: '武汉市物业管理综合信息系统', category: '房屋管理', icon: 'home', owner: '市住更局 · 物业处', description: '物业与投诉工单', sso: '票据免登', users: 526, visits: 4310, updated: '2026-11-21', url: 'https://apphse-12.wuhan.gov.cn/portal' },
  { id: 'AP-HSE-13', name: '武汉房屋安全信息管理系统', category: '房屋管理', icon: 'shield', owner: '市住更局 · 房屋安全处', description: '房屋安全排查', sso: '票据免登', users: 305, visits: 1860, updated: '2026-11-12', url: 'https://apphse-13.wuhan.gov.cn/portal' },
  { id: 'AP-OFC-01', name: '房管政务服务平台', category: '综合应用', icon: 'file', owner: '市住更局 · 审批处', description: '房管事项一网通办', sso: '票据免登', users: 246, visits: 1580, updated: '2026-11-09', url: 'https://appofc-01.wuhan.gov.cn/portal' },
  { id: 'AP-OFC-02', name: '住更局网站', category: '综合应用', icon: 'grid', owner: '市住更局 · 办公室', description: '信息公开与发布', sso: '票据免登', users: 512, visits: 6420, updated: '2026-11-23', url: 'https://appofc-02.wuhan.gov.cn/portal' },
  { id: 'AP-OFC-03', name: '行政审批综合管理系统', category: '综合应用', icon: 'file', owner: '市住更局 · 审批处', description: '审批事项受理', sso: '票据免登', users: 288, visits: 1960, updated: '2026-11-15', url: 'https://appofc-03.wuhan.gov.cn/portal' },
  { id: 'AP-OFC-04', name: '住更智慧信访系统', category: '综合应用', icon: 'file', owner: '市住更局 · 信访处', description: '信访件受理办理', sso: '票据免登', users: 164, visits: 880, updated: '2026-11-04', url: 'https://appofc-04.wuhan.gov.cn/portal' },
  { id: 'AP-OFC-05', name: '智慧档案系统', category: '综合应用', icon: 'file', owner: '市住更局 · 办公室', description: '档案归集与利用', sso: '票据免登', users: 112, visits: 540, updated: '2026-10-27', url: 'https://appofc-05.wuhan.gov.cn/portal' },
  { id: 'AP-OFC-06', name: '武汉市BIM管理信息平台', category: '综合应用', icon: 'layers', owner: '市住更局 · 信息中心', description: 'BIM 模型管理', sso: '票据免登', users: 187, visits: 1320, updated: '2026-11-18', url: 'https://appofc-06.wuhan.gov.cn/portal' },
  { id: 'AP-OFC-07', name: '汉智办协同办公平台', category: '综合应用', icon: 'grid', owner: '市住更局 · 办公室', description: '公文流转协同', sso: '票据免登', users: 421, visits: 3860, updated: '2026-11-20', url: 'https://appofc-07.wuhan.gov.cn/portal' },
  { id: 'AP-OFC-08', name: '市电子公文集约化平台', category: '综合应用', icon: 'file', owner: '市住更局 · 办公室', description: '电子公文交换', sso: '票据免登', users: 236, visits: 1420, updated: '2026-11-12', url: 'https://appofc-08.wuhan.gov.cn/portal' },
  { id: 'AP-OFC-09', name: '湖北省数字住建政务服务综合平台', category: '综合应用', icon: 'file', owner: '省住建厅 · 湖北节点', description: '省住建政务服务', sso: '票据免登', users: 141, visits: 920, updated: '2026-10-28', url: 'https://appofc-09.wuhan.gov.cn/portal' },
  { id: 'AP-OFC-10', name: '湖北省建筑市场监督与诚信一体化平台', category: '综合应用', icon: 'shield', owner: '省住建厅 · 湖北节点', description: '建筑市场信用', sso: '票据免登', users: 158, visits: 1040, updated: '2026-11-02', url: 'https://appofc-10.wuhan.gov.cn/portal' },
  { id: 'AP-OFC-11', name: '湖北省施工图数字化联合审查系统', category: '综合应用', icon: 'file', owner: '省住建厅 · 湖北节点', description: '施工图联合审查', sso: '票据免登', users: 203, visits: 1400, updated: '2026-11-07', url: 'https://appofc-11.wuhan.gov.cn/portal' },
]

/* ============ AI 服务 ============ */

/** AI 场景案例：面向企业发布的合作需求 */
export const AI_CASES: AiCase[] = [
  {
    id: 'CS-01',
    title: 'BIM智能审查系统建设',
    cat: '数智工程',
    scene: '施工图审查',
    publish: '2026-10-14',
    deadline: '2027-10-31',
    views: 34,
    org: '湖北省建设信息中心',
    addr: '武汉市武昌区中南路14号发展大厦620',
    mode: '采购合作',
    scope: '省域',
    contact: '王凯杰',
    phone: '027****3084',
    need: '1.DWG/BIM解析与语义理解能力；2.建筑规范知识库构建与更新；3.AI审图业务流系统集成',
    base: 'BIM 云平台：作为全省建筑信息模型统一数据库，已完成模型轻量化、在线浏览、属性提取、版本管理等基础能力搭建，已在建筑面积、建筑高度、退线距离等简单指标上完成自动审查应用。\n目前已具备：①规划条件库、法规标准库、历史审查案例库等规则数据基础；②BIM模型的解析、轻量化渲染环境；③与工程建设项目审批管理系统的接口对接能力；④已落地用地边界识别、建筑面积测算等简单功能。\n下一步计划引入多模态视觉大模型，基于省内历史审查案例训练行业专用审查模型，完善审查规则引擎与问题标注交互界面，与BIM云平台、审批系统深度集成，增强AI审查准确率，提升审图效率。',
  },
  {
    id: 'CS-02',
    title: '地下管网病害智能识别与风险评估',
    cat: '数智城市',
    scene: '城市体检',
    publish: '2026-10-14',
    deadline: '2027-10-31',
    views: 41,
    org: '湖北省建设信息中心',
    addr: '武汉市武昌区中南路14号发展大厦620',
    mode: '联合研发',
    scope: '省域',
    contact: '李慕青',
    phone: '027****3162',
    need: '1.建设管网多源检测数据AI解析引擎，自动识别各类管道病害；2.融合管线基础、地质及施工等数据构建风险评估模型',
    base: '已汇聚全省市政排水管网普查数据约 3.6 万公里，具备 CCTV 检测视频、声呐、探地雷达等多源检测数据。\n现有痛点是病害判读依赖人工，一条 300 米管段的视频判读约需 40 分钟，且判读标准不一致。\n拟通过视觉识别模型实现缺陷自动分类定级，并结合管线年龄、材质、地质条件构建风险分级模型，输出年度修复建议清单。',
  },
  {
    id: 'CS-03',
    title: '资质审批智能辅助审查系统建设',
    cat: '数智政务',
    scene: '数智政务',
    publish: '2026-10-14',
    deadline: '2027-10-31',
    views: 27,
    org: '湖北省建设信息中心',
    addr: '武汉市武昌区中南路14号发展大厦620',
    mode: '采购合作',
    scope: '省域',
    contact: '周文清',
    phone: '027****3088',
    need: '1.大语言模型文档理解与要素抽取；2.材料审查规则比对引擎；3.OCR识别与图像材料解析',
    base: '建筑业企业资质审批年均受理约 1.2 万件，材料以 PDF 扫描件为主，人工核验企业业绩、人员证书、净资产等要素耗时较长。\n已建成电子证照库与审批事项库，具备结构化比对基础。\n拟引入文档理解模型完成关键要素抽取与规则校验，输出辅助审查意见，由审批人员确认。',
  },
  {
    id: 'CS-04',
    title: '城市更新项目智能策划与体检评估',
    cat: '数智城市',
    scene: '城市更新',
    publish: '2026-09-28',
    deadline: '2027-09-30',
    views: 52,
    org: '武汉市住房和城市更新局',
    addr: '武汉市江岸区沿江大道188号',
    mode: '采购合作',
    scope: '市域',
    contact: '陈立',
    phone: '027****2210',
    need: '1.更新单元潜力评价模型；2.多源数据融合的体检指标计算；3.策划方案自动生成与比选',
    base: '已建成城市更新项目库，归集 2023 年以来 486 个更新单元的范围、现状建筑、人口、配套等数据。\n体检指标目前依赖人工填报，季度更新周期约 20 个工作日。\n拟通过模型自动计算 18 项核心体检指标，并基于评价结果生成更新单元策划建议。',
  },
  {
    id: 'CS-05',
    title: '房屋安全智能巡检与风险预警',
    cat: '数智住房',
    scene: '房屋安全',
    publish: '2026-10-08',
    deadline: '2027-10-08',
    views: 38,
    org: '武汉市住房和城市更新局',
    addr: '武汉市江岸区沿江大道188号',
    mode: '联合研发',
    scope: '市域',
    contact: '胡静',
    phone: '027****2266',
    need: '1.巡检影像智能识别（裂缝、渗漏、结构变形）；2.房屋安全风险分级预警模型；3.与应急处置流程联动',
    base: '全市已登记城镇房屋约 62 万栋，其中 2000 年前建成的占比 41%。\n巡检以人工拍照上传为主，年均影像约 90 万张，人工审核压力大。\n拟通过视觉模型初筛异常影像，结合房龄、结构类型、历史修缮记录形成风险分级，推送至区级处置。',
  },
  {
    id: 'CS-06',
    title: '物业投诉智能分派与办理质检',
    cat: '数智住房',
    scene: '物业管理',
    publish: '2026-10-02',
    deadline: '2027-10-02',
    views: 19,
    org: '武汉市住房和城市更新局',
    addr: '武汉市江岸区沿江大道188号',
    mode: '采购合作',
    scope: '市域',
    contact: '赵敏',
    phone: '027****2277',
    need: '1.投诉文本分类与责任主体识别；2.派单路由与时限预测；3.办结答复质量自动质检',
    base: '物业类投诉年均约 5.4 万件，涉及 11 个责任部门，人工分派平均耗时 6 小时。\n已有近三年投诉工单及办结答复文本，可作为训练与评测样本。\n拟实现自动分类分派，并对答复文本做合规性与完整性质检。',
  },
  {
    id: 'CS-07',
    title: '村镇建设风貌智能审查',
    cat: '数智村镇',
    scene: '村镇建设',
    publish: '2026-09-20',
    deadline: '2027-09-20',
    views: 15,
    org: '湖北省住房和城乡建设厅',
    addr: '武汉市武昌区中南路7号',
    mode: '联合研发',
    scope: '省域',
    contact: '吴桐',
    phone: '027****3301',
    need: '1.农房设计方案风貌要素识别；2.与地域风貌导则的合规比对；3.审查意见自动生成',
    base: '全省农房建设年均审批约 8 万宗，设计方案以图片与图纸为主。\n已编制 6 类地域风貌导则，包含屋面形式、色彩、层数、退距等 23 项控制要素。\n拟通过图像识别与规则比对实现风貌合规初筛。',
  },
  {
    id: 'CS-08',
    title: '数据资源智能编目与治理',
    cat: '数据服务',
    scene: '数据治理',
    publish: '2026-09-15',
    deadline: '2027-09-15',
    views: 23,
    org: '武汉市数据局',
    addr: '武汉市江岸区金桥大道117号',
    mode: '采购合作',
    scope: '市域',
    contact: '孙晗',
    phone: '027****4402',
    need: '1.表结构与字段语义自动识别；2.数据资源目录自动生成；3.质量规则推荐与异常检测',
    base: '已归集住建领域数据资源 1,286 项，覆盖 23 个业务系统。\n目录编制仍以人工填报为主，字段释义缺失率约 18%。\n拟通过模型自动生成目录条目、字段释义与质量规则，提升编目效率。',
  },
  {
    id: 'CS-09',
    title: '市政工程质量安全智能监管',
    cat: '数智工程',
    scene: '质量安全',
    publish: '2026-09-10',
    deadline: '2027-09-10',
    views: 31,
    org: '武汉市住房和城市更新局',
    addr: '武汉市江岸区沿江大道188号',
    mode: '联合研发',
    scope: '市域',
    contact: '郑楠',
    phone: '027****2255',
    need: '1.视频流中人员到岗、未戴安全帽等行为识别；2.危大工程监测数据异常检测；3.隐患闭环处置建议',
    base: '在建市政项目 217 个，接入视频监控 1,340 路，日均视频时长约 3.2 万小时。\n目前以人工巡检与抽查为主，隐患发现滞后。\n拟通过视频分析实现实时告警，并与危大工程监测数据联动。',
  },
]

/** AI 助手预置知识库文档 */
export const AI_DOCS: AiDoc[] = [
  {
    id: 'K1',
    name: '武汉市城市更新条例（2026年修订）.txt',
    size: '38 KB',
    time: '2026-11-20',
    seed: 1,
    content: '城市更新项目实行项目库管理制度。更新单元划定应当以国土空间规划为依据，统筹考虑基础设施承载力与公共服务配套。\n申请纳入城市更新项目库的，应当提交更新单元划定方案、现状调查评估报告、房屋权属与意愿征询情况、资金平衡方案、实施主体确定意见等材料。\n项目入库实行分级审核：区级主管部门初审，市级主管部门复审，重大更新单元报市人民政府审定。\n更新项目应当按照批准方案实施，确需调整的，应当重新履行审核程序。\n城市更新专项资金实行专款专用，按实施进度分期拨付，年度拨付比例不超过合同金额的百分之六十。',
  },
  {
    id: 'K2',
    name: '数智住更综合管理平台建设实施方案（一期）.txt',
    size: '126 KB',
    time: '2026-11-18',
    seed: 1,
    content: '一期建设范围包括统一门户、数据资源目录、应用服务聚合与一张图驾驶舱四部分。\n数据中台由数据汇聚、数据治理、数据服务、数据资产管理四类能力构成，向下对接 23 个业务系统，向上为门户与业务应用提供接口服务。\n数据治理环节包括元数据采集、标准映射、质量校验与问题闭环，质量校验覆盖完整性、准确性、一致性与及时性四类规则。\n一张图基于统一空间底座，提供项目分布、实施进度、投资完成与预警监测四类图层。\n应用服务按城市更新、市政工程、房屋管理、综合应用四类聚合业务系统，统一身份认证后免登跳转。',
  },
  {
    id: 'K3',
    name: '2026年全市房屋安全隐患排查整治工作方案.txt',
    size: '64 KB',
    time: '2026-11-12',
    seed: 1,
    content: '排查范围包括城镇老旧房屋、经营性自建房、改建加层房屋以及位于地质灾害易发区的房屋。\n排查实行属地负责制，街道组织排查、区级复核、市级抽查。\n发现疑似危险房屋的，应当在三个工作日内委托专业机构开展安全鉴定。\n鉴定为 C 级危房的，应当限制使用并制定加固方案；鉴定为 D 级危房的，应当立即停止使用、撤离人员并组织实施拆除或者重建。\n整治完成后由区级主管部门组织验收，验收合格后予以销号，销号情况纳入年度考核。',
  },
]

/* ============ 统一消息 ============ */

// 注：原 web 原型里 5 条消息的 link 指向「我的待办 / 待阅详情 / 管理端数据申请」三处，
// 这三处随门户迁移已下线，保留 link 会点出 404，故移除；无 link 的消息点击只标记已读并刷新。
export const MESSAGES: MessageItem[] = [
  { id: 'MSG-01', title: '您有 3 条待办即将超期', content: '江岸区二七滨江更新单元规划方案审批等 3 条待办将于 12 月 5 日前到期，请及时办理。', type: '待办提醒', read: false, createdAt: '2026-11-28 09:30' },
  { id: 'MSG-02', title: '数据共享申请已通过', content: '您申请的「新建商品房网签备案信息」数据共享已通过审批，有效期 12 个月。', type: '数据共享', read: false, createdAt: '2026-11-28 08:12', link: '/catalog' },
  { id: 'MSG-03', title: '《城市更新条例》配套细则征求意见', content: '配套实施细则（征求意见稿）已发布，请于 12 月 10 日前反馈意见。', type: '系统通知', read: false, createdAt: '2026-11-27 17:40' },
  { id: 'MSG-04', title: 'AI 政策问答已升级至 v2.3', content: '新增 386 件政策文件，条款溯源准确率提升至 96.2%，欢迎体验。', type: 'AI 服务', read: false, createdAt: '2026-11-27 10:05', link: '/ai/assistant' },
  { id: 'MSG-05', title: '住房租赁市场月报已生成', content: '10 月全市住房租赁市场运行情况分析报告已生成，可在数据看板查看。', type: '系统通知', read: true, createdAt: '2026-11-26 16:20', link: '/dashboard' },
  { id: 'MSG-06', title: '待办已办结：中法生态城实施主体备案', content: '您办理的「蔡甸区中法生态城更新单元实施主体确定备案」已办结。', type: '待办提醒', read: true, createdAt: '2026-11-26 11:08' },
  { id: 'MSG-07', title: '数据目录新增 6 项开放数据集', content: '本周新增城市体检指标数据等 6 项无条件开放数据集，欢迎下载使用。', type: '数据共享', read: true, createdAt: '2026-11-25 15:30', link: '/catalog' },
  { id: 'MSG-08', title: '系统维护通知', content: '门户将于 11 月 30 日 22:00-24:00 进行版本升级，期间部分功能不可用。', type: '系统通知', read: true, createdAt: '2026-11-25 09:00' },
  { id: 'MSG-09', title: 'AI 材料预审已完成', content: '您上传的 12 份材料预审完成，缺失 1 项要件，请查看预审报告。', type: 'AI 服务', read: true, createdAt: '2026-11-24 14:26', link: '/ai/scenes/CS-03' },
  { id: 'MSG-10', title: '房屋安全排查月报待报送', content: '各区 11 月房屋安全隐患排查数据待汇总，请于 12 月 1 日前完成报送。', type: '待办提醒', read: true, createdAt: '2026-11-24 10:15' },
  { id: 'MSG-11', title: '统一搜索新增文档检索', content: '统一搜索已支持政策文件、会议纪要等文档全文检索，可试用。', type: '系统通知', read: true, createdAt: '2026-11-23 11:20', link: '/search' },
  { id: 'MSG-12', title: '数据共享申请待审批', content: '区局提交的「住宅小区基本信息」共享申请待您审批。', type: '数据共享', read: true, createdAt: '2026-11-22 09:40' },
]

/* ============ 数据看板 ============ */

export const DASHBOARD: DashboardData = {
  kpis: [
    { key: 'deals', label: '房屋交易（套）', value: '92,190', unit: '套', delta: '+4.6%', trend: 'up', icon: 'file' },
    { key: 'rents', label: '租赁住房（套/间）', value: '112.23', unit: '万', delta: '+6.2%', trend: 'up', icon: 'home' },
    { key: 'security', label: '公租房在保（户）', value: '59,864', unit: '户', delta: '+2.1%', trend: 'up', icon: 'users' },
    { key: 'urban', label: '城市更新（片区）', value: '182', unit: '个', delta: '+12.4%', trend: 'up', icon: 'layers' },
    { key: 'projects', label: '更新项目（个）', value: '668', unit: '个', delta: '+8.8%', trend: 'up', icon: 'clipboard' },
    { key: 'works', label: '市政工程（个）', value: '106', unit: '个', delta: '+3.1%', trend: 'up', icon: 'map' },
  ],
  trend: {
    months: ['12月', '1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月'],
    deals: [8620, 6180, 5240, 8460, 9120, 9860, 10240, 8940, 8760, 10020, 9860, 9219],
    rents: [8620, 7240, 6180, 8260, 9120, 10480, 11260, 10840, 10260, 11280, 11640, 10820],
    security: [4860, 4620, 4380, 5120, 5240, 5620, 5860, 5420, 5280, 5640, 5860, 5986],
  },
  rank: DISTRICTS.map((item) => ({ name: item.shortName, value: item.deals, ratio: 0 })),
  structure: [
    { name: '新建商品房', value: 92190 },
    { name: '存量房', value: 74620 },
    { name: '住房租赁', value: 48216 },
    { name: '保障性租赁住房', value: 112230 },
  ],
  urban: [
    { name: '前期准备', value: 46 },
    { name: '实施中', value: 82 },
    { name: '已完工', value: 54 },
  ],
  works: [
    { name: '道路工程', value: 42 },
    { name: '排水工程', value: 28 },
    { name: '桥梁工程', value: 16 },
    { name: '亮化工程', value: 20 },
  ],
}

const maxDeal = Math.max(...DASHBOARD.rank.map((item) => item.value))
DASHBOARD.rank.forEach((item) => {
  item.ratio = Math.round((item.value / maxDeal) * 100)
})

/* ============ 一张图 ============ */

export const MAP_DISTRICTS: MapDistrict[] = DISTRICTS.map((item, index) => ({
  code: item.code,
  name: item.name,
  shortName: item.shortName,
  units: item.units,
  projects: item.projects,
  works: item.works,
  investment: 86 + ((index * 37) % 120),
  progress: 42 + ((index * 7) % 46),
}))

export const MAP_PROJECTS: MapProject[] = [
  { id: 'MP-01', name: '二七滨江商务区更新单元', district: '江岸区', type: '城市更新', investment: 186.4, progress: 62, status: '在建' },
  { id: 'MP-02', name: '汉正街片区老旧小区改造', district: '硚口区', type: '城市更新', investment: 42.8, progress: 96, status: '完工' },
  { id: 'MP-03', name: '武昌古城保护更新', district: '武昌区', type: '城市更新', investment: 128.6, progress: 48, status: '在建' },
  { id: 'MP-04', name: '龙阳湖片区市政道路提升', district: '汉阳区', type: '市政工程', investment: 26.4, progress: 34, status: '在建' },
  { id: 'MP-05', name: '中法生态城更新单元', district: '蔡甸区', type: '城市更新', investment: 96.2, progress: 28, status: '前期' },
  { id: 'MP-06', name: '前川城区排水管网改造', district: '黄陂区', type: '市政工程', investment: 18.6, progress: 22, status: '前期' },
  { id: 'MP-07', name: '问津新城人才公寓', district: '新洲区', type: '保障住房', investment: 12.8, progress: 88, status: '在建' },
  { id: 'MP-08', name: '青山滨江商务区更新', district: '青山区', type: '城市更新', investment: 108.4, progress: 54, status: '在建' },
  { id: 'MP-09', name: '白沙洲老旧小区连片改造', district: '洪山区', type: '城市更新', investment: 36.5, progress: 41, status: '在建' },
  { id: 'MP-10', name: '光谷南片区保障性租赁住房', district: '江夏区', type: '保障住房', investment: 22.4, progress: 18, status: '前期' },
]
