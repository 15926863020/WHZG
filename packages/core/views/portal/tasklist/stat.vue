<script setup lang="ts">
/**
 * 统计分析：月度（KPI + 重点监控 + 两张图）与年度（KPI + 趋势 + 分布 + 处室排名）。
 *
 * 口径以确认稿 v3 第七节为准：
 * - 应报＝已下发、已确认接收、截至本月末尚未完结
 * - 逾期＝超完成时限且未完结；「逾期责任处室」同处室只算一次
 * - 处室柱状图按处室字典顺序（不按总数倒序）
 */
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { EChartsOption } from 'echarts';
import { Button, Empty, message } from 'antdv-next';
import PortalChart from '@jeesite/core/portal/components/PortalChart.vue';
import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
import {
  fetchDepts,
  fetchMonthStat,
  fetchTaskOptions,
  fetchYearStat,
} from '@jeesite/core/portal/api/tasklist';
import { AXIS_LABEL_STYLE, CHART_COLORS, SPLIT_LINE_STYLE } from '@jeesite/core/portal/components/chartTheme';
import { monthOptions, pad2, pctText } from './components/taskShared';
import type { Dept, MonthStat, YearStat } from '@jeesite/core/portal/types/tasklist';

const now = new Date();
const THIS_MONTH = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;
const THIS_YEAR = String(now.getFullYear());

const mode = ref<'month' | 'year'>('month');
const depts = ref<Dept[]>([]);
const years = ref<string[]>([THIS_YEAR]);
const types = ref<string[]>([]);
const router = useRouter();

const year = ref(THIS_YEAR);
const month = ref(THIS_MONTH);
const dept = ref('全部');
const type = ref('全部');
const reportWay = ref('全部');

const monthStat = ref<MonthStat | null>(null);
const yearStat = ref<YearStat | null>(null);
const loading = ref(true);

const months = computed(() => monthOptions(year.value));
const deptGroups = computed(() => [
  { label: '局机关', items: depts.value.filter((item) => item.type === '局机关') },
  { label: '直属单位', items: depts.value.filter((item) => item.type === '直属单位') },
]);

/* ---- 月度 KPI：7 项，已报/实完把率合并到同一张卡 ---- */
const monthKpis = computed(() => {
  const kpi = monthStat.value?.kpi;
  if (!kpi) return [];
  return [
    { key: 'shouldReport', label: '本月应报数', value: String(kpi.shouldReport), rate: '', tone: 'blue' },
    { key: 'reported', label: '本月已报数/率', value: String(kpi.reported), rate: pctText(kpi.reportRate), tone: 'orange' },
    { key: 'finishEarly', label: '本月提前完结数', value: String(kpi.finishEarly), rate: '', tone: 'violet' },
    { key: 'shouldFinish', label: '本月应完结任务数', value: String(kpi.shouldFinish), rate: '', tone: 'azure' },
    { key: 'finished', label: '本月实际完结数/率', value: String(kpi.finished), rate: pctText(kpi.finishRate), tone: 'green' },
    { key: 'pendingConfirm', label: '待确认任务数', value: String(kpi.pendingConfirm), rate: '', tone: 'teal' },
    { key: 'newCount', label: '本月新增总数', value: String(kpi.newCount), rate: '', tone: 'slate' },
  ];
});

/* ---- 年度 KPI ---- */
const yearKpis = computed(() => {
  const kpi = yearStat.value?.kpi;
  if (!kpi) return [];
  return [
    { key: 'total', label: '年度任务总数', value: String(kpi.total), rate: '', tone: 'blue' },
    { key: 'shouldFinish', label: '年度应完成任务数', value: String(kpi.shouldFinish), rate: '', tone: 'azure' },
    { key: 'finished', label: '年度完成数', value: String(kpi.finished), rate: '', tone: 'green' },
    { key: 'finishRate', label: '年度完成率', value: pctText(kpi.finishRate), rate: '', tone: 'teal' },
    { key: 'overdue', label: '年度逾期任务数', value: String(kpi.overdue), rate: '', tone: 'orange' },
    { key: 'avgDays', label: '平均办结时长', value: `${kpi.avgDays} 天`, rate: '', tone: 'violet' },
  ];
});

