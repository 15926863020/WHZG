import type { PageResult } from '@jeesite/core/portal/types/domain'
import { DEMO_ACCOUNTS, DEMO_PASSWORD, USERS } from './db/base'
import { CATALOG_RESOURCES, buildCatalogNav } from './db/catalog'
import {
  AI_CASES,
  AI_DOCS,
  APPS,
  DASHBOARD,
  MAP_DISTRICTS,
  MAP_PROJECTS,
  MEETING_ROOMS,
  MEETING_SEEDS,
  MESSAGES,
  NEWS,
  buildFavoriteGroups,
} from './db/portal'
import {
  DEPTS,
  TASK_SOURCE_OPTIONS,
  TASK_TYPE_OPTIONS,
  addSupervise,
  checkProgress,
  confirmTask,
  deleteList,
  filterTasks,
  listDetail,
  listSummaries,
  nextListNo,
  nextTaskNo,
  saveList,
  saveProgress,
  statMonthly,
  statTemplateRows,
  statYearly,
  taskDetail,
  taskProgressHistory,
  yearOptions,
} from './db/tasklist'
import type { CheckLight, TaskListDraft } from '@jeesite/core/portal/types/tasklist'

/** 门户 mock 请求参数（与 adapter 的调用约定一致） */
export interface RequestOptions {
  method?: string
  body?: Record<string, unknown>
  params?: Record<string, unknown>
}

interface MockPayload {
  body: Record<string, unknown>
  query: Record<string, unknown>
  params: Record<string, string>
}

type Handler = (payload: MockPayload) => unknown

function delay(ms = 160) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function paginate<T>(list: T[], query: Record<string, unknown>): PageResult<T> {
  const pageNum = Math.max(1, Number(query.pageNum ?? 1))
  const pageSize = Math.max(1, Number(query.pageSize ?? 10))
  const start = (pageNum - 1) * pageSize
  return { list: list.slice(start, start + pageSize), total: list.length }
}

function matchKeyword(keyword: string, ...fields: (string | undefined)[]) {
  if (!keyword) return true
  const text = keyword.trim().toLowerCase()
  return fields.some((field) => (field ?? '').toLowerCase().includes(text))
}

/** 修改密码后覆盖，进程内有效 */
const passwords: Record<string, string> = {}

/** 演示环境短信验证码（与登录页找回密码一致） */
const DEMO_SMS_CODE = '888888'

/** 演示：各应用系统待办汇总值（接后端后由各应用系统统一待办接口汇总） */
const APP_TODO_TOTAL = 23

function currentPassword(account: string) {
  return passwords[account] ?? DEMO_PASSWORD
}

