<!--
 * 任务清单：搜索 + 年份/月份/处室筛选 + 状态胶囊 + 任务卡片列表
 * 数据与排序同 jeesite-web 任务清单页（task-db.ts），卡片点击进任务详情
-->
<script setup lang="ts">
import type { TaskStatus, TaskStatusTab } from '../task.mock'
import { computed, ref } from 'vue'
import { filterTasks, STAT_DEPTS, TASK_MONTHS, TASK_STATUS_TABS, TASK_YEARS } from '../task.mock'
import TaskDetail from './task-detail.vue'

const keyword = ref('')
const year = ref('2026')
const month = ref('11')
const dept = ref('全部处室')
const status = ref<TaskStatusTab>('全部')

/** 当前打开的详情任务：为空时不渲染详情层 */
const activeTaskId = ref('')

const yearLabels = TASK_YEARS.map(item => `${item}年`)
const monthLabels = TASK_MONTHS.map(item => `${item}月`)

const yearIndex = computed(() => TASK_YEARS.indexOf(year.value))
const monthIndex = computed(() => TASK_MONTHS.indexOf(month.value))
const deptIndex = computed(() => STAT_DEPTS.indexOf(dept.value))

const rows = computed(() =>
  filterTasks({
    keyword: keyword.value,
    year: year.value,
    month: month.value,
    dept: dept.value,
    status: status.value,
  }),
)

function onYearChange(e: { detail: { value: string | number } }) {
  year.value = TASK_YEARS[Number(e.detail.value)]
}

function onMonthChange(e: { detail: { value: string | number } }) {
  month.value = TASK_MONTHS[Number(e.detail.value)]
}

function onDeptChange(e: { detail: { value: string | number } }) {
  dept.value = STAT_DEPTS[Number(e.detail.value)]
}

/** 取消：清空搜索关键词，恢复全部任务 */
function cancelSearch() {
  keyword.value = ''
}

function statusClass(value: TaskStatus) {
  if (value === '已完结')
    return 'is-done'
  if (value === '逾期')
    return 'is-overdue'
  if (value === '待确认')
    return 'is-wait'
  return 'is-doing'
}
</script>

<template>
  <view class="panel-root">
    <!-- 搜索 -->
    <view class="search-bar">
      <view class="search-box">
        <js-icon icon="i-carbon-search" :size="16" color="#9aa7b8" />
        <input
          v-model="keyword"
          class="search-input"
          type="text"
          placeholder="请输入任务名称搜索"
          placeholder-style="color:#9aa7b8;font-size:26rpx"
        >
      </view>
      <text class="search-cancel" @click="cancelSearch">取消</text>
    </view>

    <!-- 年份 / 月份 / 处室 -->
    <view class="filter-bar">
      <picker mode="selector" :range="yearLabels" :value="yearIndex" @change="onYearChange">
        <view class="filter-item">
          <text class="filter-label">年份</text>
          <text class="filter-value">{{ year }}年</text>
          <js-icon icon="i-carbon-chevron-down" :size="14" color="#9aa7b8" />
        </view>
      </picker>
      <view class="filter-split" />
      <picker mode="selector" :range="monthLabels" :value="monthIndex" @change="onMonthChange">
        <view class="filter-item">
          <text class="filter-label">月份</text>
          <text class="filter-value">{{ month }}月</text>
          <js-icon icon="i-carbon-chevron-down" :size="14" color="#9aa7b8" />
        </view>
      </picker>
      <view class="filter-split" />
      <picker mode="selector" :range="STAT_DEPTS" :value="deptIndex" @change="onDeptChange">
        <view class="filter-item filter-item--dept">
          <text class="filter-value filter-value--dept">{{ dept }}</text>
          <js-icon icon="i-carbon-chevron-down" :size="14" color="#9aa7b8" />
        </view>
      </picker>
    </view>

    <!-- 状态胶囊 -->
    <view class="status-bar">
      <view
        v-for="item in TASK_STATUS_TABS"
        :key="item"
        class="status-chip"
        :class="{ 'is-active': status === item }"
        @click="status = item"
      >
        {{ item }}
      </view>
    </view>

    <!-- 任务列表 -->
    <view class="task-card">
      <view v-for="(row, index) in rows" :key="row.id" class="task-item" @click="activeTaskId = row.id">
        <view class="task-head">
          <text class="task-seq">{{ index + 1 }}</text>
          <text class="task-no">{{ row.taskNo }}</text>
          <text class="task-status" :class="statusClass(row.status)">{{ row.status }}</text>
        </view>
        <text class="task-content">{{ row.content }}</text>
        <view class="task-foot">
          <text class="task-dept">{{ row.dept }}</text>
          <view class="task-date">
            <js-icon icon="i-carbon-time" :size="14" color="#9aa7b8" />
            <text class="task-date-text">{{ row.dueDate }}</text>
          </view>
        </view>
      </view>
      <view v-if="!rows.length" class="task-empty">
        暂无符合条件的任务
      </view>
    </view>

    <!-- 任务详情（只读） -->
    <TaskDetail v-if="activeTaskId" :task-id="activeTaskId" @close="activeTaskId = ''" />
  </view>
