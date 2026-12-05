<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Card, Empty, Flex, message } from 'antdv-next';
import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
import { fetchMeetingSchedule, fetchWorkbenchOverview, fetchWorkbenchTodos } from '@jeesite/core/portal/api/workbench';
import type { MeetingGroup, TodoStatItem, WorkbenchOverview } from '@jeesite/core/portal/types/domain';

const router = useRouter();

const data = ref<WorkbenchOverview | null>(null);
const todoStats = ref<TodoStatItem[]>([]);
const meetingGroups = ref<MeetingGroup[]>([]);
const meetingDate = ref('');
const loading = ref(true);

/* ---- 快捷入口：站内应用（任务清单）+ 外部业务系统 ----
   站内应用是独立页签应用，跳本门户路由；外部系统按其地址直接新开浏览器页签 */
interface QuickApp {
  key: string;
  name: string;
  icon: string;
  /** 站内路由，如 /task/list */
  path?: string;
  /** 外部系统地址 */
  url?: string;
}

const QUICK_APPS: QuickApp[] = [
  { key: 'portal-task', name: '任务清单', icon: 'clipboard', path: '/task/list' },
  { key: 'app-hanzhiban', name: '汉智办', icon: 'dashboard', url: 'http://10.41.243.6:8080/jyh/' },
  { key: 'app-worksite-safety', name: '安全风险防控一张图', icon: 'shield', url: 'http://10.13.31.36:8003/worksite-safety' },
  { key: 'app-tunnel-gas', name: '中毒窒息风险防控一张图', icon: 'warning', url: 'http://10.32.248.101:8701/guanlang/tunnel' },
  { key: 'app-urban-renewal', name: '城市更新一张图', icon: 'map', url: 'http://10.13.31.129:8086/whcg169' },
  { key: 'app-house-collapse', name: '老旧房屋坍塌风险防控一张图', icon: 'home', url: 'http://10.32.248.101:8701/ljtt/' },
];

const appEntries = computed(() => QUICK_APPS);

function openApp(id: string) {
  const target = appEntries.value.find((item) => item.key === id);
  if (!target) return;
  const href = target.url ?? (target.path ? router.resolve(target.path).href : '');
  if (!href) {
    message.success(`正在打开「${target.name}」…（演示环境不跳转外部系统）`);
    return;
  }
  /* 被浏览器拦截时不劫持当前页，只提示 */
  const win = window.open(href, '_blank');
  if (win) {
    try {
      win.opener = null;
    } catch {
      /* 跨域窗口不可写，忽略 */
    }
    return;
  }
  message.warning('新页签被浏览器拦截，请在地址栏允许本站弹出窗口后重试');
}

/* ---- 待办统计：任务清单是独立页签应用，进新页签；其余站内跳转 ---- */
function openTodo(path: string) {
  if (!path.startsWith('/task')) {
    router.push(path);
    return;
  }
  const win = window.open(router.resolve(path).href, '_blank');
  if (win) {
    try {
      win.opener = null;
    } catch {
      /* 跨域窗口不可写，忽略 */
    }
    return;
  }
  message.warning('新页签被浏览器拦截，请在地址栏允许本站弹出窗口后重试');
}

/* ---- 会议日程：可选日期，按会议室正序分组 ---- */
const WEEK_HEADS = ['一', '二', '三', '四', '五', '六', '日'];

const pad2 = (value: number) => String(value).padStart(2, '0');
const toDateString = (value: Date) => `${value.getFullYear()}-${pad2(value.getMonth() + 1)}-${pad2(value.getDate())}`;

/** 今天：用于标出当日并支持一键回到今天 */
const today = toDateString(new Date());
/** 日历当前展示的月份 YYYY-MM */
const cursorMonth = ref(today.slice(0, 7));

const calendarTitle = computed(() => {
  const [year, month] = cursorMonth.value.split('-');
  return `${year} 年 ${Number(month)} 月`;
});

