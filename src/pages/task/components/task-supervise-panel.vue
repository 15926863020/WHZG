<!--
 * 督办榜：重点任务督办榜
 * web 的督办记录只挂在任务清单上，没有「处室督办次数」这个指标，因此这里用可自洽的处室维度口径（task-db.ts）：
 * 各单位数值＝该处室承接任务涉及到的被督办清单个数（按清单去重，不重复计数）；
 * 全局督办总数＝所涉及清单的督办记录条数合计；涉及单位数＝被督办清单覆盖到的处室数。
 * 月份默认「全部」＝整年累计；选具体月份只认该月产生过督办记录的清单。
-->
<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { getSuperviseStat, SUPERVISE_MONTHS, TASK_YEARS } from '../task.mock'

const form = reactive({ year: '2026', month: '全部' })
/** 已查询条件：点「查询」后才生效 */
const applied = ref({ ...form })

const yearLabels = TASK_YEARS.map(item => `${item}年`)
const monthLabels = SUPERVISE_MONTHS.map(item => (item === '全部' ? '全部月份' : `${item}月`))

const yearIndex = computed(() => TASK_YEARS.indexOf(form.year))
const monthIndex = computed(() => SUPERVISE_MONTHS.indexOf(form.month))

const stat = computed(() => getSuperviseStat(applied.value.year, applied.value.month))

/** 柱状图：处室维度，柱高表示该处室被督办的清单个数 */
const maxCount = computed(() => Math.max(1, ...stat.value.units.map(item => item.count)))

function barHeight(count: number) {
  return `${Math.round((count / maxCount.value) * 100)}%`
}

function onYearChange(e: { detail: { value: string | number } }) {
  form.year = TASK_YEARS[Number(e.detail.value)]
}

function onMonthChange(e: { detail: { value: string | number } }) {
  form.month = SUPERVISE_MONTHS[Number(e.detail.value)]
}

function query() {
  applied.value = { ...form }
  uni.showToast({ title: '查询完成', icon: 'none' })
}
</script>

<template>
  <view class="panel-root">
    <!-- 查询条件 -->
    <view class="form-card">
      <picker mode="selector" :range="yearLabels" :value="yearIndex" @change="onYearChange">
        <view class="form-row">
          <text class="form-label">年度筛选</text>
          <text class="form-value">{{ form.year }}年</text>
          <js-icon icon="i-carbon-chevron-right" :size="16" color="#b9c4d2" />
        </view>
      </picker>
      <picker mode="selector" :range="monthLabels" :value="monthIndex" @change="onMonthChange">
        <view class="form-row form-row--last">
          <text class="form-label">月度筛选</text>
          <text class="form-value">{{ form.month === '全部' ? '全部月份' : `${Number(form.month)}月` }}</text>
          <js-icon icon="i-carbon-chevron-right" :size="16" color="#b9c4d2" />
        </view>
      </picker>
    </view>

    <view class="query-btn" @click="query">
      查询
    </view>

    <!-- 汇总 -->
    <view class="sum-card">
      <view class="sum-item">
        <text class="sum-value">{{ stat.total }}</text>
        <text class="sum-label">全局督办总数</text>
      </view>
      <view class="sum-item">
        <text class="sum-value">{{ stat.unitCount }}</text>
        <text class="sum-label">涉及单位数</text>
      </view>
    </view>

    <!-- 各单位被督办清单数：处室承接任务有多少个所属清单被督办过（按清单去重） -->
    <view class="unit-title">
      <view class="unit-title-bar" />
      <text>各单位被督办清单数</text>
      <text class="unit-unit">单位：个</text>
    </view>

    <view v-if="stat.units.length" class="chart-card">
      <view class="chart-scroll">
        <view class="chart-track">
          <view v-for="item in stat.units" :key="item.name" class="chart-col">
            <text class="chart-value">{{ item.count }}</text>
            <view class="chart-bar-wrap">
              <view class="chart-bar" :style="{ height: barHeight(item.count) }" />
            </view>
            <text class="chart-name">{{ item.name }}</text>
          </view>
        </view>
      </view>
    </view>
    <view v-else class="unit-empty">
      所选范围暂无督办记录
    </view>
  </view>
</template>

<style scoped lang="scss">
.panel-root {
  padding-bottom: 24rpx;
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

/* ---------- 汇总 ---------- */
.sum-card {
  display: flex;
  align-items: center;
  margin: 32rpx 20rpx 0;
  padding: 40rpx 0;
  border-radius: 16rpx;
  background-color: #fff;
}

.sum-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.sum-value {
  font-size: 58rpx;
  font-weight: 700;
  color: #1b4f9c;
}

.sum-label {
  font-size: 26rpx;
  color: #4a5a70;
}

/* ---------- 各单位统计 ---------- */
.unit-title {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin: 36rpx 28rpx 0;
  font-size: 30rpx;
  font-weight: 700;
  color: #1b2a3a;
}

.unit-title-bar {
  width: 8rpx;
  height: 30rpx;
  flex: none;
  border-radius: 4rpx;
  background-color: #2b7ef0;
}

.unit-unit {
  margin-left: auto;
  font-size: 22rpx;
  font-weight: 400;
  color: #9aa7b8;
}

/* ---------- 各单位督办柱状图（同 web 处室柱状图：柱身 + 轴下处室名） ---------- */
.chart-card {
  margin: 20rpx 20rpx 0;
  padding: 28rpx 0 20rpx;
  border-radius: 16rpx;
  background-color: #fff;
}

.chart-scroll {
  width: 100%;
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
  padding: 0 20rpx;
}

.chart-col {
  width: 96rpx;
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.chart-value {
  font-size: 22rpx;
  font-weight: 600;
  color: #1b2a3a;
}

.chart-bar-wrap {
  width: 100%;
  height: 240rpx;
  margin-top: 8rpx;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.chart-bar {
  width: 32rpx;
  border-radius: 6rpx 6rpx 0 0;
  background: linear-gradient(180deg, #f2b45c, #e8a33d);
}

.chart-name {
  width: 92rpx;
  margin-top: 12rpx;
  font-size: 20rpx;
  line-height: 1.3;
  text-align: center;
  color: #4a5a70;
  word-break: break-all;
}

.unit-empty {
  margin: 20rpx 20rpx 0;
  padding: 120rpx 0;
  border-radius: 16rpx;
  background-color: #fff;
  font-size: 26rpx;
  text-align: center;
  color: #9aa7b8;
}
</style>
