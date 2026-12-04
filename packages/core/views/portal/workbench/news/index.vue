<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Button, Empty, Input, Pagination } from 'antdv-next';
import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
import { fetchNews } from '@jeesite/core/portal/api/news';
import type { NewsItem } from '@jeesite/core/portal/types/domain';

const router = useRouter();

const keyword = ref('');
const page = ref(1);
const size = ref(6);
const total = ref(0);
const rows = ref<NewsItem[]>([]);
const loading = ref(false);

async function load() {
  loading.value = true;
  try {
    const result = await fetchNews({
      keyword: keyword.value,
      pageNum: page.value,
      pageSize: size.value,
    });
    rows.value = result.list;
    total.value = result.total;
  } finally {
    loading.value = false;
  }
}

function search() {
  page.value = 1;
  load();
}

/* 分页：不用 v-model，避免 change 与 update:current 双触发导致重复请求 */
async function changePage(next: number) {
  if (next === page.value) return;
  page.value = next;
  await load();
}

async function changeSize(_current: number, nextSize: number) {
  size.value = nextSize;
  page.value = 1;
  await load();
}

function showTotal(value: number) {
  return `共 ${value} 条`;
}

onMounted(load);
</script>

<template>
  <div class="page portal-scope">
    <div class="page-head">
      <nav class="page-crumb-nav" aria-label="当前位置">
        <button type="button" class="page-crumb-link" @click="router.push('/workbench')">
          <PortalIcon name="home" :size="14" /> 工作台
        </button>
        <PortalIcon name="chevron-right" :size="12" class="page-crumb-arrow" />
        <span class="page-crumb-current">工作动态</span>
      </nav>
    </div>

    <div class="card">
      <div class="card-head">
        <div class="chip-row">
          <button type="button" class="chip is-active">全部</button>
        </div>
        <div class="head-search">
          <Input
            v-model:value="keyword"
            placeholder="搜索资讯标题 / 关键词"
            allow-clear
            @press-enter="search"
          >
            <template #prefix>
              <PortalIcon name="search" :size="15" />
            </template>
            <template #suffix>
              <Button type="primary" size="small" :auto-insert-space="false" @click="search">搜索</Button>
            </template>
          </Input>
        </div>
      </div>

      <div class="card-body">
        <ul v-if="rows.length" class="news-list">
          <li
            v-for="item in rows"
            :key="item.id"
            class="news-row"
            @click="router.push(`/workbench/news/${item.id}`)"
          >
            <h2 class="news-row-title">{{ item.title }}</h2>
            <span class="news-row-source">{{ item.source }}</span>
            <span class="news-row-date num">{{ item.publishedAt }}</span>
          </li>
        </ul>

        <Empty v-else-if="!loading" :styles="{ image: { height: '40px' } }">
          <template #description>
            <p class="news-empty-text">没有找到相关资讯</p>
            <p class="news-empty-hint">试试更换关键词</p>
          </template>
        </Empty>

        <p v-else class="loading-text">资讯加载中…</p>
      </div>

      <div class="news-pager">
        <Pagination
          :current="page"
          :page-size="size"
          :total="total"
          :page-size-options="[6, 12, 24]"
          show-size-changer
          :show-total="showTotal"
          @change="changePage"
          @show-size-change="changeSize"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.head-search {
  width: 300px;
  margin-left: auto;
}
.head-search :deep(.ant-input-affix-wrapper) {
  height: 36px;
  padding-right: 4px;
  border-radius: var(--r-sm);
}
.head-search :deep(.ant-input-suffix) {
  margin-left: 8px;
}
/* 列表形态：一条一行，左侧标题，右侧来源与时间 */
.news-list {
  display: flex;
  flex-direction: column;
}
.news-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 6px;
  border-bottom: 1px solid var(--line-soft);
  cursor: pointer;
  transition: background 0.14s ease;
}
.news-row:last-child {
  border-bottom: 0;
}
.news-row:hover {
  background: linear-gradient(90deg, rgba(235, 243, 255, 0.72), rgba(235, 243, 255, 0));
}
.news-row-title {
  flex: 1;
  min-width: 0;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.5;
  color: var(--ink-1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.16s ease;
}
.news-row:hover .news-row-title {
  color: var(--brand-600);
}
.news-row-source {
  flex: none;
  width: 168px;
  font-size: 12px;
  color: var(--ink-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.news-row-date {
  flex: none;
  font-size: 12px;
  color: var(--ink-4);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.2px;
}
.loading-text {
  padding: 32px;
  text-align: center;
  color: var(--ink-3);
}
/* 空态文案：与源页面「没有找到相关资讯 / 试试更换关键词」两行对齐 */
.news-empty-text {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--ink-2);
}
.news-empty-hint {
  margin-top: 4px;
  font-size: 11.5px;
  color: var(--ink-4);
}
/* 分页：共 N 条居左，页码与每页条数居右 */
.news-pager {
  display: flex;
  padding: 14px 20px;
  border-top: 1px solid var(--line-soft);
}
.news-pager :deep(.ant-pagination) {
  width: 100%;
}
.news-pager :deep(.ant-pagination-total-text) {
  margin-right: auto;
  font-size: var(--fs-sm);
  color: var(--ink-3);
}
@media (max-width: 1100px) {
  .head-search {
    width: 220px;
  }
  .news-row-source {
    width: 120px;
  }
}
</style>
