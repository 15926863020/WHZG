<!--
 * 总览：重点工作进度管理
 * 口径与 jeesite-web 任务清单「统计分析」完全一致（数据来自 task-db.ts）：
 * 月度＝7 张 KPI 卡 + 月度重点监控 + 处室任务完成情况；
 * 年度＝6 张 KPI 卡 + 处室完成率排名。
-->
<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import {
  getMonthStat,
  getYearStat,
  pctText,
  STAT_DEPTS,
  TASK_MONTHS,
  TASK_REPORT_WAYS,
  TASK_TYPES,
  TASK_YEARS,
} from '../task.mock'

const mode = ref<'month' | 'year'>('month')
const form = reactive({
  year: '2026',
  month: '11',
  dept: '全部处室',
  type: '全部',
  reportWay: '全部',
})
/** 已查询条件：点「查询」后才生效 */
const applied = ref({ ...form })

const yearLabels = TASK_YEARS.map(item => `${item}年`)
const monthLabels = TASK_MONTHS.map(item => `${item}月`)
const typeLabels = TASK_TYPES
const reportWayLabels = TASK_REPORT_WAYS
const deptLabels = STAT_DEPTS

const yearIndex = computed(() => TASK_YEARS.indexOf(form.year))
const monthIndex = computed(() => TASK_MONTHS.indexOf(form.month))
const typeIndex = computed(() => TASK_TYPES.indexOf(form.type))
const reportWayIndex = computed(() => TASK_REPORT_WAYS.indexOf(form.reportWay))
const deptIndex = computed(() => STAT_DEPTS.indexOf(form.dept))

type Tone = 'blue' | 'azure' | 'orange' | 'violet' | 'green' | 'teal' | 'slate'

interface KpiCard {
  label: string
  value: string
  /** 与 web 一致：已报数、实际完结数把率并入同一张卡 */
  rate?: string
  tone: Tone
}

const monthStat = computed(() => getMonthStat({ ...applied.value }))
const yearStat = computed(() => getYearStat({ ...applied.value }))

/** 月度 7 卡：逐项对应 web stat.vue 的 monthKpis */
const monthKpis = computed<KpiCard[]>(() => {
  const kpi = monthStat.value.kpi
  return [
    { label: '本月应报数', value: String(kpi.shouldReport), tone: 'blue' },
    { label: '本月已报数/率', value: String(kpi.reported), rate: pctText(kpi.reportRate), tone: 'orange' },
    { label: '本月提前完结数', value: String(kpi.finishEarly), tone: 'violet' },
    { label: '本月应完结任务数', value: String(kpi.shouldFinish), tone: 'azure' },
    { label: '本月实际完结数/率', value: String(kpi.finished), rate: pctText(kpi.finishRate), tone: 'green' },
    { label: '待确认任务数', value: String(kpi.pendingConfirm), tone: 'teal' },
    { label: '本月新增总数', value: String(kpi.newCount), tone: 'slate' },
  ]
})

/** 月度重点监控 6 项：与 web 「月度重点监控指标」一致 */
const monitor = computed(() => monthStat.value.monitor)
/** 处室任务完成情况：与 web deptBars 一致（本月完成数 / 该处室任务数，按处室字典顺序） */
const deptBars = computed(() => monthStat.value.deptBars)

/** 处室柱状图：双系列（任务总数 / 本月完成）共用同一纵轴最大值，与 web 柱状图同构 */
const maxDeptTotal = computed(() => Math.max(1, ...deptBars.value.map(row => row.total)))

function deptBarHeight(value: number) {
  return `${Math.round((value / maxDeptTotal.value) * 100)}%`
}