/* ---- 图表 ---- */
/** 任务状态语义色：已完结绿、进行中蓝、逾期红、待确认琥珀 */
const STATUS_COLORS: Record<string, string> = {
  待确认: '#c07812',
  进行中: '#4892ff',
  逾期: '#d34a4a',
  已完结: '#0e9f6e',
};

const donutOption = computed<EChartsOption>(() => {
  const list = (monthStat.value?.statusDist ?? []).filter((item) => item.value > 0);
  return {
    tooltip: { trigger: 'item', formatter: '{b}<br/>{c} 条（{d}%）' },
    legend: {
      bottom: 0,
      left: 'center',
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      textStyle: { color: '#3F5468', fontSize: 12 },
    },
    series: [
      {
        type: 'pie',
        radius: ['46%', '68%'],
        center: ['50%', '44%'],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: '#fff', borderWidth: 2 },
        label: { formatter: '{b}\n{c} 条', color: '#41587a', fontSize: 12, lineHeight: 18 },
        labelLine: { length: 10, length2: 12 },
        data: list.map((item) => ({
          name: item.name,
          value: item.value,
          itemStyle: { color: STATUS_COLORS[item.name] ?? CHART_COLORS[0] },
        })),
      },
    ],
  };
});

const deptBarOption = computed<EChartsOption>(() => {
  const list = monthStat.value?.deptBars ?? [];
  return {
    grid: { left: 4, right: 12, top: 44, bottom: 34, containLabel: true },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: {
      top: 0,
      right: 0,
      icon: 'roundRect',
      itemWidth: 10,
      itemHeight: 10,
      textStyle: { color: '#3F5468', fontSize: 12 },
    },
    xAxis: {
      type: 'category',
      data: list.map((item) => item.name),
      axisLine: { lineStyle: { color: '#C6D3E7' } },
      axisTick: { show: false },
      axisLabel: { ...AXIS_LABEL_STYLE, rotate: 38, fontSize: 11 },
    },
    yAxis: { type: 'value', minInterval: 1, axisLabel: AXIS_LABEL_STYLE, splitLine: SPLIT_LINE_STYLE },
    series: [
      {
        name: '任务总数',
        type: 'bar',
        barMaxWidth: 16,
        itemStyle: { color: '#e8a33d' },
        data: list.map((item) => item.total),
      },
      {
        name: '本月完成',
        type: 'bar',
        barMaxWidth: 16,
        itemStyle: { color: '#0e9f6e' },
        data: list.map((item) => item.done),
      },
    ],
  };
});

const trendOption = computed<EChartsOption>(() => {
  const trend = yearStat.value?.trend ?? [];
  return {
    grid: { left: 4, right: 16, top: 44, bottom: 0, containLabel: true },
    tooltip: { trigger: 'axis' },
    legend: {
      top: 0,
      right: 0,
      icon: 'roundRect',
      itemWidth: 10,
      itemHeight: 10,
      textStyle: { color: '#3F5468', fontSize: 12 },
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: trend.map((item) => item.month),
      axisLine: { lineStyle: { color: '#C6D3E7' } },
      axisTick: { show: false },
      axisLabel: AXIS_LABEL_STYLE,
    },
    yAxis: { type: 'value', minInterval: 1, axisLabel: AXIS_LABEL_STYLE, splitLine: SPLIT_LINE_STYLE },
    series: [
      { name: '应报数', type: 'line', smooth: true, symbol: 'circle', symbolSize: 5, data: trend.map((item) => item.shouldReport) },
      { name: '已填报数', type: 'line', smooth: true, symbol: 'circle', symbolSize: 5, data: trend.map((item) => item.reported) },
      { name: '完成数', type: 'line', smooth: true, symbol: 'circle', symbolSize: 5, data: trend.map((item) => item.finished) },
    ],
  };
});

