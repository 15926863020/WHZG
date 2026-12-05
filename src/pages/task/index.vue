<!--
 * 任务清单子页面：底部三标签（任务清单 / 总览 / 督办榜）
 * 功能口径参考 jeesite-web 任务清单模块，移动端以三屏承载
-->
<script setup lang="ts">
import { ref, watch } from 'vue'
import TaskListPanel from './components/task-list-panel.vue'
import TaskOverviewPanel from './components/task-overview-panel.vue'
import TaskSupervisePanel from './components/task-supervise-panel.vue'

defineOptions({
  name: 'TaskIndex',
})

definePage({
  style: {
    navigationBarTitleText: '任务清单',
    navigationBarBackgroundColor: '#2b7ef0',
    navigationBarTextStyle: 'white',
  },
})

type TabKey = 'list' | 'overview' | 'supervise'

interface TabItem {
  key: TabKey
  label: string
  icon: string
  /** 页面标题：随标签切换，与截图一致 */
  title: string
}

const TABS: TabItem[] = [
  { key: 'list', label: '任务清单', icon: 'i-carbon-list', title: '任务清单' },
  { key: 'overview', label: '总览', icon: 'i-carbon-up-to-top', title: '重点工作进度管理' },
  { key: 'supervise', label: '督办榜', icon: 'i-carbon-time', title: '重点任务督办榜' },
]

const active = ref<TabKey>('list')

watch(active, (key) => {
  const target = TABS.find(item => item.key === key)
  uni.setNavigationBarTitle({ title: target ? target.title : '任务清单' })
})
</script>

<template>
  <view class="task-page">
    <view class="task-body">
      <TaskListPanel v-show="active === 'list'" />
      <TaskOverviewPanel v-show="active === 'overview'" />
      <TaskSupervisePanel v-show="active === 'supervise'" />
    </view>

    <!-- 底部标签 -->
    <view class="tab-bar">
      <view
        v-for="item in TABS"
        :key="item.key"
        class="tab-item"
        :class="{ 'is-active': active === item.key }"
        @click="active = item.key"
      >
        <js-icon :icon="item.icon" :size="24" />
        <text class="tab-label">{{ item.label }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.task-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f1f3f7;
}

.task-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

/* ---------- 底部标签 ---------- */
.tab-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  padding-bottom: env(safe-area-inset-bottom);
  border-top: 1rpx solid #e6eaf0;
  background-color: #fff;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  height: 100rpx;
  color: #8a99ad;
}

.tab-item.is-active {
  color: #2b7ef0;
}

.tab-label {
  font-size: 24rpx;
}
</style>
