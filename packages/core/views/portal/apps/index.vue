<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Button, Input, message } from 'antdv-next';
import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
import { fetchApps } from '@jeesite/core/portal/api/apps';
import { APP_CATEGORIES, type AppItem } from '@jeesite/core/portal/types/domain';

const route = useRoute();
const router = useRouter();

const apps = ref<AppItem[]>([]);
const targetId = ref('');
const keyword = ref('');

/* ---- 我的常用：原 web 原型放在全局 user store，迁移后仅本页使用，就地落 localStorage ---- */
const FAV_KEY = 'whzg.favorites';
/** 演示环境预置常用应用：城市体检平台 + 房管政务服务平台 */
const DEFAULT_FAVORITES = ['AP-URB-01', 'AP-OFC-01'];

function readFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [...DEFAULT_FAVORITES];
  } catch {
    return [...DEFAULT_FAVORITES];
  }
}

const favorites = ref<string[]>(readFavorites());

function isFavorite(id: string) {
  return favorites.value.includes(id);
}

/** 返回 true 表示本次是「加入」 */
function toggleFavorite(id: string) {
  const index = favorites.value.indexOf(id);
  if (index > -1) favorites.value.splice(index, 1);
  else favorites.value.push(id);
  localStorage.setItem(FAV_KEY, JSON.stringify(favorites.value));
  return index === -1;
}

/* ---- 顶部全局搜索：跳统一搜索页，由其贯通数据 / 资讯 / 应用 / AI 四类资源 ---- */
function goSearch() {
  const text = keyword.value.trim();
  router.push({ path: '/search', query: text ? { keyword: text } : undefined });
}

/* ---- 四大业务分组，顺序与 APP_CATEGORIES 一致 ---- */
const groups = computed(() =>
  APP_CATEGORIES.map((name) => ({ name, items: apps.value.filter((item) => item.category === name) })),
);

/* ---- 我的常用：按收藏顺序回查应用，过滤掉已不存在的 id ---- */
const favoriteApps = computed(() =>
  favorites.value.map((id) => apps.value.find((item) => item.id === id)).filter((item): item is AppItem => Boolean(item)),
);

/** 卡片短名：去掉括号注释，超过 20 字截断 */
function shortName(item: AppItem) {
  const name = item.name.replace(/（[^）]*）/g, '').replace(/\([^)]*\)/g, '');
  return name.length > 20 ? `${name.slice(0, 20)}…` : name;
}

/** 应用图标底色：与工作台「快捷入口」同一套调色板与取色规则，按 id 稳定取色，同一应用两页同色 */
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

function toneOf(id: string) {
  let sum = 0;
  for (let i = 0; i < id.length; i += 1) sum += id.charCodeAt(i);
  const [from, to] = TONES[sum % TONES.length];
  return { background: `linear-gradient(180deg, ${from}, ${to})` };
}

function onToggleFavorite(item: AppItem) {
  const added = toggleFavorite(item.id);
  message.success(added ? '已加入我的常用' : '已移出我的常用');
}

function openApp(item: AppItem) {
  message.success(`正在通过统一身份认证跳转 · ${item.name}`);
}

/* ---- 折叠：每组默认只显示 2 行 × 4 列 = 8 个，超出部分展开/收起 ---- */
const PAGE_SIZE = 8;
const expanded = ref<Record<string, boolean>>({});

function visibleItems(key: string, items: AppItem[]) {
  return expanded.value[key] ? items : items.slice(0, PAGE_SIZE);
}

function toggleGroup(key: string) {
  expanded.value[key] = !expanded.value[key];
}

function expandFor(id: string) {
  for (const g of groups.value) {
    if (g.items.findIndex((it) => it.id === id) >= PAGE_SIZE) expanded.value[g.name] = true;
  }
  if (favoriteApps.value.findIndex((it) => it.id === id) >= PAGE_SIZE) expanded.value.fav = true;
}

/* ---- 统一搜索携带 ?app=id 进入时：滚动定位并高亮目标卡片 ---- */
let scrollTimer: ReturnType<typeof setTimeout> | undefined;
let clearTimer: ReturnType<typeof setTimeout> | undefined;