/** 分布条形列表：给定 name/value，按最大值算条宽 */
function distBars(list: { name: string; value: number }[]) {
  const max = Math.max(1, ...list.map((item) => item.value));
  const total = list.reduce((sum, item) => sum + item.value, 0);
  return list.map((item) => ({
    ...item,
    width: `${Math.round((item.value / max) * 100)}%`,
    ratio: total ? Number(((item.value / total) * 100).toFixed(1)) : 0,
  }));
}

const typeDist = computed(() => distBars(yearStat.value?.typeDist ?? []));
const sourceDist = computed(() => distBars(yearStat.value?.sourceDist ?? []));

async function load() {
  loading.value = true;
  try {
    if (mode.value === 'month') {
      monthStat.value = await fetchMonthStat({
        year: year.value,
        month: month.value,
        dept: dept.value,
        type: type.value,
        reportWay: reportWay.value,
      });
    } else {
      yearStat.value = await fetchYearStat({ year: year.value, dept: dept.value, type: type.value });
    }
  } catch (err) {
    message.error(err instanceof Error ? err.message : '统计加载失败');
  } finally {
    loading.value = false;
  }
}

function resetFilters() {
  year.value = THIS_YEAR;
  month.value = THIS_MONTH;
  dept.value = '全部';
  type.value = '全部';
  reportWay.value = '全部';
}

/** 切换年度时把月份拉回合法值 */
function onYearChange() {
  if (!month.value.startsWith(year.value)) month.value = `${year.value}-12`;
}

watch([mode, year, month, dept, type, reportWay], () => load());

onMounted(async () => {
  load();
  try {
    const [deptList, options] = await Promise.all([fetchDepts(), fetchTaskOptions()]);
    depts.value = deptList;
    types.value = options.types;
    if (options.years.length) years.value = options.years;
  } catch {
    /* 选项失败不阻断统计 */
  }
});
</script>