/** 日历格子：周一为首列，当月 1 号之前的空位补 null */
const calendarCells = computed<Array<{ date: string; day: number } | null>>(() => {
  const [year, month] = cursorMonth.value.split('-').map(Number);
  const blanks = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells: Array<{ date: string; day: number } | null> = Array.from({ length: blanks }, () => null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ date: `${cursorMonth.value}-${pad2(day)}`, day });
  }
  return cells;
});

const meetingTotal = computed(() => meetingGroups.value.reduce((sum, group) => sum + group.bookings.length, 0));

/** 已收起的会议室 id */
const collapsedRooms = ref<string[]>([]);
/** 首次数据到达时按「只展开第一个会议室」初始化一次 */
let collapseReady = false;

function isCollapsed(roomId: string) {
  return collapsedRooms.value.includes(roomId);
}

function toggleGroup(roomId: string) {
  collapsedRooms.value = isCollapsed(roomId)
    ? collapsedRooms.value.filter((id) => id !== roomId)
    : [...collapsedRooms.value, roomId];
}

function shiftMonth(step: number) {
  const [year, month] = cursorMonth.value.split('-').map(Number);
  const next = new Date(year, month - 1 + step, 1);
  cursorMonth.value = `${next.getFullYear()}-${pad2(next.getMonth() + 1)}`;
}

async function loadMeetings(date?: string) {
  const schedule = await fetchMeetingSchedule(date);
  meetingGroups.value = schedule.groups;
  meetingDate.value = schedule.date;
  /* 首次加载：默认展开第一个会议室，其余收起 */
  if (!collapseReady) {
    collapsedRooms.value = schedule.groups.slice(1).map((group) => group.room.id);
    collapseReady = true;
  }
}

async function pickDate(date: string) {
  if (date === meetingDate.value) return;
  await loadMeetings(date);
  cursorMonth.value = date.slice(0, 7);
}

async function backToToday() {
  cursorMonth.value = today.slice(0, 7);
  await pickDate(today);
}

function formatDateTime(value: string) {
  return value.slice(5, 16);
}

async function load() {
  const [overview, todos] = await Promise.all([fetchWorkbenchOverview(), fetchWorkbenchTodos(), loadMeetings()]);
  data.value = overview;
  todoStats.value = todos.items;
}

onMounted(async () => {
  try {
    await load();
  } finally {
    loading.value = false;
  }
});

/* ---- 应用磁贴底色：蓝 / 青 / 绿 / 橙 / 红 / 青绿 / 紫 / 棕，按 key 稳定取色 ---- */
const TONES: Array<[string, string]> = [
  ['#4a8fe0', '#2a63c4'],
  ['#52b0ec', '#2f86d0'],
  ['#63b273', '#3d9152'],
  ['#eaa63f', '#cf8420'],
  ['#e2735f', '#c44a38'],
  ['#4fb6ad', '#2b9089'],
  ['#8f78d4', '#6a51b8'],
  ['#c58a4e', '#a2672f'],
];

function toneOf(key: string) {
  let sum = 0;
  for (let i = 0; i < key.length; i += 1) sum += key.charCodeAt(i);
  const [from, to] = TONES[sum % TONES.length];
  return { background: `linear-gradient(180deg, ${from}, ${to})` };
}
</script>

