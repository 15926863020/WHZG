<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Button, Empty, Tag, message } from 'antdv-next';
import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
import { fetchNews, fetchNewsDetail } from '@jeesite/core/portal/api/news';
import type { NewsItem } from '@jeesite/core/portal/types/domain';

const route = useRoute();
const router = useRouter();

const item = ref<NewsItem | null>(null);
const related = ref<NewsItem[]>([]);
const loading = ref(true);

const tone = computed(() => {
  const map: Record<string, 'blue' | 'green' | 'house' | 'violet'> = {
    工作动态: 'blue',
    通知公告: 'house',
    政策文件: 'violet',
    行业观察: 'green',
  };
  return map[item.value?.category ?? '工作动态'] ?? 'blue';
});

async function load() {
  loading.value = true;
  try {
    const detail = await fetchNewsDetail(String(route.params.id));
    item.value = detail;
    const result = await fetchNews({ category: detail.category, pageNum: 1, pageSize: 4 });
    related.value = result.list.filter((news) => news.id !== detail.id).slice(0, 3);
  } catch (err) {
    message.error(err instanceof Error ? err.message : '资讯不存在');
    item.value = null;
  } finally {
    loading.value = false;
  }
}

onMounted(load);
</script>

<template>
  <div class="page portal-scope">
    <div class="page-head">
      <button type="button" class="page-crumb-back" @click="router.back()">
        <PortalIcon name="arrowLeft" :size="15" /> 工作动态
      </button>
      <template v-if="item">
        <span class="page-crumb-sep">/</span>
        <span class="page-crumb-current">{{ item.category }}</span>
        <div class="page-actions">
          <span class="page-crumb-note">{{ item.publishedAt.slice(0, 10) }}</span>
        </div>
      </template>
    </div>

    <div v-if="item" class="article-grid">
      <article class="card">
        <div class="card-body">
          <Tag class="tag" :class="`tag-${tone}`">{{ item.category }}</Tag>
          <h1 class="article-title">{{ item.title }}</h1>
          <div class="article-meta">
            <span>{{ item.source }}</span>
            <span class="meta-sep">·</span>
            <span>{{ item.publishedAt }}</span>
            <span class="meta-sep">·</span>
            <span><PortalIcon name="eye" :size="13" /> {{ item.views }}</span>
          </div>

          <p class="article-lead">{{ item.summary }}</p>

          <div class="article-body">
            <p v-for="(paragraph, index) in item.content" :key="index">{{ paragraph }}</p>
          </div>

          <div class="article-tags">
            <Tag v-for="tag in item.tags" :key="tag" class="tag tag-blue"># {{ tag }}</Tag>
          </div>
        </div>
      </article>

      <aside class="side">
        <section class="card">
          <div class="card-head"><h2 class="card-title">相关资讯</h2></div>
          <div class="card-body card-body--flush">
            <ul class="related-list">
              <li
                v-for="news in related"
                :key="news.id"
                @click="router.push(`/workbench/news/${news.id}`)"
              >
                <p class="related-title clamp-2">{{ news.title }}</p>
                <p class="related-meta">{{ news.publishedAt.slice(0, 10) }} · {{ news.source }}</p>
              </li>
              <li v-if="!related.length" class="related-empty">暂无相关资讯</li>
            </ul>
          </div>
        </section>

        <section class="card">
          <div class="card-body side-links">
            <button type="button" class="side-link" @click="router.push('/search')">
              <PortalIcon name="search" :size="16" /> 统一搜索
              <PortalIcon name="chevron-right" :size="14" />
            </button>
            <button type="button" class="side-link" @click="router.push('/ai/assistant')">
              <PortalIcon name="ai" :size="16" /> 问 AI 助手
              <PortalIcon name="chevron-right" :size="14" />
            </button>
          </div>
        </section>
      </aside>
    </div>

    <div v-else-if="!loading" class="card">
      <Empty :styles="{ image: { height: '40px' } }" description="资讯不存在或已下线">
        <Button type="default" @click="router.push('/workbench/news')">返回列表</Button>
      </Empty>
    </div>
  </div>
</template>

<style scoped>
.article-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 14px;
  align-items: start;
}
/* 分类标签：复用门户胶囊样式（antd Tag 只负责结构与语义） */
.tag {
  height: 22px;
  padding: 0 8px;
  margin: 0;
  border-radius: 6px;
  line-height: 1;
  font-size: var(--fs-xs);
  font-weight: 500;
}
.article-title {
  margin-top: 10px;
  font-size: 21px;
  font-weight: 600;
  letter-spacing: 0.2px;
  line-height: 1.5;
  color: var(--ink-1);
}
.article-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--line-soft);
  font-size: 13px;
  color: var(--ink-3);
}
.article-meta span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.meta-sep {
  color: var(--ink-4);
}
.article-lead {
  margin-top: 16px;
  padding: 12px 14px;
  border-radius: var(--r-sm);
  border-left: 3px solid var(--brand);
  background: var(--brand-50);
  font-size: 14px;
  line-height: 1.8;
  color: var(--ink-2);
}
.article-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 18px;
  max-width: 760px;
}
.article-body p {
  font-size: 14px;
  line-height: 2;
  color: var(--ink-2);
  text-indent: 2em;
}
.article-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 22px;
  padding-top: 14px;
  border-top: 1px dashed var(--line-soft);
}
.side {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.related-list li {
  padding: 12px 16px;
  border-bottom: 1px dashed var(--line-soft);
  cursor: pointer;
  transition: background 0.16s ease;
}
.related-list li:last-child {
  border-bottom: 0;
}
.related-list li:hover {
  background: var(--brand-50);
}
.related-title {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.6;
  color: var(--ink-1);
}
.related-meta {
  margin-top: 4px;
  font-size: 12px;
  color: var(--ink-3);
}
.related-empty {
  padding: 20px 16px;
  text-align: center;
  font-size: 13px;
  color: var(--ink-3);
  cursor: default;
}
.side-links {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.side-link {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 10px;
  border-radius: var(--r-sm);
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-2);
  text-align: left;
}
.side-link:hover {
  color: var(--brand-600);
  background: var(--brand-50);
}
.side-link svg:last-child {
  margin-left: auto;
}
@media (max-width: 1100px) {
  .article-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