</template>

<style scoped lang="scss">
.panel-root {
  padding-bottom: 24rpx;
}

/* ---------- 搜索 ---------- */
.search-bar {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 24rpx 28rpx;
  background-color: #fff;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 12rpx;
  flex: 1;
  min-width: 0;
  height: 76rpx;
  padding: 0 24rpx;
  border-radius: 12rpx;
  background-color: #f2f3f5;
}

.search-input {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: #1b2a3a;
}

.search-cancel {
  flex: none;
  font-size: 28rpx;
  color: #1b2a3a;
}

/* ---------- 筛选 ---------- */
.filter-bar {
  display: flex;
  align-items: center;
  padding: 20rpx 28rpx 24rpx;
  background-color: #fff;
}

.filter-split {
  width: 1rpx;
  height: 32rpx;
  flex: none;
  margin: 0 16rpx;
  background-color: #e6eaf0;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 6rpx;
}

.filter-item--dept {
  flex: 1;
  min-width: 0;
  justify-content: flex-end;
}

.filter-label {
  flex: none;
  font-size: 26rpx;
  color: #8a99ad;
}

.filter-value {
  flex: none;
  font-size: 26rpx;
  color: #1b2a3a;
}

.filter-value--dept {
  flex: 1;
  min-width: 0;
  text-align: right;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* ---------- 状态胶囊 ---------- */
.status-bar {
  display: flex;
  align-items: center;
  gap: 18rpx;
  padding: 20rpx 28rpx;
  background-color: #f1f3f7;
}

.status-chip {
  flex: 1;
  padding: 14rpx 0;
  border: 1rpx solid #dfe4ec;
  border-radius: 40rpx;
  background-color: #fff;
  font-size: 26rpx;
  text-align: center;
  white-space: nowrap;
  color: #4a5a70;
}

.status-chip.is-active {
  border-color: #2b7ef0;
  background-color: #2b7ef0;
  font-weight: 600;
  color: #fff;
}

/* ---------- 任务卡片 ---------- */
.task-card {
  margin: 0 20rpx;
  padding: 0 24rpx;
  border-radius: 16rpx;
  background-color: #fff;
}

.task-item {
  padding: 26rpx 0 22rpx;
}

.task-item + .task-item {
  border-top: 1rpx solid #eef1f6;
}

.task-head {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.task-seq {
  width: 44rpx;
  height: 44rpx;
  flex: none;
  border-radius: 8rpx;
  background-color: #2b7ef0;
  font-size: 24rpx;
  line-height: 44rpx;
  text-align: center;
  color: #fff;
}

.task-no {
  font-size: 26rpx;
  color: #8a99ad;
}

.task-status {
  padding: 4rpx 14rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
}

.task-status.is-done {
  background-color: #e9f8ee;
  color: #34a853;
}

.task-status.is-doing {
  background-color: #eaf2ff;
  color: #2b7ef0;
}

.task-status.is-overdue {
  background-color: #fdecec;
  color: #e04b4b;
}

.task-status.is-wait {
  background-color: #f2f4f7;
  color: #6b7a90;
}

.task-content {
  margin-top: 18rpx;
  font-size: 30rpx;
  line-height: 1.5;
  color: #1b2a3a;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.task-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 18rpx;
  padding-top: 18rpx;
  border-top: 1rpx dashed #e6eaf0;
}

.task-dept {
  flex: 1;
  min-width: 0;
  font-size: 26rpx;
  color: #8a99ad;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.task-date {
  display: flex;
  align-items: center;
  gap: 8rpx;
  flex: none;
}

.task-date-text {
  font-size: 26rpx;
  color: #8a99ad;
}

.task-empty {
  padding: 80rpx 0;
  font-size: 26rpx;
  text-align: center;
  color: #9aa7b8;
}
</style>