const handlers: Record<string, Handler> = {
  'POST /auth/login': ({ body }) => {
    const account = String(body.account ?? '').trim()
    const user = USERS.find((item) => item.account === account)
    if (!user) throw new Error('手机号或密码错误')
    if (String(body.password ?? '') !== currentPassword(account)) throw new Error('手机号或密码错误')
    return { token: `mock-token-${user.id}-${Date.now()}`, userInfo: user }
  },

  'POST /auth/logout': () => null,

  'POST /auth/password': ({ body }) => {
    const account = String(body.account ?? '')
    const oldPassword = String(body.oldPassword ?? '')
    const newPassword = String(body.newPassword ?? '')
    if (!/^(?=.*[A-Za-z])(?=.*\d)\S{8,20}$/.test(newPassword)) {
      throw new Error('新密码需为 8-20 位且同时包含字母与数字')
    }
    if (oldPassword !== currentPassword(account)) throw new Error('原密码错误')
    passwords[account] = newPassword
    return null
  },

  /* 忘记原密码：短信验证码重置（演示验证码 888888） */
  'POST /auth/reset-password': ({ body }) => {
    const account = String(body.account ?? '')
    const newPassword = String(body.newPassword ?? '')
    if (!USERS.some((item) => item.account === account)) throw new Error('手机号未开通账号')
    if (String(body.code ?? '') !== DEMO_SMS_CODE) throw new Error('短信验证码错误')
    if (!/^(?=.*[A-Za-z])(?=.*\d)\S{8,20}$/.test(newPassword)) {
      throw new Error('新密码需为 8-20 位且同时包含字母与数字')
    }
    passwords[account] = newPassword
    return null
  },

  // 演示账号列表带**当前**密码：改密 / 找回密码后 passwords 里被覆盖，
  // 登录页的本地校验按这份最新值判断，否则改完密码就登不回去
  'GET /auth/demo-accounts': () =>
    DEMO_ACCOUNTS.map((item) => ({ ...item, password: currentPassword(item.account) })),

  'GET /auth/profile': ({ query }) => {
    const user = USERS.find((item) => item.id === String(query.userId ?? ''))
    if (!user) throw new Error('用户不存在')
    return user
  },

  /* ---- 工作台 ---- */
  'GET /workbench/overview': () => ({
    appCount: APPS.length,
    news: NEWS.slice(0, 7),
    apps: APPS,
  }),

  /* ---- 工作台待办统计：任务清单 / 应用系统 ---- */
  'GET /workbench/todos': () => {
    const rows = filterTasks({})
    return {
      items: [
        {
          key: 'task',
          name: '任务清单待办',
          value: rows.filter((row) => row.status !== '已完结').length,
          unit: '项',
          path: '/task/list',
        },
        {
          key: 'app',
          name: '应用系统待办',
          value: APP_TODO_TOTAL,
          unit: '项',
          path: '/apps',
        },
      ],
    }
  },

  /* ---- 我的数据（已收藏的数据目录） ---- */
  'GET /workbench/favorites': ({ query }) => {
    const keys = String(query.keys ?? '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
    return {
      total: keys.length,
      groups: buildFavoriteGroups(keys),
    }
  },

  /* ---- 会议日程：指定日期（默认当天）的已预定会议，按会议室房间号正序分组 ---- */
  'GET /workbench/meetings': ({ query }) => {
    const pad = (value: number) => String(value).padStart(2, '0')
    const format = (value: Date) =>
      `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`
    const today = format(new Date())
    const picked = String(query.date ?? '')
    const date = /^\d{4}-\d{2}-\d{2}$/.test(picked) ? picked : today
    /* 演示数据只备了 7 天，按相对今天的天数取模复用 */
    const diff = Math.round(
      (new Date(`${date}T00:00:00`).getTime() - new Date(`${today}T00:00:00`).getTime()) / 86400000,
    )
    const dayOffset = ((diff % 7) + 7) % 7
    return {
      date,
      groups: [...MEETING_ROOMS]
        .sort((a, b) => a.code.localeCompare(b.code))
        .map((room) => ({
          room,
          bookings: MEETING_SEEDS.filter((item) => item.roomId === room.id && item.dayOffset === dayOffset)
            .sort((a, b) => a.start.localeCompare(b.start))
            .map((item) => ({
              id: item.id,
              roomId: item.roomId,
              applicant: item.applicant,
              start: item.start,
              end: item.end,
              purpose: item.purpose,
            })),
        })),
    }
  },

  /* ---- 住更资讯 ---- */
  'GET /news': ({ query }) => {
    const category = String(query.category ?? '')
    const keyword = String(query.keyword ?? '')
    const list = NEWS.filter((item) => {
      if (category && category !== '全部' && item.category !== category) return false
      return matchKeyword(keyword, item.title, item.summary, item.tags.join(' '))
    })
    return paginate(list, query)
  },

  'GET /news/:id': ({ params }) => {
    const item = NEWS.find((news) => news.id === params.id)
    if (!item) throw new Error('资讯不存在')
    item.views += 1
    return item
  },

  /* ---- 数据看板 / 一张图 ---- */
  'GET /dashboard': () => DASHBOARD,

  'GET /map': ({ query }) => {
    const district = String(query.district ?? '')
    return {
      districts: MAP_DISTRICTS,
      projects: district ? MAP_PROJECTS.filter((item) => item.district === district || item.district.startsWith(district)) : MAP_PROJECTS,
      totals: {
        units: MAP_DISTRICTS.reduce((sum, item) => sum + item.units, 0),
        projects: MAP_DISTRICTS.reduce((sum, item) => sum + item.projects, 0),
        works: MAP_DISTRICTS.reduce((sum, item) => sum + item.works, 0),
        investment: Number(MAP_DISTRICTS.reduce((sum, item) => sum + item.investment, 0).toFixed(1)),
      },
    }
  },

  /* ---- 数据目录：分类导航与资源全量返回，筛选在页面端即时完成 ---- */
  'GET /catalog/nav': () => buildCatalogNav(),

  'GET /catalog/resources': () => CATALOG_RESOURCES,

  /* ---- 应用入口 ---- */
  'GET /apps': ({ query }) => {
    const category = String(query.category ?? '')
    const keyword = String(query.keyword ?? '')
    const list = APPS.filter((item) => {
      if (category && category !== '全部' && item.category !== category) return false
      return matchKeyword(keyword, item.name, item.description, item.owner)
    })
    return list
  },

  /* ---- AI 服务 ---- */
  'GET /ai/scenes': ({ query }) => {
    const category = String(query.category ?? '')
    const keyword = String(query.keyword ?? '')
    return AI_CASES.filter((item) => {
      if (category && category !== '全部' && item.cat !== category) return false
      return matchKeyword(keyword, item.title, item.need, item.org, item.scene)
    })
  },

  'GET /ai/scenes/:id': ({ params }) => {
    const item = AI_CASES.find((scene) => scene.id === params.id)
    if (!item) throw new Error('AI 场景案例不存在')
    return item
  },

  /* AI 助手知识库：预置文档（上传的文档在本地维护） */
  'GET /ai/knowledge': () => AI_DOCS,

  /* ---- 统一搜索 ---- */
  'GET /search': ({ query }) => {
    const keyword = String(query.keyword ?? '').trim()
    const scope = String(query.scope ?? 'all')
    if (!keyword) {
      return { keyword, total: 0, groups: [] }
    }
    const groups: { key: string; label: string; items: { id: string; title: string; summary: string; meta: string; link: string }[] }[] = []

    if (scope === 'all' || scope === 'data') {
      const hits = CATALOG_RESOURCES.filter((item) =>
        matchKeyword(keyword, item.name, item.desc, item.deptFull, item.system),
      ).slice(0, 5)
      if (hits.length) {
        groups.push({
          key: 'data',
          label: '数据资源',
          items: hits.map((item) => ({
            id: item.id,
            title: item.name,
            summary: item.desc,
            meta: `${item.provider} · ${item.shareType} · ${item.fmt}`,
            link: `/catalog?res=${item.id}`,
          })),
        })
      }
    }

    if (scope === 'all' || scope === 'news') {
      const hits = NEWS.filter((item) => matchKeyword(keyword, item.title, item.summary, item.tags.join(' '))).slice(0, 5)
      if (hits.length) {
        groups.push({
          key: 'news',
          label: '住更资讯',
          items: hits.map((item) => ({
            id: item.id,
            title: item.title,
            summary: item.summary,
            meta: `${item.category} · ${item.source} · ${item.publishedAt}`,
            link: `/workbench/news/${item.id}`,
          })),
        })
      }
    }

    if (scope === 'all' || scope === 'app') {
      const hits = APPS.filter((item) => matchKeyword(keyword, item.name, item.description, item.owner)).slice(0, 5)
      if (hits.length) {
        groups.push({
          key: 'app',
          label: '应用服务',
          items: hits.map((item) => ({
            id: item.id,
            title: item.name,
            summary: item.description,
            meta: `${item.category} · ${item.owner}`,
            link: `/apps?app=${item.id}`,
          })),
        })
      }
    }

    if (scope === 'all' || scope === 'ai') {
      const hits = AI_CASES.filter((item) => matchKeyword(keyword, item.title, item.need, item.org, item.scene)).slice(0, 5)
      if (hits.length) {
        groups.push({
          key: 'ai',
          label: 'AI 服务',
          items: hits.map((item) => ({
            id: item.id,
            title: item.title,
            summary: item.need,
            meta: `${item.scene} · ${item.org}`,
            link: `/ai/scenes/${item.id}`,
          })),
        })
      }
    }

    return { keyword, total: groups.reduce((sum, group) => sum + group.items.length, 0), groups }
  },

  /* ---- 统一消息 ---- */
  'GET /messages': ({ query }) => {
    const type = String(query.type ?? '')
    const keyword = String(query.keyword ?? '')
    const onlyUnread = String(query.unreadOnly ?? '') === 'true'
    const list = MESSAGES.filter((item) => {
      if (type && type !== '全部' && item.type !== type) return false
      if (onlyUnread && item.read) return false
      return matchKeyword(keyword, item.title, item.content)
    })
    return paginate(list, query)
  },

  'GET /messages/unread-count': () => MESSAGES.filter((item) => !item.read).length,

  'POST /messages/:id/read': ({ params }) => {
    const item = MESSAGES.find((message) => message.id === params.id)
    if (item) item.read = true
    return { unread: MESSAGES.filter((message) => !message.read).length }
  },

  'POST /messages/read-all': () => {
    MESSAGES.forEach((item) => {
      item.read = true
    })
    return { unread: 0 }
  },

  /* ---- 任务清单（督办） ---- */
  'GET /tasklist/depts': () => DEPTS,

  /* 下拉框选项：来源、类型、年度，统一由后端给，页面不写死枚举 */
  'GET /tasklist/options': () => ({
    sources: TASK_SOURCE_OPTIONS,
    types: TASK_TYPE_OPTIONS,
    years: yearOptions(),
  }),

  'GET /tasklist/number': ({ query }) => {
    const dept = String(query.dept ?? '')
    if (!dept) throw new Error('请先选择处室')
    return { listNo: nextListNo(dept), taskNo: nextTaskNo(dept) }
  },

  'GET /tasklist/lists': () => listSummaries(),

  'GET /tasklist/lists/:id': ({ params }) => {
    const detail = listDetail(params.id)
    if (!detail) throw new Error('任务清单不存在')
    return detail
  },

  'POST /tasklist/lists': ({ body }) => {
    const draft = body as unknown as TaskListDraft
    if (!String(draft.name ?? '').trim()) throw new Error('请填写任务名称')
    if (!draft.tasks?.length) throw new Error('请至少添加一条子任务')
    return saveList(draft, Boolean(body.submit))
  },

  'DELETE /tasklist/lists/:id': ({ params }) => deleteList(params.id),

  'POST /tasklist/lists/:id/supervise': ({ params, body }) =>
    addSupervise(params.id, String(body.content ?? '')),

  'GET /tasklist/tasks': ({ query }) =>
    paginate(
      filterTasks({
        year: String(query.year ?? ''),
        source: String(query.source ?? ''),
        dept: String(query.dept ?? ''),
        type: String(query.type ?? ''),
        status: String(query.status ?? ''),
        checkStatus: String(query.checkStatus ?? ''),
        reportWay: String(query.reportWay ?? ''),
        keyword: String(query.keyword ?? ''),
      }),
      query,
    ),

  'GET /tasklist/tasks/:id': ({ params }) => {
    const detail = taskDetail(params.id)
    if (!detail) throw new Error('任务不存在')
    return detail
  },

  'GET /tasklist/tasks/:id/progress': ({ params }) => taskProgressHistory(params.id),

  'POST /tasklist/tasks/:id/confirm': ({ params }) => confirmTask(params.id),

  'POST /tasklist/tasks/:id/progress': ({ params, body }) =>
    saveProgress(params.id, {
      isDone: Boolean(body.isDone),
      isFinish: Boolean(body.isFinish),
      detail: String(body.detail ?? ''),
      periodKey: body.periodKey ? String(body.periodKey) : undefined,
    }),

  'POST /tasklist/tasks/:id/check': ({ params, body }) =>
    checkProgress(params.id, { checkLight: String(body.checkLight ?? '') as CheckLight }),

  'GET /tasklist/stat/monthly': ({ query }) =>
    statMonthly({
      year: String(query.year ?? ''),
      month: String(query.month ?? ''),
      dept: String(query.dept ?? ''),
      type: String(query.type ?? ''),
      reportWay: String(query.reportWay ?? ''),
    }),

  'GET /tasklist/stat/yearly': ({ query }) =>
    statYearly({
      year: String(query.year ?? ''),
      dept: String(query.dept ?? ''),
      type: String(query.type ?? ''),
    }),

  'GET /tasklist/stat/template': () => statTemplateRows(),
}

function matchPattern(pattern: string, path: string): Record<string, string> | null {
  const patternSegs = pattern.split('/').filter(Boolean)
  const pathSegs = path.split('/').filter(Boolean)
  if (patternSegs.length !== pathSegs.length) return null
  const params: Record<string, string> = {}
  for (let i = 0; i < patternSegs.length; i += 1) {
    const patternSeg = patternSegs[i]
    if (patternSeg.startsWith(':')) {
      params[patternSeg.slice(1)] = decodeURIComponent(pathSegs[i])
    } else if (patternSeg !== pathSegs[i]) {
      return null
    }
  }
  return params
}

/**
 * Mock 请求分发：与真实接口同路径，切换 VITE_USE_MOCK 即可对接后端。
 * 顺序匹配静态路由与带参数路由（/news/:id）。
 */
export async function mockRequest<T>(method: string, path: string, payload: RequestOptions = {}): Promise<T> {
  await delay()
  const key = `${method} ${path}`

  const exact = handlers[key]
  if (exact) {
    return exact({ body: payload.body ?? {}, query: payload.params ?? {}, params: {} }) as T
  }

  for (const [pattern, handler] of Object.entries(handlers)) {
    const [patternMethod, patternPath] = pattern.split(' ')
    if (patternMethod !== method || !patternPath.includes(':')) continue
    const params = matchPattern(patternPath, path)
    if (params) {
      return handler({ body: payload.body ?? {}, query: payload.params ?? {}, params }) as T
    }
  }

  console.warn(`[mock] 未定义的接口：${key}`)
  // 不能返回 null：transformRequestHook 会解构 `{ sessionid, result, message }` 而崩
  return { result: 'true', message: 'ok' } as T
}
