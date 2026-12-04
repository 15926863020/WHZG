<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Button, Empty, message } from 'antdv-next';
import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
import { fetchNewsDetail } from '@jeesite/core/portal/api/news';
import type { NewsItem } from '@jeesite/core/portal/types/domain';

const route = useRoute();
const router = useRouter();

const item = ref<NewsItem | null>(null);
const loading = ref(true);

async function load() {
  loading.value = true;
  try {
    item.value = await fetchNewsDetail(String(route.params.id));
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
      <nav class="page-crumb-nav" aria-label="当前位置">
        <button type="button" class="page-crumb-link" @click="router.push('/workbench')">
          <PortalIcon name="home" :size="14" /> 工作台
        </button>
        <PortalIcon name="chevron-right" :size="12" class="page-crumb-arrow" />
        <button type="button" class="page-crumb-link" @click="router.push('/workbench/news')">
          工作动态
        </button>
        <PortalIcon name="chevron-right" :size="12" class="page-crumb-arrow" />
        <span class="page-crumb-current">工作动态详情</span>
      </nav>
    </div>

    <div v-if="item" class="article-grid">
      <article class="card">
        <div class="card-body">
          <h1 class="article-title">{{ item.title }}</h1>
          <div class="article-meta">
            <span>{{ item.source }}</span>
            <span class="meta-sep">·</span>
            <span>{{ item.publishedAt }}</span>
          </div>

          <div class="article-body">
            <template v-for="(block, index) in item.content" :key="index">
              <p v-if="typeof block === 'string'">{{ block }}</p>
              <figure v-else class="article-figure">
                <img :src="block.image" :alt="block.alt ?? ''" loading="lazy" />
              </figure>
            </template>
          </div>
        </div>
      </article>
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
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}
/* 卡片占整宽 3/4 居中、两侧留白，内容撑满卡片 */
.article-grid .card {
  width: 75%;
  margin-inline: auto;
}
@media (max-width: 1100px) {
  .article-grid .card {
    width: 100%;
  }
}
.article-title {
  margin-top: 10px;
  font-size: 21px;
  font-weight: 600;
  letter-spacing: 0.2px;
  line-height: 1.5;
  color: var(--ink-1);
  text-align: center;
}
.article-meta {
  display: flex;
  align-items: center;
  justify-content: center;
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
.article-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 18px;
}
.article-body p {
  font-size: 15px;
  line-height: 2;
  color: var(--ink-2);
  text-indent: 2em;
}
.article-figure {
  margin: 0;
  text-align: center;
}
.article-figure img {
  display: block;
  width: 50%;
  height: auto;
  margin-inline: auto;
  border: 1px solid var(--line-soft);
  border-radius: var(--r-sm);
}
</style>
