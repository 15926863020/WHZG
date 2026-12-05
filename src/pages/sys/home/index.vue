<!--
 * Copyright (c) 2013-Now https://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author ThinkGem
-->
<script setup lang="ts">
import type { HomeApp } from './home.mock'
import { computed, ref } from 'vue'
import { useUserStore } from '@/store/user'
import { ALL_APPS, APP_CATEGORIES, MOCK_PHONE, SHORTCUT_APPS } from './home.mock'

defineOptions({
  name: 'Home',
})

definePage({
  type: 'home',
  style: {
    // 首页自定义头部：个人信息卡片直接顶到状态栏下方，不显示原生导航栏
    navigationStyle: 'custom',
    navigationBarTitleText: '%sys.home%',
  },
})

const userStore = useUserStore()

/** 个人信息：未登录时给出占位文案，点击可去登录 */
const isLogin = computed(() => !!userStore.userInfo.userName)
const userName = computed(() => userStore.userInfo.userName || '未登录')
/** 手机号：登录信息下行发真实手机号（11 位）时脱敏展示，否则用 Mock 数据 */
const phone = computed(() => {
  const code = userStore.loginInfo.user.loginCode || ''
  return /^\d{11}$/.test(code) ? `${code.slice(0, 3)}****${code.slice(7)}` : MOCK_PHONE
})
const dept = computed(() => userStore.loginInfo.officeName || userStore.loginInfo.company || '未归属部门')

/** 磁贴底色：与 jeesite-web 工作台、应用入口同一套调色板，按 id 稳定取色，同名应用同色 */
const TONES: Array<[string, string]> = [
  ['#4a8fe0', '#2a63c4'],
  ['#52b0ec', '#2f86d0'],
  ['#63b273', '#3d9152'],
  ['#eaa63f', '#cf8420'],
  ['#e2735f', '#c44a38'],
  ['#4fb6ad', '#2b9089'],
  ['#8f78d4', '#6a51b8'],
  ['#c58a4e', '#a2672f'],
]

function toneOf(id: string) {
  let sum = 0
  for (let i = 0; i < id.length; i += 1)
    sum += id.charCodeAt(i)
  const [from, to] = TONES[sum % TONES.length]
  return `linear-gradient(180deg, ${from}, ${to})`
}

/** 应用入口：按业务分组，每组默认 8 个，超出可收起/展开 */
const PAGE_SIZE = 8
const expanded = ref<Record<string, boolean>>({})

const groups = computed(() =>
  APP_CATEGORIES.map(name => ({ name, items: ALL_APPS.filter(item => item.category === name) })),
)

function visibleItems(name: string, items: HomeApp[]) {
  return expanded.value[name] ? items : items.slice(0, PAGE_SIZE)
}

function toggleGroup(name: string) {
  expanded.value[name] = !expanded.value[name]
}

/** 打开应用：站内应用（任务清单）跳子页面，外部系统暂未接入统一提示 */
function openApp(app: HomeApp) {
  if (app.id === 'portal-task') {
    uni.navigateTo({ url: '/pages/task/index' })
    return
  }
  uni.showToast({ title: `正在打开「${app.name}」`, icon: 'none' })
}

/** 未登录时点击个人信息去登录 */
function goLogin() {
  if (isLogin.value)
    return
  uni.navigateTo({ url: '/pages/sys/login/index' })
}
</script>

