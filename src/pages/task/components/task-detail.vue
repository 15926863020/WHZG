<!--
 * 任务详情（只读）：任务清单卡片点击进入
 * 字段、分区、派生口径与 jeesite-web 任务详情页（task-detail.vue）一致：
 * 任务信息 13 项 + 任务内容 + 当期进展（含历史进展）
-->
<script setup lang="ts">
import type { TaskProgress, TaskStatus } from '../task.mock'
import { computed, ref } from 'vue'
import { THIS_MONTH } from '../task-db'
import { getTaskDetail, getTaskProgressHistory } from '../task.mock'

const props = defineProps<{ taskId: string }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const row = computed(() => getTaskDetail(props.taskId))
const history = computed(() => getTaskProgressHistory(props.taskId))
const historyOpen = ref(false)

/** 当期没说填报时，进度完成显示「未填报」而不是「否」 */
const doneText = computed(() => {
  const value = row.value?.progressDone
  if (value === null || value === undefined)
    return '未填报'
  return value ? '是' : '否'
})

/** 与「当期进展」对齐：本月最新一版记录算本期，其余都算历史 */
const currentHistoryId = computed(
  () => history.value.rows.find(item => item.isCurrent && item.periodKey.startsWith(THIS_MONTH))?.id ?? '',
)

function isCurrentPeriod(item: TaskProgress) {
  return item.id === currentHistoryId.value
}