<template>
  <div class="wb portal-scope">
    <div class="wb-grid">
      <!-- 左：待办统计（上）+ 快捷入口 + 工作动态（下） -->
      <div class="col-main">
        <Card v-if="todoStats.length" class="wb-panel pt-todo" variant="borderless">
          <template #title>
            <span class="ap-ico"><PortalIcon name="bell" :size="12" /></span>
            <h3 class="ap-title">我的待办</h3>
          </template>
          <template #extra>
            <div class="td-inline">
              <template v-for="(item, index) in todoStats" :key="item.key">
                <span v-if="index > 0" class="td-sep">·</span>
                <button
                  type="button"
                  class="td-item"
                  :title="`${item.name} ${item.value}${item.unit}`"
                  @click="openTodo(item.path)"
                >
                  <span class="td-name">{{ item.name }}</span>
                  <b class="td-value">{{ item.value }}<i class="td-unit">{{ item.unit }}</i></b>
                </button>
              </template>
            </div>
          </template>
        </Card>

        <Card class="wb-panel wb-panel--scroll pt-apps" variant="borderless">
          <template #title>
            <span class="ap-ico"><PortalIcon name="apps" :size="12" /></span>
            <h3 class="ap-title">快捷入口</h3>
          </template>
          <Flex v-if="appEntries.length" class="wb-apps" wrap :gap="12">
            <button
              v-for="item in appEntries"
              :key="item.key"
              type="button"
              class="cg-item"
              :title="item.name"
              @click="openApp(item.key)"
            >
              <span class="cg-tile" :style="toneOf(item.key)">
                <PortalIcon :name="item.icon || 'apps'" :size="22" />
              </span>
              <b class="cg-name">{{ item.name }}</b>
            </button>
          </Flex>
          <Empty v-else :styles="{ image: { height: '40px' } }" description="暂无已授权应用" />
        </Card>

        <Card class="wb-panel wb-panel--flush pt-news" variant="borderless">
          <template #title>
            <span class="ap-ico"><PortalIcon name="file" :size="12" /></span>
            <h3 class="ap-title">工作动态</h3>
          </template>
          <template #extra>
            <button type="button" class="lnk" @click="router.push('/workbench/news')">
              全部 <PortalIcon name="arrowRight" :size="11" />
            </button>
          </template>
          <ul v-if="data?.news?.length" class="nw">
            <li v-for="item in data.news.slice(0, 7)" :key="item.id" @click="router.push(`/workbench/news/${item.id}`)">
              <span class="nt">{{ item.title }}</span>
              <span class="src">{{ item.source }}</span>
              <span class="nm num">{{ formatDateTime(item.publishedAt) }}</span>
            </li>
          </ul>
          <Empty v-else :styles="{ image: { height: '40px' } }" description="暂无资讯" />
        </Card>
      </div>

      <!-- 右：会议日程（可选日期，按会议室正序分组） -->
      <Card class="wb-panel wb-panel--scroll mt-panel" variant="borderless">
        <template #title>
          <span class="ap-ico"><PortalIcon name="calendar" :size="12" /></span>
          <h3 class="ap-title">会议日程</h3>
        </template>
        <div class="mt-cal">
          <div class="mt-cal-head">
            <button type="button" class="mt-nav" title="上个月" @click="shiftMonth(-1)">‹</button>
            <b class="mt-month">{{ calendarTitle }}</b>
            <button type="button" class="mt-today" @click="backToToday">今天</button>
            <button type="button" class="mt-nav" title="下个月" @click="shiftMonth(1)">›</button>
          </div>
          <div class="mt-week">
            <span v-for="week in WEEK_HEADS" :key="week">{{ week }}</span>
          </div>
          <div class="mt-days">
            <template v-for="(cell, index) in calendarCells" :key="cell?.date ?? `blank-${index}`">
              <button
                v-if="cell"
                type="button"
                class="mt-cell"
                :class="{ 'is-today': cell.date === today, 'is-active': cell.date === meetingDate }"
                @click="pickDate(cell.date)"
              >
                {{ cell.day }}
              </button>
              <span v-else class="mt-cell is-blank" />
            </template>
          </div>
        </div>
        <div v-for="group in meetingGroups" :key="group.room.id" class="mt-grp">
          <div
            class="mt-head"
            :class="{ 'is-collapsed': isCollapsed(group.room.id) }"
            :title="isCollapsed(group.room.id) ? '展开该会议室预定' : '收起该会议室预定'"
            @click="toggleGroup(group.room.id)"
          >
            <i class="mt-caret" />
            <b>{{ group.room.code }} {{ group.room.name }}</b>
            <i class="mt-cnt num">{{ group.bookings.length }} 场</i>
          </div>
          <ul v-if="group.bookings.length && !isCollapsed(group.room.id)" class="mt-list">
            <li v-for="item in group.bookings" :key="item.id">
              <div class="mt-row">
                <span class="mt-time num">{{ item.start }}—{{ item.end }}</span>
                <b class="mt-app">{{ item.applicant }}</b>
              </div>
              <p class="mt-use">用途：{{ item.purpose }}</p>
            </li>
          </ul>
          <p v-else-if="!group.bookings.length && !isCollapsed(group.room.id)" class="mt-idle">当日无预定</p>
        </div>
        <Empty v-if="!loading && !meetingTotal" :styles="{ image: { height: '40px' } }">
          <template #description>
            <p class="mt-empty-text">当日暂无会议室预定</p>
            <p class="mt-empty-hint">所有会议室都空闲</p>
          </template>
        </Empty>
      </Card>
    </div>
  </div>