/** 年度 6 卡：逐项对应 web yearKpis */
const yearKpis = computed<KpiCard[]>(() => {
  const kpi = yearStat.value.kpi
  return [
    { label: '年度任务总数', value: String(kpi.total), tone: 'blue' },
    { label: '年度应完成任务数', value: String(kpi.shouldFinish), tone: 'azure' },
    { label: '年度完成数', value: String(kpi.finished), tone: 'green' },
    { label: '年度完成率', value: pctText(kpi.finishRate), tone: 'teal' },
    { label: '年度逾期任务数', value: String(kpi.overdue), tone: 'orange' },
    { label: '平均办结时长', value: `${kpi.avgDays}天`, tone: 'violet' },
  ]
})

/** 处室完成率排名：与 web deptRank 一致（完成率降序） */
const deptRank = computed(() => yearStat.value.deptRank)

const kpis = computed(() => (mode.value === 'month' ? monthKpis.value : yearKpis.value))

function onYearChange(e: { detail: { value: string | number } }) {
  form.year = TASK_YEARS[Number(e.detail.value)]
}

function onMonthChange(e: { detail: { value: string | number } }) {
  form.month = TASK_MONTHS[Number(e.detail.value)]
}

function onTypeChange(e: { detail: { value: string | number } }) {
  form.type = TASK_TYPES[Number(e.detail.value)]
}

function onReportWayChange(e: { detail: { value: string | number } }) {
  form.reportWay = TASK_REPORT_WAYS[Number(e.detail.value)]
}

function onDeptChange(e: { detail: { value: string | number } }) {
  form.dept = STAT_DEPTS[Number(e.detail.value)]
}

function query() {
  applied.value = { ...form }
  uni.showToast({ title: '查询完成', icon: 'none' })
}
</script>