/** 周期展示：2026-12 → 2026 年 12 月；2026-12-W2 → 2026 年 12 月第 2 周 */
function periodText(item: TaskProgress) {
  const [month, week] = item.periodKey.split('-W')
  const [yearText, monthText] = month.split('-')
  return week ? `${yearText} 年 ${Number(monthText)} 月第 ${week} 周` : `${yearText} 年 ${Number(monthText)} 月`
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

function lightClass(light: string) {
  if (light === '红灯')
    return 'is-red'
  if (light === '黄灯')
    return 'is-yellow'
  if (light === '绿灯')
    return 'is-green'
  return 'is-grey'
}
</script>

<template>
  <view class="detail-mask">
    <view class="detail-page">
      <view class="detail-bar">
        <text class="detail-bar-title">任务详情</text>
        <view class="detail-close" @click="emit('close')">
          <js-icon icon="i-carbon-close" :size="20" color="#4a5a70" />
        </view>
      </view>

      <view v-if="row" class="detail-body">
        <!-- 标题 + 状态 -->
        <view class="blk">
          <view class="dt-head">
            <text class="dt-title">{{ row.content }}</text>
            <text class="dt-status" :class="statusClass(row.status)">{{ row.status }}</text>
          </view>
        </view>

        <!-- 任务信息 -->
        <view class="blk">
          <view class="blk-title">
            <view class="blk-bar" />
            <text>任务信息</text>
          </view>
          <view class="dt-item">
            <text class="dt-label">任务编号</text>
            <text class="dt-value">{{ row.taskNo }}</text>
          </view>
          <view class="dt-item">
            <text class="dt-label">任务来源</text>
            <text class="dt-value">{{ row.source }}</text>
          </view>
          <view class="dt-item">
            <text class="dt-label">任务类型</text>
            <text class="dt-value">{{ row.type }}</text>
          </view>
          <view class="dt-item">
            <text class="dt-label">任务处室</text>
            <text class="dt-value">{{ row.dept }}</text>
          </view>
          <view class="dt-item">
            <text class="dt-label">配合处室</text>
            <text class="dt-value">{{ row.coDept || '—' }}</text>
          </view>
          <view class="dt-item">
            <text class="dt-label">报告方式</text>
            <text class="dt-value">{{ row.reportWay }}</text>
          </view>
          <view class="dt-item">
            <text class="dt-label">完成时限</text>
            <text class="dt-value">{{ row.dueDate }}</text>
          </view>
          <view class="dt-item">
            <text class="dt-label">超期天数</text>
            <text class="dt-value" :class="{ 'is-overdue': row.overdueDays > 0 }">
              {{ row.overdueDays > 0 ? `${row.overdueDays} 天` : '未超期' }}
            </text>
          </view>
          <view class="dt-item">
            <text class="dt-label">确认时间</text>
            <text class="dt-value">{{ row.confirmTime || '未确认' }}</text>
          </view>
          <view class="dt-item">
            <text class="dt-label">完结时间</text>
            <text class="dt-value">{{ row.finishTime || '—' }}</text>
          </view>
          <view class="dt-item dt-item--col">
            <text class="dt-label">依据支持</text>
            <text class="dt-value dt-value--block">{{ row.basis || '—' }}</text>
          </view>
          <view class="dt-item dt-item--col">
            <text class="dt-label">详细计划</text>
            <text class="dt-value dt-value--block">{{ row.plan || '—' }}</text>
          </view>
          <view class="dt-item dt-item--col">
            <text class="dt-label">所属清单</text>
            <text class="dt-value dt-value--block">{{ row.listNo }} · {{ row.listName }}</text>
          </view>
        </view>

        <!-- 任务内容 -->
        <view class="blk">
          <view class="blk-title">
            <view class="blk-bar" />
            <text>任务内容</text>
          </view>
          <view class="dt-block">
            {{ row.content }}
          </view>
        </view>

        <!-- 当期进展 -->
        <view class="blk">
          <view class="blk-title">
            <view class="blk-bar" />
            <text>当期进展</text>
            <view class="dt-more" @click="historyOpen = true">
              <text class="dt-more-text">历史进展</text>
              <text class="dt-more-num">{{ history.rows.length }}</text>
            </view>
          </view>
          <view class="dt-item">
            <text class="dt-label">进度是否完成</text>
            <text class="dt-value">{{ doneText }}</text>
          </view>
          <view class="dt-item">
            <text class="dt-label">任务是否完结</text>
            <text class="dt-value">{{ row.finishTime ? '是' : '否' }}</text>
          </view>
          <view class="dt-item">
            <text class="dt-label">核查</text>
            <text class="dt-value">{{ row.checkStatus || '—' }}</text>
          </view>
          <view class="dt-item">
            <text class="dt-label">完成评价</text>
            <view class="dt-value dt-value--icon">
              <view v-if="row.checkLight" class="check-dot" :class="lightClass(row.checkLight)" />
              <text class="dt-value-text" :class="{ 'is-muted': !row.checkLight }">{{ row.checkLight || '—' }}</text>
            </view>
          </view>
          <view class="dt-item dt-item--col">
            <text class="dt-label">进度详情</text>
            <text class="dt-value dt-value--block">{{ row.progressDetail || '本期尚未填报进展' }}</text>
          </view>
        </view>
      </view>

      <view v-else class="detail-body detail-empty">
        任务不存在或已删除
      </view>

      <!-- 历史进展 -->
      <view v-if="historyOpen" class="his-mask">
        <view class="his-page">
          <view class="detail-bar">
            <text class="detail-bar-title">历史进展</text>
            <text class="his-tag">{{ row?.taskNo }}</text>
            <text class="his-tag his-tag--grey">{{ row?.reportWay }}</text>
            <view class="detail-close" @click="historyOpen = false">
              <js-icon icon="i-carbon-close" :size="20" color="#4a5a70" />
            </view>
          </view>
          <view class="his-body">
            <template v-if="history.rows.length">
              <view v-for="item in history.rows" :key="item.id" class="his-card">
                <view class="his-head">
                  <text class="his-period">{{ periodText(item) }}</text>
                  <text class="his-flag" :class="isCurrentPeriod(item) ? 'is-current' : ''">
                    {{ isCurrentPeriod(item) ? '本期' : '历史' }}
                  </text>
                  <text v-if="item.version > 1" class="his-version">第 {{ item.version }} 版</text>
                  <text class="his-time">{{ item.reportTime }}</text>
                </view>
                <view class="his-grid">
                  <view class="his-cell">
                    <text class="his-label">填报人</text>
                    <text class="his-value">{{ item.reporter }}</text>
                  </view>
                  <view class="his-cell">
                    <text class="his-label">进度是否完成</text>
                    <text class="his-value">{{ item.isDone ? '是' : '否' }}</text>
                  </view>
                  <view class="his-cell">
                    <text class="his-label">任务是否完结</text>
                    <text class="his-value">{{ item.isFinish ? '是' : '否' }}</text>
                  </view>
                  <view class="his-cell">
                    <text class="his-label">核查状态</text>
                    <text class="his-value">{{ item.checkStatus }}</text>
                  </view>
                  <view class="his-cell">
                    <text class="his-label">完成评价</text>
                    <view class="his-value his-value--icon">
                      <view v-if="item.checkLight" class="check-dot check-dot--sm" :class="lightClass(item.checkLight)" />
                      <text class="his-value-text" :class="{ 'is-muted': !item.checkLight }">{{ item.checkLight || '—' }}</text>
                    </view>
                  </view>
                </view>
                <text class="his-detail">{{ item.detail }}</text>
              </view>
            </template>
            <view v-else class="detail-empty">
              该任务还没有填报记录
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.detail-mask {
  position: fixed;
  inset: 0;
  z-index: 60;
  background-color: #f1f3f7;
}

.detail-page {
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* ---------- 顶部条 ---------- */
.detail-bar {
  flex: none;
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 24rpx 28rpx;
  border-bottom: 1rpx solid #e6eaf0;
  background-color: #fff;
}

.detail-bar-title {
  flex: 1;
  min-width: 0;
  font-size: 32rpx;
  font-weight: 600;
  color: #1b2a3a;
}

.detail-close {
  flex: none;
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.detail-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding: 20rpx 20rpx calc(40rpx + env(safe-area-inset-bottom));
}

.detail-empty {
  padding: 120rpx 0;
  font-size: 26rpx;
  text-align: center;
  color: #9aa7b8;
}

/* ---------- 内容块 ---------- */
.blk {
  margin-bottom: 20rpx;
  padding: 24rpx;
  border-radius: 16rpx;
  background-color: #fff;
}

.dt-head {
  display: flex;
  align-items: flex-start;
  gap: 16rpx;
}

.dt-title {
  flex: 1;
  min-width: 0;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 1.5;
  color: #1b2a3a;
}

.dt-status {
  flex: none;
  margin-top: 4rpx;
  padding: 4rpx 14rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
}

.dt-status.is-done {
  background-color: #e9f8ee;
  color: #34a853;
}

.dt-status.is-doing {
  background-color: #eaf2ff;
  color: #2b7ef0;
}

.dt-status.is-overdue {
  background-color: #fdecec;
  color: #e04b4b;
}

.dt-status.is-wait {
  background-color: #f2f4f7;
  color: #6b7a90;
}

.blk-title {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 8rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #1b2a3a;
}

.blk-bar {
  width: 8rpx;
  height: 28rpx;
  flex: none;
  border-radius: 4rpx;
  background-color: #2b7ef0;
}

.dt-more {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-left: auto;
}

.dt-more-text {
  font-size: 24rpx;
  font-weight: 400;
  color: #2b6bc8;
}

.dt-more-num {
  min-width: 32rpx;
  height: 32rpx;
  padding: 0 8rpx;
  border-radius: 16rpx;
  background-color: #eaf2fd;
  font-size: 22rpx;
  font-weight: 400;
  line-height: 32rpx;
  text-align: center;
  color: #2b6bc8;
}

/* ---------- 字段行 ---------- */
.dt-item {
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
  padding: 18rpx 0;
  border-bottom: 1rpx solid #f0f3f7;
}

.dt-item:last-child {
  border-bottom: none;
}

.dt-label {
  flex: none;
  width: 168rpx;
  font-size: 26rpx;
  line-height: 1.6;
  color: #8a99ad;
}

.dt-value {
  flex: 1;
  min-width: 0;
  font-size: 26rpx;
  line-height: 1.6;
  text-align: right;
  color: #1b2a3a;
  word-break: break-word;
}

.dt-item--col {
  display: block;
}

.dt-item--col .dt-label {
  width: auto;
}

.dt-value--block {
  display: block;
  margin-top: 10rpx;
  text-align: left;
  color: #3a4a5f;
}

.dt-value.is-overdue {
  font-weight: 600;
  color: #e04b4b;
}

/* 完成评价：色点 + 文字（移动端无悬浮提示，文字代替 web 的 title） */
.dt-value--icon {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10rpx;
}

.dt-value-text {
  font-size: 26rpx;
  color: #3a4a5f;
}

.is-muted {
  color: #9aa7b8;
}

.dt-block {
  margin-top: 14rpx;
  padding: 20rpx;
  border-radius: 12rpx;
  background-color: #f7f9fc;
  font-size: 26rpx;
  line-height: 1.7;
  color: #3a4a5f;
  word-break: break-word;
}

/* 完成评价：只给颜色圆点，含义与 web 一致 */
.check-dot {
  display: inline-block;
  width: 26rpx;
  height: 26rpx;
  border-radius: 50%;
}

.check-dot--sm {
  width: 20rpx;
  height: 20rpx;
}

.check-dot.is-red {
  background-color: #e04b4b;
}

.check-dot.is-yellow {
  background-color: #eda63a;
}

.check-dot.is-green {
  background-color: #22b573;
}

.check-dot.is-grey {
  background-color: #c7d0dc;
}

/* ---------- 历史进展 ---------- */
.his-mask {
  position: fixed;
  inset: 0;
  z-index: 70;
  background-color: #f1f3f7;
}

.his-page {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.his-tag {
  flex: none;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
  background-color: #eaf2fd;
  font-size: 20rpx;
  font-weight: 400;
  color: #2b6bc8;
}

.his-tag--grey {
  background-color: #f2f4f7;
  color: #6b7a90;
}

.his-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding: 20rpx 20rpx calc(40rpx + env(safe-area-inset-bottom));
}

.his-card {
  padding: 24rpx;
  border-radius: 16rpx;
  background-color: #fff;
}

.his-card + .his-card {
  margin-top: 20rpx;
}

.his-head {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.his-period {
  flex: none;
  font-size: 26rpx;
  font-weight: 600;
  color: #1b2a3a;
}

.his-flag {
  flex: none;
  padding: 2rpx 10rpx;
  border-radius: 6rpx;
  background-color: #f2f4f7;
  font-size: 20rpx;
  color: #6b7a90;
}

.his-flag.is-current {
  background-color: #e9f8ee;
  color: #34a853;
}

.his-version {
  flex: none;
  padding: 2rpx 10rpx;
  border-radius: 6rpx;
  background-color: #fdf3e6;
  font-size: 20rpx;
  color: #b2762a;
}

.his-time {
  flex: 1;
  min-width: 0;
  font-size: 22rpx;
  text-align: right;
  color: #9aa7b8;
}

.his-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx 0;
  margin-top: 16rpx;
  padding-top: 16rpx;
  border-top: 1rpx dashed #e6eaf0;
}

.his-cell {
  width: 33.33%;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  padding-right: 12rpx;
  box-sizing: border-box;
}

.his-label {
  font-size: 22rpx;
  color: #8a99ad;
}

.his-value {
  font-size: 24rpx;
  color: #1b2a3a;
}

.his-value--icon {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.his-value-text {
  font-size: 24rpx;
  color: #3a4a5f;
}

.his-detail {
  display: block;
  margin-top: 16rpx;
  font-size: 26rpx;
  line-height: 1.7;
  color: #3a4a5f;
  word-break: break-word;
}
</style>