</template>

<style scoped>
.wb {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: calc(100vh - var(--h-header));
  min-height: 660px;
  padding: 14px 20px 16px;
}

/* ---------- 两栏栅格：左侧自适应 + 右侧会议日程（340～420px，随屏宽按 25% 取值） ---------- */
.wb-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(340px, 25%, 420px);
  gap: 12px;
  align-items: stretch;
}
.col-main {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  min-width: 0;
}
/* ---------- 我的待办：标题栏右侧并排展示两项统计 ---------- */
.pt-todo {
  flex: none;
}
.pt-todo :deep(.ant-card-body) {
  display: none;
}
.td-inline {
  display: flex;
  align-items: center;
  gap: 10px;
}
.td-item {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  padding: 2px 6px;
  border-radius: 6px;
  transition: background 0.16s ease;
}
.td-item:hover {
  background: rgba(42, 107, 232, 0.08);
}
.td-name {
  font-size: 12px;
  color: var(--ink-3);
  white-space: nowrap;
}
.td-value {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--ink-1);
  font-variant-numeric: tabular-nums;
}
.td-unit {
  margin-left: 1px;
  font-size: 11px;
  font-style: normal;
  font-weight: 400;
  color: var(--ink-4);
}
.td-sep {
  font-size: 12px;
  color: var(--ink-4);
  user-select: none;
}
.pt-apps {
  flex: none;
  max-height: 50%;
  min-height: 0;
}
.pt-news {
  flex: 1;
  min-height: 0;
}

/* ---------- 面板：用 Card 承载 AppPanel 的视觉与布局语义 ---------- */
.wb-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--panel-bg);
  box-shadow: var(--panel-shadow);
  overflow: hidden;
}
/* 对角角标：左上 / 右下（与源面板保持一致） */
.wb-panel::before,
.wb-panel::after {
  content: '';
  position: absolute;
  width: 11px;
  height: 11px;
  border: 1.5px solid rgba(42, 107, 232, 0.4);
  pointer-events: none;
  z-index: 1;
}
.wb-panel::before {
  left: -1px;
  top: -1px;
  border-right: 0;
  border-bottom: 0;
  border-radius: 12px 0 0 0;
}
.wb-panel::after {
  right: -1px;
  bottom: -1px;
  border-left: 0;
  border-top: 0;
  border-radius: 0 0 12px 0;
}
.wb-panel :deep(.ant-card-head) {
  position: relative;
  flex: none;
  min-height: 38px;
  /* antd 默认给 head 加了 margin-bottom:-1px，会让内容区整体上移 1px，这里归零对齐源面板 */
  margin: 0;
  padding: 11px 14px 9px;
  border-bottom: 1px solid var(--line-soft);
  background: transparent;
}
/* 标题下的 44px 渐变短线 */
.wb-panel :deep(.ant-card-head)::after {
  content: '';
  position: absolute;
  left: 14px;
  bottom: -1px;
  width: 44px;
  height: 1.5px;
  border-radius: 2px;
  background: linear-gradient(90deg, var(--brand-500), rgba(42, 107, 232, 0));
}
.wb-panel :deep(.ant-card-head-title) {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  font-size: 14px;
  overflow: visible;
}
.wb-panel :deep(.ant-card-extra) {
  margin-left: auto;
  padding: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}