<template>
  <view class="panel-root">
    <!-- 统计口径 -->
    <view class="mode-bar">
      <view class="mode-item" :class="{ 'is-active': mode === 'month' }" @click="mode = 'month'">
        月度统计
      </view>
      <view class="mode-item" :class="{ 'is-active': mode === 'year' }" @click="mode = 'year'">
        年度统计
      </view>
    </view>

    <!-- 查询条件 -->
    <view class="form-card">
      <picker mode="selector" :range="yearLabels" :value="yearIndex" @change="onYearChange">
        <view class="form-row">
          <text class="form-label">任务年度</text>
          <text class="form-value">{{ form.year }}年</text>
          <js-icon icon="i-carbon-chevron-right" :size="16" color="#b9c4d2" />
        </view>
      </picker>
      <picker v-if="mode === 'month'" mode="selector" :range="monthLabels" :value="monthIndex" @change="onMonthChange">
        <view class="form-row">
          <text class="form-label">统计月份</text>
          <text class="form-value">{{ Number(form.month) }}月</text>
          <js-icon icon="i-carbon-chevron-right" :size="16" color="#b9c4d2" />
        </view>
      </picker>
      <picker v-if="mode === 'month'" mode="selector" :range="reportWayLabels" :value="reportWayIndex" @change="onReportWayChange">
        <view class="form-row">
          <text class="form-label">周期类型</text>
          <text class="form-value">{{ form.reportWay }}</text>
          <js-icon icon="i-carbon-chevron-right" :size="16" color="#b9c4d2" />
        </view>
      </picker>
      <picker mode="selector" :range="deptLabels" :value="deptIndex" @change="onDeptChange">
        <view class="form-row">
          <text class="form-label">任务处室</text>
          <text class="form-value">{{ form.dept }}</text>
          <js-icon icon="i-carbon-chevron-right" :size="16" color="#b9c4d2" />
        </view>
      </picker>
      <picker mode="selector" :range="typeLabels" :value="typeIndex" @change="onTypeChange">
        <view class="form-row form-row--last">
          <text class="form-label">任务类型</text>
          <text class="form-value">{{ form.type }}</text>
          <js-icon icon="i-carbon-chevron-right" :size="16" color="#b9c4d2" />
        </view>
      </picker>
    </view>

    <view class="query-btn" @click="query">
      查询
    </view>

    <!-- 统计卡 -->
    <view class="kpi-grid">
      <view v-for="item in kpis" :key="item.label" class="kpi-card" :class="`is-${item.tone}`">
        <text class="kpi-label">{{ item.label }}</text>
        <text class="kpi-value">{{ item.value }}<text v-if="item.rate" class="kpi-rate">/{{ item.rate }}</text></text>
      </view>
    </view>

    <!-- 月度重点监控指标（同 web） -->
    <view v-if="mode === 'month'" class="dept-card">
      <view class="dept-title">
        <view class="dept-title-bar" />
        <text>月度重点监控指标</text>
      </view>
      <view class="monitor-grid">
        <view class="monitor-item">
          <text class="monitor-label">逾期任务数</text>
          <text class="monitor-value is-danger">{{ monitor.overdueNew }}<text class="monitor-unit">条</text></text>
        </view>
        <view class="monitor-item">
          <text class="monitor-label">逾期任务总数</text>
          <text class="monitor-value is-danger">{{ monitor.overdueTotal }}<text class="monitor-unit">条</text></text>
        </view>
        <view class="monitor-item">
          <text class="monitor-label">核查任务数</text>
          <text class="monitor-value is-works">{{ monitor.pendingCheck }}<text class="monitor-unit">条</text></text>
        </view>
      </view>
      <view class="monitor-item monitor-item--full">
        <text class="monitor-label">逾期责任处室</text>
        <view class="monitor-tags">
          <text v-for="name in monitor.overdueDepts" :key="name" class="tag tag-red">{{ name }}</text>
          <text v-if="!monitor.overdueDepts.length" class="tag tag-grey">无</text>
        </view>
      </view>
      <view class="monitor-item monitor-item--full">
        <text class="monitor-label">连续两月逾期处室</text>
        <view class="monitor-tags">
          <text v-for="name in monitor.twoMonthDepts" :key="name" class="tag tag-house">{{ name }}</text>
          <text v-if="!monitor.twoMonthDepts.length" class="tag tag-grey">无</text>
        </view>
      </view>
      <view class="monitor-item monitor-item--full">
        <text class="monitor-label">督办≥2次处室</text>
        <view class="monitor-tags">
          <text v-for="name in monitor.superviseDepts" :key="name" class="tag tag-blue">{{ name }}</text>
          <text v-if="!monitor.superviseDepts.length" class="tag tag-grey">无</text>
        </view>
      </view>
    </view>

    <!-- 月度：处室任务完成情况（同 web 双系列柱状图：任务总数 / 本月完成） -->
    <view v-if="mode === 'month' && deptBars.length" class="dept-card dept-card--chart">
      <view class="dept-title">
        <view class="dept-title-bar" />
        <text>处室任务完成情况</text>
        <view class="chart-legend">
          <text class="legend-dot is-total" />
          <text class="legend-text">任务总数</text>
          <text class="legend-dot is-done" />
          <text class="legend-text">本月完成</text>
        </view>
      </view>
      <view class="chart-scroll">
        <view class="chart-track">
          <view v-for="row in deptBars" :key="row.name" class="chart-col">
            <view class="chart-bar-wrap">
              <view class="chart-bar is-total" :style="{ height: deptBarHeight(row.total) }" />
              <view class="chart-bar is-done" :style="{ height: deptBarHeight(row.done) }" />
            </view>
            <text class="chart-name">{{ row.name }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 年度：处室完成率排名（同 web deptRank） -->
    <view v-if="mode === 'year' && deptRank.length" class="dept-card">
      <view class="dept-title">
        <view class="dept-title-bar" />
        <text>处室完成率排名</text>
      </view>
      <view v-for="(row, index) in deptRank" :key="row.name" class="rank-row">
        <text class="rank-no">{{ index + 1 }}</text>
        <view class="rank-main">
          <view class="dept-row-head">
            <text class="dept-name">{{ row.name }}</text>
            <text class="dept-num">{{ row.done }}/{{ row.total }} · {{ pctText(row.rate) }}</text>
          </view>
          <view class="dept-track">
            <view class="dept-bar" :style="{ width: `${Math.min(100, row.rate)}%` }" />
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.panel-root {
  padding-bottom: 24rpx;
}

/* ---------- 口径切换 ---------- */
.mode-bar {
  display: flex;
  align-items: center;
  background-color: #fff;
}

.mode-item {
  flex: 1;
  position: relative;
  padding: 26rpx 0 22rpx;
  font-size: 30rpx;
  text-align: center;
  color: #6b7a90;
}

.mode-item.is-active {
  font-weight: 600;
  color: #1b2a3a;
}

.mode-item.is-active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 96rpx;
  height: 6rpx;
  border-radius: 6rpx;
  background-color: #e63329;
  transform: translateX(-50%);
}