<template>
  <view class="home">
    <!-- 个人信息 -->
    <view class="profile">
      <view class="profile-status" />
      <view class="profile-body" @click="goLogin">
        <view class="avatar">
          <js-icon icon="i-carbon-user" :size="30" color="rgba(255, 255, 255, 0.95)" />
        </view>
        <view class="profile-info">
          <view class="profile-name-row">
            <text class="profile-name">{{ userName }}</text>
            <view v-if="!isLogin" class="login-link">
              <text>去登录</text>
              <js-icon icon="i-carbon-arrow-right" :size="12" />
            </view>
          </view>
          <view class="profile-meta">
            <text class="profile-meta-text">{{ phone }} · {{ dept }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 快捷入口：同 jeesite-web 工作台快捷入口，仅放站内应用 -->
    <view class="panel">
      <view class="panel-head">
        <view class="panel-bar" />
        <text class="panel-title">快捷入口</text>
      </view>
      <view class="tile-grid">
        <view v-for="app in SHORTCUT_APPS" :key="app.id" class="tile" @click="openApp(app)">
          <view class="tile-icon" :style="{ background: toneOf(app.id) }">
            <js-icon :icon="app.icon" :size="22" color="#fff" />
          </view>
          <text class="tile-name">{{ app.name }}</text>
        </view>
      </view>
    </view>

    <!-- 应用入口：同 jeesite-web 应用入口页，四大业务分组，每组默认 2 行 × 4 列 -->
    <view class="panel">
      <view class="panel-head">
        <view class="panel-bar" />
        <text class="panel-title">应用入口</text>
      </view>
      <view v-for="group in groups" :key="group.name" class="group">
        <view class="group-head">
          <text class="group-name">{{ group.name }}</text>
          <text class="group-count">{{ group.items.length }}</text>
          <view
            v-if="group.items.length > PAGE_SIZE"
            class="group-toggle"
            @click="toggleGroup(group.name)"
          >
            <text>{{ expanded[group.name] ? '收起' : '展开全部' }}</text>
            <js-icon :icon="expanded[group.name] ? 'i-carbon-chevron-up' : 'i-carbon-chevron-down'" :size="12" />
          </view>
        </view>
        <view class="tile-grid">
          <view
            v-for="app in visibleItems(group.name, group.items)"
            :key="app.id"
            class="tile"
            @click="openApp(app)"
          >
            <view class="tile-icon" :style="{ background: toneOf(app.id) }">
              <js-icon :icon="app.icon" :size="22" color="#fff" />
            </view>
            <text class="tile-name">{{ app.name }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.home {
  min-height: 100vh;
  background-color: #eff4fb;
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
}

/* ---------- 个人信息 ---------- */
.profile {
  padding: 0 32rpx 44rpx;
  border-radius: 0 0 32rpx 32rpx;
  background: linear-gradient(135deg, #1a75ff, #4892ff);
  box-shadow: 0 12rpx 28rpx -20rpx rgba(26, 117, 255, 0.9);
}

.profile-status {
  height: var(--status-bar-height);
}

.profile-body {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding-top: 32rpx;
}

.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 112rpx;
  height: 112rpx;
  flex: none;
  border-radius: 50%;
  border: 4rpx solid rgba(255, 255, 255, 0.55);
  background-color: rgba(255, 255, 255, 0.22);
}

.profile-info {
  flex: 1;
  min-width: 0;
}

.profile-name-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.profile-name {
  font-size: 38rpx;
  font-weight: 600;
  color: #fff;
  letter-spacing: 0.5rpx;
}

.login-link {
  display: flex;
  align-items: center;
  gap: 2rpx;
  padding: 2rpx 12rpx;
  border-radius: 20rpx;
  background-color: rgba(255, 255, 255, 0.22);
  font-size: 22rpx;
  color: #fff;
}

.profile-meta {
  margin-top: 12rpx;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.9);
}

/* 手机号与部门同一行展示，超长省略 */
.profile-meta-text {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ---------- 面板 ---------- */
.panel {
  margin: 24rpx 24rpx 0;
  padding: 4rpx 8rpx 12rpx;
  border-radius: 24rpx;
  background-color: #fff;
  box-shadow: 0 10rpx 30rpx -24rpx rgba(22, 62, 128, 0.8);
}

.panel-head {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 24rpx 12rpx 4rpx;
}

.panel-bar {
  width: 8rpx;
  height: 28rpx;
  flex: none;
  border-radius: 4rpx;
  background: linear-gradient(180deg, #63a0f2, #2a68cc);
}

.panel-title {
  font-size: 32rpx;
  font-weight: 700;
  letter-spacing: 0.5rpx;
  color: #1b2a3a;
}

/* ---------- 磁贴网格 ---------- */
.tile-grid {
  display: flex;
  flex-wrap: wrap;
}

.tile {
  width: 25%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 18rpx 8rpx 16rpx;
  box-sizing: border-box;
}

.tile:active {
  opacity: 0.75;
}

.tile-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 88rpx;
  height: 88rpx;
  flex: none;
  border-radius: 24rpx;
  box-shadow: 0 8rpx 16rpx -10rpx rgba(18, 55, 116, 0.7);
}

.tile-name {
  width: 100%;
  margin-top: 12rpx;
  font-size: 24rpx;
  line-height: 1.3;
  text-align: center;
  color: #3a4a5f;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

/* ---------- 业务分组 ---------- */
.group {
  margin-top: 12rpx;
}

.group + .group {
  margin-top: 8rpx;
  border-top: 1rpx dashed #e8f0fa;
}

.group-head {
  display: flex;
  align-items: center;
  gap: 10rpx;
  padding: 18rpx 12rpx 2rpx;
}

.group-name {
  font-size: 26rpx;
  font-weight: 600;
  color: #2c3e55;
}

.group-count {
  padding: 2rpx 10rpx;
  border-radius: 10rpx;
  background-color: #e9f2ff;
  font-size: 20rpx;
  color: #5f88c2;
}

.group-toggle {
  display: flex;
  align-items: center;
  gap: 4rpx;
  margin-left: auto;
  font-size: 22rpx;
  color: #1a75ff;
}
</style>