.wb-panel :deep(.ant-card-body) {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 8px 14px 10px;
}
.wb-panel--flush :deep(.ant-card-body) {
  padding: 0;
}
.wb-panel--scroll :deep(.ant-card-body) {
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--line) transparent;
}
.wb-panel--scroll :deep(.ant-card-body)::-webkit-scrollbar {
  width: 6px;
}
.wb-panel--scroll :deep(.ant-card-body)::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: var(--line);
}

/* 面板头部图标与标题 */
.ap-ico {
  display: grid;
  place-items: center;
  width: 19px;
  height: 19px;
  flex: none;
  border-radius: 6px;
  color: var(--brand-500);
  background: var(--accent-soft);
}
.ap-title {
  flex: none;
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.4px;
  white-space: nowrap;
  color: var(--ink-1);
}

/* 面板头部小工具 */
.lnk {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex: none;
  font-size: 11px;
  color: var(--ink-4);
  transition: color 0.16s ease;
}
.lnk:hover {
  color: var(--brand-500);
}

/* ---------- 资讯列表 ---------- */
.nw {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  padding: 2px 14px 4px;
}
.nw li {
  flex: 1 1 0;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  min-height: 32px;
  max-height: 52px;
  padding: 0 2px;
  border-bottom: 1px solid #f2f6fd;
  cursor: pointer;
  transition: background 0.14s ease;
}
.nw li:last-child {
  border-bottom: 0;
}
.nw li:hover {
  background: linear-gradient(90deg, rgba(235, 243, 255, 0.7), rgba(235, 243, 255, 0));
}
.nw .nt {
  flex: 1;
  min-width: 0;
  font-size: 12.5px;
  color: var(--ink-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.nw li:first-child .nt {
  color: var(--ink-1);
  font-weight: 500;
}
.nw li:hover .nt {
  color: var(--accent-ink);
}
.nw .src {
  flex: none;
  width: 168px;
  font-size: 11px;
  color: var(--ink-4);
  text-align: right;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.nw .nm {
  flex: none;
  font-size: 11px;
  color: var(--ink-4);
}

/* ---------- 快捷入口：图标在上、名称在下的紧凑磁贴，按行自动换行 ---------- */
.wb-apps {
  margin: 4px 0 6px;
}
.cg-item {
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  /* 名称有一行也有两行，顶部对齐才能让图标跨磁贴对齐 */
  justify-content: flex-start;
  gap: 8px;
  width: 104px;
  height: 104px;
  padding: 14px 8px 10px;
  border-radius: 12px;
  border: 1px solid #e9f1fd;
  background: linear-gradient(180deg, #fbfdff, #f7fbff);
  text-align: center;
  transition: border-color 0.16s ease, background 0.16s ease, box-shadow 0.16s ease;
}
.cg-item:hover {
  border-color: var(--brand-200);
  background: #fff;
  box-shadow: 0 6px 14px -10px rgba(28, 86, 201, 0.55);
}
.cg-tile {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  flex: none;
  border-radius: 12px;
  color: #fff;
  box-shadow: 0 6px 12px -8px rgba(15, 41, 74, 0.6);
  transition: transform 0.16s ease;
}
.cg-item:hover .cg-tile {
  transform: translateY(-1px);
}
.cg-name {
  flex: none;
  max-width: 100%;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.3;
  color: var(--ink-2);
  /* 长名称（如「老旧房屋坍塌风险防控一张图」）允许折两行，超出省略 */
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-align: center;
}
.cg-item:hover .cg-name {
  color: var(--accent-ink);
}

/* ---------- 会议日程 ---------- */
/* 日历吸顶，会议室分组在下方滚动 */
.mt-panel :deep(.ant-card-body) {
  justify-content: flex-start;
}
.mt-cal {
  position: sticky;
  top: 0;
  z-index: 2;
  flex: none;
  margin: -8px -14px 10px;
  padding: 6px 14px 8px;
  border-bottom: 1px solid var(--line-soft);
  background: var(--panel-bg);
}
.mt-cal-head {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 4px;
}
.mt-month {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-2);
}
.mt-nav {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  flex: none;
  font-size: 13px;
  line-height: 1;
  color: var(--ink-4);
  border-radius: 5px;
  transition: color 0.14s ease, background 0.14s ease;
}
.mt-nav:hover {
  color: var(--brand-600);
  background: #f1f6fd;
}
.mt-today {
  margin-left: auto;
  flex: none;
  font-size: 10.5px;
  color: var(--brand-600);
  padding: 1px 6px;
  border-radius: 5px;
  background: #eef4ff;
}
.mt-today:hover {
  background: #e2edff;
}
.mt-week,
.mt-days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}
.mt-week span {
  display: grid;
  place-items: center;
  height: 20px;
  font-size: 11px;
  color: var(--ink-4);
}
.mt-cell {
  display: grid;
  place-items: center;
  height: 28px;
  font-size: 12px;
  color: var(--ink-2);
  border-radius: 7px;
  transition: color 0.14s ease, background 0.14s ease;
}
.mt-cell.is-blank {
  visibility: hidden;
}
.mt-cell:hover {
  color: var(--brand-600);
  background: #eef4ff;
}
.mt-cell.is-today {
  color: var(--brand-600);
  font-weight: 600;
  box-shadow: inset 0 0 0 1px rgba(42, 107, 232, 0.36);
}
.mt-cell.is-active {
  color: #fff;
  font-weight: 600;
  background: linear-gradient(135deg, var(--brand-500), var(--brand-600));
  box-shadow: none;
}
/* 会议室：按卡片分组，卡片内以虚线分隔各场预定 */
.mt-grp {
  flex: none;
  padding: 8px 10px 9px;
  border-radius: 10px;
  border: 1px solid #e6eefc;
  background: linear-gradient(180deg, #fbfdff, #f7fbff);
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.mt-grp + .mt-grp {
  margin-top: 8px;
}
.mt-grp:hover {
  border-color: #d6e5fb;
  box-shadow: 0 8px 18px -16px rgba(24, 71, 148, 0.6);
}
.mt-head {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-bottom: 4px;
  padding: 0;
  cursor: pointer;
  user-select: none;
}
/* 展开/收起小三角：展开朝下，收起朝右 */
.mt-caret {
  flex: none;
  align-self: center;
  width: 0;
  height: 0;
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;
  border-top: 5px solid var(--ink-4);
  transition: transform 0.16s ease, border-top-color 0.16s ease;
}
.mt-head.is-collapsed .mt-caret {
  transform: rotate(-90deg);
}
.mt-head:hover b {
  color: var(--brand-600);
}
.mt-head:hover .mt-caret {
  border-top-color: var(--brand-500);
}
.mt-head b {
  flex: none;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-1);
}
.mt-cnt {
  flex: none;
  margin-left: auto;
  font-style: normal;
  font-size: 10px;
  color: var(--brand-500);
}
.mt-list {
  display: flex;
  flex-direction: column;
}
.mt-list li {
  padding: 6px 0 2px;
  border-top: 1px dashed #e3edfb;
}
.mt-list li:first-child {
  padding-top: 3px;
  border-top: 0;
}
.mt-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.mt-time {
  flex: none;
  font-size: 12px;
  font-weight: 600;
  color: var(--brand-600);
}
.mt-app {
  margin-left: auto;
  flex: none;
  font-size: 12px;
  font-weight: 500;
  color: var(--ink-1);
}
.mt-use {
  margin-top: 3px;
  font-size: 11px;
  color: var(--ink-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mt-idle {
  padding: 2px 2px 4px;
  font-size: 11.5px;
  color: var(--ink-4);
}
/* 空态文案：与源页面「当日暂无会议室预定 / 所有会议室都空闲」两行对齐 */
.mt-empty-text {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--ink-2);
}
.mt-empty-hint {
  margin-top: 4px;
  font-size: 11.5px;
  color: var(--ink-4);
}

/* ---------- 响应式 ---------- */
@media (max-width: 1024px) {
  .wb {
    height: auto;
    min-height: calc(100vh - var(--h-header));
  }
  .wb-grid {
    grid-template-columns: minmax(0, 1fr);
    align-items: start;
  }
  .pt-apps {
    min-height: 360px;
  }
}
</style>