/* ---------- 查询条件 ---------- */
.form-card {
  margin: 20rpx 20rpx 0;
  padding: 4rpx 24rpx;
  border-radius: 16rpx;
  background-color: #fff;
}

.form-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 30rpx 0;
  border-bottom: 1rpx solid #eef1f6;
}

.form-row--last {
  border-bottom: none;
}

.form-label {
  flex: none;
  font-size: 28rpx;
  color: #4a5a70;
}

.form-value {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  text-align: right;
  color: #1b2a3a;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* ---------- 查询按钮 ---------- */
.query-btn {
  margin: 28rpx 20rpx 0;
  padding: 26rpx 0;
  border-radius: 48rpx;
  background-color: #22b573;
  font-size: 32rpx;
  font-weight: 600;
  text-align: center;
  color: #fff;
}

.query-btn:active {
  opacity: 0.86;
}

/* ---------- KPI 卡 ---------- */
.kpi-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  margin: 36rpx 20rpx 0;
}

.kpi-card {
  width: calc(50% - 10rpx);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  min-height: 184rpx;
  padding: 24rpx 16rpx;
  border-radius: 14rpx;
}

.kpi-card.is-blue {
  background: linear-gradient(135deg, #4a8ce6, #2a68cc);
}

.kpi-card.is-azure {
  background: linear-gradient(135deg, #3f9fe0, #1a6fae);
}

.kpi-card.is-orange {
  background: linear-gradient(135deg, #eda63a, #c97a06);
}

.kpi-card.is-violet {
  background: linear-gradient(135deg, #9184f2, #6c5ce0);
}

.kpi-card.is-green {
  background: linear-gradient(135deg, #2fbf8b, #0f8f60);
}

.kpi-card.is-teal {
  background: linear-gradient(135deg, #2bb9ab, #0c8b80);
}

.kpi-card.is-slate {
  background: linear-gradient(135deg, #8091ab, #55647d);
}

.kpi-label {
  font-size: 26rpx;
  line-height: 1.35;
  text-align: center;
  color: rgba(255, 255, 255, 0.95);
}

.kpi-value {
  font-size: 46rpx;
  font-weight: 700;
  color: #fff;
}

.kpi-rate {
  font-size: 26rpx;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
}

/* ---------- 处室完成情况 ---------- */
.dept-card {
  margin: 28rpx 20rpx 0;
  padding: 24rpx;
  border-radius: 16rpx;
  background-color: #fff;
}

.dept-title {
  display: flex;
  align-items: center;
  gap: 12rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #1b2a3a;
}

.dept-title-bar {
  width: 8rpx;
  height: 28rpx;
  flex: none;
  border-radius: 4rpx;
  background-color: #2b7ef0;
}

.dept-row {
  margin-top: 24rpx;
}

.dept-row-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.dept-name {
  flex: 1;
  min-width: 0;
  font-size: 26rpx;
  color: #3a4a5f;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.dept-num {
  flex: none;
  font-size: 22rpx;
  color: #8a99ad;
}

.dept-track {
  margin-top: 12rpx;
  height: 12rpx;
  border-radius: 6rpx;
  background-color: #eef1f6;
  overflow: hidden;
}

.dept-bar {
  height: 100%;
  border-radius: 6rpx;
  background-color: #2b7ef0;
}

/* ---------- 月度处室柱状图（同 web：任务总数 / 本月完成双系列） ---------- */
.dept-card--chart {
  padding-bottom: 20rpx;
  overflow: hidden;
}

.chart-legend {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-left: auto;
}

.legend-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 3rpx;
}

.legend-dot.is-total {
  background-color: #e8a33d;
}

.legend-dot.is-done {
  background-color: #0e9f6e;
}

.legend-text {
  font-size: 20rpx;
  font-weight: 400;
  color: #8a99ad;
}

.legend-text + .legend-dot {
  margin-left: 12rpx;
}

.chart-scroll {
  margin: 0 -24rpx;
  margin-top: 16rpx;
  white-space: nowrap;
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
}

.chart-scroll::-webkit-scrollbar {
  display: none;
}

.chart-track {
  display: inline-flex;
  flex-shrink: 0;
  align-items: flex-end;
  padding: 0 24rpx;
}

.chart-col {
  width: 92rpx;
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.chart-bar-wrap {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 4rpx;
  width: 100%;
  height: 220rpx;
}

.chart-bar {
  width: 20rpx;
  border-radius: 4rpx 4rpx 0 0;
}

.chart-bar.is-total {
  background: linear-gradient(180deg, #f2b45c, #e8a33d);
}

.chart-bar.is-done {
  background: linear-gradient(180deg, #4fd0a4, #0e9f6e);
}

.chart-name {
  width: 88rpx;
  margin-top: 12rpx;
  font-size: 20rpx;
  line-height: 1.3;
  text-align: center;
  color: #4a5a70;
  word-break: break-all;
}

/* ---------- 月度重点监控 ---------- */
.monitor-grid {
  display: flex;
  gap: 16rpx;
  margin-top: 20rpx;
}

.monitor-item {
  flex: 1;
  min-width: 0;
  padding: 20rpx 16rpx;
  border-radius: 12rpx;
  background-color: #f7f9fc;
}

.monitor-item--full {
  flex: none;
  margin-top: 16rpx;
}

.monitor-label {
  display: block;
  font-size: 24rpx;
  color: #6b7a90;
}

.monitor-value {
  display: block;
  margin-top: 10rpx;
  font-size: 40rpx;
  font-weight: 700;
  color: #1b2a3a;
}

.monitor-value.is-danger {
  color: #d34a4a;
}

.monitor-value.is-works {
  color: #2b7ef0;
}

.monitor-unit {
  margin-left: 4rpx;
  font-size: 22rpx;
  font-weight: 400;
  color: #8a99ad;
}

.monitor-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 14rpx;
}

.tag {
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  line-height: 1.4;
}

.tag-red {
  color: #d34a4a;
  background-color: #fdeceb;
}

.tag-blue {
  color: #2b6bc8;
  background-color: #eaf2fd;
}

.tag-house {
  color: #b2762a;
  background-color: #fdf3e6;
}

.tag-grey {
  color: #8a99ad;
  background-color: #f2f4f7;
}

/* ---------- 年度处室排名 ---------- */
.rank-row {
  display: flex;
  align-items: flex-start;
  gap: 16rpx;
  margin-top: 24rpx;
}

.rank-no {
  flex: none;
  width: 40rpx;
  min-height: 40rpx;
  border-radius: 8rpx;
  background-color: #eef3fb;
  font-size: 22rpx;
  line-height: 40rpx;
  text-align: center;
  color: #2b6bc8;
}

.rank-main {
  flex: 1;
  min-width: 0;
}
</style>