<template>
  <div class="page portal-scope">
    <div class="page-head">
      <nav class="page-crumb-nav" aria-label="当前位置">
        <button type="button" class="page-crumb-link" @click="router.push('/task/list')">任务清单</button>
        <PortalIcon name="chevron-right" :size="12" class="page-crumb-arrow" />
        <span class="page-crumb-current">统计分析</span>
      </nav>
    </div>

    <div class="card filter-card">
      <div class="filter-item filter-item--mode">
        <div class="seg" role="group" aria-label="统计口径">
          <button type="button" class="seg-item" :class="{ 'is-active': mode === 'month' }" @click="mode = 'month'">月度统计</button>
          <button type="button" class="seg-item" :class="{ 'is-active': mode === 'year' }" @click="mode = 'year'">年度统计</button>
        </div>
      </div>
      <div class="filter-item">
        <span class="field-label">任务年度</span>
        <select v-model="year" class="select" @change="onYearChange">
          <option v-for="item in years" :key="item" :value="item">{{ item }} 年</option>
        </select>
      </div>
      <div v-if="mode === 'month'" class="filter-item">
        <span class="field-label">月份</span>
        <select v-model="month" class="select">
          <option v-for="item in months" :key="item.value" :value="item.value">{{ item.label }}</option>
        </select>
      </div>
      <div v-if="mode === 'month'" class="filter-item">
        <span class="field-label">周期类型</span>
        <select v-model="reportWay" class="select">
          <option value="全部">全部</option>
          <option value="月报">月报</option>
          <option value="周报">周报</option>
        </select>
      </div>
      <div class="filter-item">
        <span class="field-label">任务处室</span>
        <select v-model="dept" class="select">
          <option value="全部">全部</option>
          <optgroup v-for="group in deptGroups" :key="group.label" :label="group.label">
            <option v-for="item in group.items" :key="item.id" :value="item.name">{{ item.name }}</option>
          </optgroup>
        </select>
      </div>
      <div class="filter-item">
        <span class="field-label">任务类型</span>
        <select v-model="type" class="select">
          <option value="全部">全部</option>
          <option v-for="item in types" :key="item" :value="item">{{ item }}</option>
        </select>
      </div>
      <div class="filter-actions">
        <Button class="ghost-btn" @click="resetFilters">
          <PortalIcon name="refresh" :size="14" /> 重置
        </Button>
      </div>
    </div>

    <!-- 月度 -->
    <template v-if="mode === 'month'">
      <div class="stat-ribbon">
        <div v-for="item in monthKpis" :key="item.key" class="stat-card" :class="`is-${item.tone}`">
          <span class="stat-label">{{ item.label }}</span>
          <div class="stat-value num">
            {{ item.value }}<span v-if="item.rate" class="stat-rate">/{{ item.rate }}</span>
          </div>
        </div>
      </div>

      <div class="card monitor-card">
        <div class="card-head">
          <h3 class="card-title">月度重点监控指标</h3>
        </div>
        <div class="monitor-grid">
          <div class="monitor-item">
            <span class="m-label">逾期任务数</span>
            <b class="m-value num is-danger">{{ monthStat?.monitor.overdueNew ?? 0 }}<em>条</em></b>
          </div>
          <div class="monitor-item">
            <span class="m-label">逾期任务总数</span>
            <b class="m-value num is-danger">{{ monthStat?.monitor.overdueTotal ?? 0 }}<em>条</em></b>
          </div>
          <div class="monitor-item">
            <span class="m-label">核查任务数</span>
            <b class="m-value num is-works">{{ monthStat?.monitor.pendingCheck ?? 0 }}<em>条</em></b>
          </div>
          <div class="monitor-item">
            <span class="m-label">逾期责任处室</span>
            <div class="m-tags">
              <span v-for="name in monthStat?.monitor.overdueDepts ?? []" :key="name" class="tag tag-red">{{ name }}</span>
              <span v-if="!(monthStat?.monitor.overdueDepts ?? []).length" class="tag tag-grey">无</span>
            </div>
          </div>
          <div class="monitor-item">
            <span class="m-label">连续两月逾期处室</span>
            <div class="m-tags">
              <span v-for="name in monthStat?.monitor.twoMonthDepts ?? []" :key="name" class="tag tag-house">{{ name }}</span>
              <span v-if="!(monthStat?.monitor.twoMonthDepts ?? []).length" class="tag tag-grey">无</span>
            </div>
          </div>
          <div class="monitor-item">
            <span class="m-label">督办≥2次处室</span>
            <div class="m-tags">
              <span v-for="name in (monthStat?.monitor.superviseDepts ?? []).slice(0, 6)" :key="name" class="tag tag-blue">{{ name }}</span>
              <span
                v-if="(monthStat?.monitor.superviseDepts ?? []).length > 6"
                class="tag tag-grey"
              >
                等 {{ (monthStat?.monitor.superviseDepts ?? []).length }} 个
              </span>
              <span v-if="!(monthStat?.monitor.superviseDepts ?? []).length" class="tag tag-grey">无</span>
            </div>
          </div>
        </div>
      </div>

      <div class="chart-grid">
        <section class="card">
          <div class="card-head">
            <h3 class="card-title">任务进度状态</h3>
            <span class="card-extra muted">单位：条 / %</span>
          </div>
          <div class="card-body">
            <PortalChart v-if="monthStat" :option="donutOption" height="300px" />
            <p v-else class="loading-text">统计加载中…</p>
          </div>
        </section>
        <section class="card">
          <div class="card-head">
            <h3 class="card-title">处室任务完成情况</h3>
            <span class="card-extra muted">单位：条</span>
          </div>
          <div class="card-body">
            <PortalChart v-if="monthStat" :option="deptBarOption" height="300px" />
            <p v-else class="loading-text">统计加载中…</p>
          </div>
        </section>
      </div>
    </template>

    <!-- 年度 -->
    <template v-else>
      <div class="stat-ribbon stat-ribbon--6">
        <div v-for="item in yearKpis" :key="item.key" class="stat-card" :class="`is-${item.tone}`">
          <span class="stat-label">{{ item.label }}</span>
          <div class="stat-value num">{{ item.value }}</div>
        </div>
      </div>

      <section class="card trend-card">
        <div class="card-head">
          <h3 class="card-title">月度趋势<small>{{ year }} 年 1-12 月</small></h3>
          <span class="card-extra muted">应报数 / 已填报数 / 完成数</span>
        </div>
        <div class="card-body">
          <PortalChart v-if="yearStat" :option="trendOption" height="300px" />
          <p v-else class="loading-text">统计加载中…</p>
        </div>
      </section>

      <div class="chart-grid">
        <section class="card">
          <div class="card-head"><h3 class="card-title">任务类型分布</h3></div>
          <div class="card-body">
            <ul class="dist-list">
              <li v-for="item in typeDist" :key="item.name">
                <span class="dist-name">{{ item.name }}</span>
                <span class="dist-bar"><i :style="{ width: item.width }" /></span>
                <span class="dist-value num">{{ item.value }} 条 · {{ pctText(item.ratio) }}</span>
              </li>
              <li v-if="!typeDist.length" class="muted">暂无数据</li>
            </ul>
          </div>
        </section>
        <section class="card">
          <div class="card-head"><h3 class="card-title">任务来源分布</h3></div>
          <div class="card-body">
            <ul class="dist-list">
              <li v-for="item in sourceDist" :key="item.name">
                <span class="dist-name">{{ item.name }}</span>
                <span class="dist-bar"><i class="is-house" :style="{ width: item.width }" /></span>
                <span class="dist-value num">{{ item.value }} 条 · {{ pctText(item.ratio) }}</span>
              </li>
              <li v-if="!sourceDist.length" class="muted">暂无数据</li>
            </ul>
          </div>
        </section>
      </div>

      <section class="card rank-card">
        <div class="card-head">
          <h3 class="card-title">处室完成率排名<small>{{ year }} 年</small></h3>
          <span class="card-extra muted">完成率降序</span>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th class="col-center">排名</th>
                <th>处室</th>
                <th class="col-center">任务总数</th>
                <th class="col-center">完成数</th>
                <th>完成率</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in yearStat?.deptRank ?? []" :key="item.name">
                <td class="col-center num">{{ index + 1 }}</td>
                <td class="cell-main">{{ item.name }}</td>
                <td class="col-center num">{{ item.total }}</td>
                <td class="col-center num">{{ item.done }}</td>
                <td>
                  <div class="rate-cell">
                    <span class="rate-bar"><i :style="{ width: `${Math.min(100, item.rate)}%` }" /></span>
                    <b class="num">{{ pctText(item.rate) }}</b>
                  </div>
                </td>
              </tr>
              <tr v-if="!(yearStat?.deptRank ?? []).length" class="table-empty">
                <td colspan="5">
                  <Empty :styles="{ image: { display: 'none' } }">
                    <template #description><p class="empty-text">当前筛选下没有任务</p></template>
                  </Empty>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.ghost-btn {
  height: 32px;
  padding: 0 12px;
  gap: 6px;
  border-radius: 8px;
  font-size: 13px;
  color: var(--ink-2);
}
.ghost-btn:hover:not(:disabled) {
  color: var(--brand-700);
  border-color: var(--brand-200);
  background: var(--brand-50);
}
.filter-card,
.stat-ribbon,
.monitor-card,
.chart-grid,
.trend-card,
.rank-card {
  margin-top: 12px;
}
.filter-card {
  border-radius: 12px;
  border: 1px solid var(--line-soft);
  box-shadow: var(--sh-1);
}
/* 筛选条压成单行 */
.filter-card .filter-item {
  width: 168px;
}
.filter-item--mode {
  width: 200px;
}
.filter-item--mode .seg {
  width: 100%;
}
.filter-item--mode .seg-item {
  flex: 1 1 0;
  justify-content: center;
}