function locate(id: unknown) {
  if (!id) return;
  const hit = apps.value.find((item) => item.id === String(id));
  if (!hit) return;
  targetId.value = hit.id;
  expandFor(hit.id);
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => {
    document.querySelector(`[data-app="${hit.id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    message.success(`已定位到 · ${hit.name}`);
  }, 60);
  clearTimeout(clearTimer);
  clearTimer = setTimeout(() => {
    targetId.value = '';
  }, 3200);
}

watch(() => route.query.app, locate);

onMounted(async () => {
  apps.value = await fetchApps();
  locate(route.query.app);
});

onBeforeUnmount(() => {
  clearTimeout(scrollTimer);
  clearTimeout(clearTimer);
});
</script>

<template>
  <div class="page apps-page portal-scope">
    <div class="svc-toolbar">
      <div class="svc-search">
        <Input v-model:value="keyword" placeholder="全局搜索：数据资源 / 工作动态 / 应用服务" allow-clear @press-enter="goSearch">
          <template #prefix>
            <PortalIcon name="search" :size="16" />
          </template>
          <template #suffix>
            <Button type="primary" size="small" :auto-insert-space="false" @click="goSearch">搜索</Button>
          </template>
        </Input>
      </div>
    </div>

    <div class="svc-root">
      <section v-for="group in groups" :key="group.name" class="svc-sec">
        <div class="svc-sh">
          <i></i>
          <span>{{ group.name }}</span>
          <em>{{ group.items.length }}</em>
          <button
            v-if="group.items.length > PAGE_SIZE"
            type="button"
            class="svc-toggle"
            :class="{ on: expanded[group.name] }"
            @click="toggleGroup(group.name)"
          >
            {{ expanded[group.name] ? '收起' : `展开全部 ${group.items.length} 个` }}
            <PortalIcon :name="expanded[group.name] ? 'chevron-up' : 'chevron-down'" :size="14" />
          </button>
        </div>
        <div v-if="group.items.length" class="svc-grid">
          <div
            v-for="item in visibleItems(group.name, group.items)"
            :key="item.id"
            class="svc-card"
            :class="{ 'is-target': item.id === targetId }"
            :data-app="item.id"
            :title="`${item.name} · ${item.owner}`"
            role="button"
            tabindex="0"
            @click="openApp(item)"
            @keyup.enter="openApp(item)"
          >
            <button
              type="button"
              class="svc-star"
              :class="{ on: isFavorite(item.id) }"
              :title="isFavorite(item.id) ? '取消常用' : '加入我的常用'"
              @click.stop="onToggleFavorite(item)"
            >
              {{ isFavorite(item.id) ? '★' : '☆' }}
            </button>
            <span class="svc-i" :style="toneOf(item.id)">
              <PortalIcon :name="item.icon" :size="22" />
            </span>
            <div class="svc-tx">
              <div class="svc-t">{{ shortName(item) }}</div>
              <div class="svc-s">{{ item.description || item.owner }}</div>
            </div>
          </div>
        </div>
        <div v-else class="svc-empty"></div>
      </section>

      <section class="svc-sec">
        <div class="svc-sh">
          <i></i>
          <span>我的常用</span>
          <em>{{ favoriteApps.length }}</em>
          <button
            v-if="favoriteApps.length > PAGE_SIZE"
            type="button"
            class="svc-toggle"
            :class="{ on: expanded.fav }"
            @click="toggleGroup('fav')"
          >
            {{ expanded.fav ? '收起' : `展开全部 ${favoriteApps.length} 个` }}
            <PortalIcon :name="expanded.fav ? 'chevron-up' : 'chevron-down'" :size="14" />
          </button>
        </div>
        <div v-if="favoriteApps.length" class="svc-grid">
          <div
            v-for="item in visibleItems('fav', favoriteApps)"
            :key="item.id"
            class="svc-card"
            :class="{ 'is-target': item.id === targetId }"
            :data-app="item.id"
            :title="`${item.name} · ${item.owner}`"
            role="button"
            tabindex="0"
            @click="openApp(item)"
            @keyup.enter="openApp(item)"
          >
            <button type="button" class="svc-star on" title="取消常用" @click.stop="onToggleFavorite(item)">★</button>
            <span class="svc-i" :style="toneOf(item.id)">
              <PortalIcon :name="item.icon" :size="22" />
            </span>
            <div class="svc-tx">
              <div class="svc-t">{{ shortName(item) }}</div>
              <div class="svc-s">{{ item.description || item.owner }}</div>
            </div>
          </div>
        </div>
        <div v-else class="svc-empty">还没有常用应用 —— 把鼠标移到应用卡片上，点击右上角 ☆ 即可添加</div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.svc-toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 4px;
}
.svc-search {
  width: 320px;
}
.svc-search :deep(.ant-input-affix-wrapper) {
  height: 36px;
  border-radius: var(--r-sm);
}
.svc-search :deep(.ant-input) {
  font-size: 14px;
}
.svc-root {
  max-width: 1300px;
  margin: 0 auto;
}
.svc-sec {
  margin-bottom: 26px;
}
.svc-sh {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 20px 0 14px;
}
.svc-sec:first-child .svc-sh {
  margin-top: 4px;
}
.svc-sh i {
  width: 4px;
  height: 16px;
  border-radius: 2px;
  background: linear-gradient(180deg, #63a0f2, #2a68cc);
}
.svc-sh span {
  font-size: 15.5px;
  font-weight: 700;
  color: #1b2a3a;
  letter-spacing: 0.6px;
}
.svc-sh em {
  font-style: normal;
  font-size: 12px;
  line-height: 1;
  color: #5f88c2;
  background: #e9f2ff;
  border-radius: 10px;
  padding: 4px 9px;
}
.svc-toggle {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  border: 0;
  background: transparent;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12.5px;
  color: var(--brand-600);
  cursor: pointer;
  transition: background 0.15s ease;
}
.svc-toggle:hover {
  background: #eef5ff;
}
.svc-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}
.svc-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  min-height: 84px;
  background: linear-gradient(180deg, #fbfdff, #f7fbff);
  border: 1px solid #e9f1fd;
  border-radius: 12px;
  cursor: pointer;
  transition:
    border-color 0.16s ease,
    background 0.16s ease,
    box-shadow 0.16s ease;
}
.svc-card:hover {
  border-color: var(--brand-200);
  background: #fff;
  box-shadow: 0 6px 14px -10px rgba(28, 86, 201, 0.55);
}
.svc-card:focus-visible {
  outline: 2px solid var(--brand-500);
  outline-offset: 2px;
}
.svc-card.is-target {
  border-color: var(--brand-500);
  box-shadow: 0 0 0 3px rgba(42, 104, 204, 0.18);
}
.svc-tx {
  flex: 1;
  min-width: 0;
}
.svc-t {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--ink-2);
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.svc-card:hover .svc-t {
  color: var(--accent-ink);
}
.svc-s {
  margin-top: 4px;
  font-size: 12px;
  font-weight: 400;
  color: var(--ink-4);
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.svc-i {
  position: relative;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  color: #fff;
  box-shadow: 0 6px 12px -8px rgba(15, 41, 74, 0.6);
  transition: transform 0.16s ease;
}
.svc-card:hover .svc-i {
  transform: translateY(-1px);
}
.svc-star {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 22px;
  height: 22px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: transparent;
  font-size: 14px;
  line-height: 1;
  color: #b7c5d6;
  cursor: pointer;
  opacity: 0.45;
  transition:
    opacity 0.15s ease,
    color 0.15s ease,
    transform 0.15s ease,
    background 0.15s ease;
}
.svc-star:hover {
  opacity: 1;
  color: #2f6fe4;
  background: #eef5ff;
  transform: scale(1.15);
}
.svc-star.on {
  opacity: 1;
  color: #f0a13a;
}
.svc-empty {
  border: 1px dashed #cbdeee;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.62);
  color: #93a3b5;
  font-size: 14px;
  padding: 22px;
  text-align: center;
  letter-spacing: 0.3px;
}
@media (max-width: 920px) {
  .svc-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 660px) {
  .svc-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
}
</style>