/* KPI 色块：7 张一行，已报/实完把率合并到同一张卡 */
.stat-ribbon {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 12px;
}
.stat-ribbon--6 {
  grid-template-columns: repeat(6, minmax(0, 1fr));
}
.stat-card {
  position: relative;
  padding: 12px 14px 14px;
  border-radius: 10px;
  overflow: hidden;
  color: #fff;
  box-shadow: 0 6px 14px rgba(16, 42, 84, 0.12);
}
.stat-card::after {
  content: '';
  position: absolute;
  right: -20px;
  top: -26px;
  width: 76px;
  height: 76px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.13);
}
.stat-label {
  position: relative;
  z-index: 1;
  display: block;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.92);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.stat-value {
  position: relative;
  z-index: 1;
  margin-top: 8px;
  font-size: 22px;
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.4px;
}
.stat-rate {
  margin-left: 1px;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0;
  color: rgba(255, 255, 255, 0.88);
}
.stat-card.is-blue {
  background: linear-gradient(135deg, #4a8ce6, #2a68cc);
}
.stat-card.is-azure {
  background: linear-gradient(135deg, #3f9fe0, #1a6fae);
}
.stat-card.is-orange {
  background: linear-gradient(135deg, #eda63a, #c97a06);
}
.stat-card.is-violet {
  background: linear-gradient(135deg, #9184f2, #6c5ce0);
}
.stat-card.is-green {
  background: linear-gradient(135deg, #2fbf8b, #0f8f60);
}
.stat-card.is-teal {
  background: linear-gradient(135deg, #2bb9ab, #0c8b80);
}
.stat-card.is-slate {
  background: linear-gradient(135deg, #8091ab, #55647d);
}
@media (max-width: 1100px) {
  .stat-ribbon {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
@media (max-width: 900px) {
  .stat-ribbon,
  .stat-ribbon--6 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* 重点监控：3 列 × 2 行指标栅格，数值类在上、处室类在下 */
.monitor-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px 0;
  padding: 18px 20px 20px;
}
.monitor-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
  padding: 0 24px;
  border-left: 1px solid var(--line-soft);
}
.monitor-item:nth-child(3n + 1) {
  padding-left: 0;
  border-left: 0;
}
.m-label {
  font-size: 12.5px;
  color: var(--ink-3);
  white-space: nowrap;
}
.m-value {
  font-size: 22px;
  font-weight: 600;
  line-height: 1.1;
  color: var(--ink-1);
}
.m-value em {
  margin-left: 3px;
  font-size: 12px;
  font-style: normal;
  font-weight: 400;
  color: var(--ink-4);
}
.m-value.is-danger {
  color: var(--danger);
}
.m-value.is-works {
  color: var(--works);
}
.m-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}
@media (max-width: 900px) {
  .monitor-grid {
    grid-template-columns: 1fr;
    gap: 16px 0;
  }
  .monitor-item {
    padding: 0;
    border-left: 0;
  }
}

/* 图表区 */
.chart-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.loading-text {
  padding: 40px;
  text-align: center;
  color: var(--ink-3);
}

/* 分布条形列表 */
.dist-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 4px 0 6px;
}
.dist-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
}
.dist-name {
  width: 88px;
  flex: none;
  color: var(--ink-2);
}
.dist-bar {
  flex: 1;
  height: 8px;
  border-radius: var(--r-pill);
  background: var(--surface-3);
  overflow: hidden;
}
.dist-bar i {
  display: block;
  height: 100%;
  border-radius: var(--r-pill);
  background: linear-gradient(90deg, #6a97ee, var(--brand));
}
.dist-bar i.is-house {
  background: linear-gradient(90deg, #e3b96b, var(--house));
}
.dist-value {
  width: 108px;
  flex: none;
  text-align: right;
  color: var(--ink-3);
  font-size: 12.5px;
}

/* 完成率 */
.rate-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}
.rate-bar {
  width: 160px;
  height: 6px;
  border-radius: var(--r-pill);
  background: var(--surface-3);
  overflow: hidden;
}
.rate-bar i {
  display: block;
  height: 100%;
  border-radius: var(--r-pill);
  background: linear-gradient(90deg, #6fcfa4, var(--works));
}
.rate-cell b {
  font-size: 13px;
  color: var(--ink-2);
}
</style>
