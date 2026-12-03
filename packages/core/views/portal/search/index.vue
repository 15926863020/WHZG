<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Button, Empty, Input, message } from 'antdv-next';
import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
import { fetchSearch, type SearchScope } from '@jeesite/core/portal/api/search';
import { fetchCatalogResources } from '@jeesite/core/portal/api/catalog';
import type { CatalogResource, SearchHit, SearchResult } from '@jeesite/core/portal/types/domain';

const route = useRoute();
const router = useRouter();

const scopes: { key: SearchScope; label: string; icon: string }[] = [
  { key: 'all', label: '全部', icon: 'search' },
  { key: 'data', label: '数据资源', icon: 'database' },
  { key: 'news', label: '住更资讯', icon: 'file' },
  { key: 'app', label: '应用服务', icon: 'apps' },
  { key: 'ai', label: 'AI 服务', icon: 'ai' },
];

const hotWords = ['公租房申请', '城市更新', '预售资金监管', '老旧小区改造', '数据共享', '住房租赁'];

const keyword = ref('');
const scope = ref<SearchScope>('all');
const result = ref<SearchResult | null>(null);
const searching = ref(false);
const searched = ref(false);
const hotDatasets = ref<CatalogResource[]>([]);

function uniqueByLink(groups: SearchResult['groups']) {
  const seen = new Set<string>();
  return groups.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      const key = `${item.title}-${item.link}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }),
  }));
}

async function doSearch() {
  const query = keyword.value.trim();
  if (!query) {
    result.value = null;
    searched.value = false;
    return;
  }
  searching.value = true;
  try {
    const data = await fetchSearch(query, scope.value);
    result.value = { ...data, groups: uniqueByLink(data.groups) };
    searched.value = true;
  } catch (err) {
    message.error(err instanceof Error ? err.message : '搜索失败，请稍后重试');
  } finally {
    searching.value = false;
  }
}

function submit() {
  const query = keyword.value.trim();
  if (!query) {
    message.error('请输入搜索关键词');
    return;
  }
  router.replace({ path: '/search', query: { keyword: query } });
  doSearch();
}

function useHotWord(word: string) {
  keyword.value = word;
  submit();
}

function openHit(hit: SearchHit) {
  if (!hit.link) {
    message.error('该结果暂不支持跳转');
    return;
  }
  router.push(hit.link);
}

/** 把命中词切分为可高亮的片段 */
function segments(text: string) {
  const query = result.value?.keyword ?? keyword.value.trim();
  if (!query) return [{ text, hit: false }];
  const lower = text.toLowerCase();
  const target = query.toLowerCase();
  const list: { text: string; hit: boolean }[] = [];
  let start = 0;
  let index = lower.indexOf(target);
  while (index !== -1) {
    if (index > start) list.push({ text: text.slice(start, index), hit: false });
    list.push({ text: text.slice(index, index + query.length), hit: true });
    start = index + query.length;
    index = lower.indexOf(target, start);
  }
  if (start < text.length) list.push({ text: text.slice(start), hit: false });
  return list;
}

watch(scope, () => {
  if (searched.value) doSearch();
});

watch(
  () => route.query.keyword,
  (value) => {
    if (typeof value === 'string' && value && value !== keyword.value) {
      keyword.value = value;
      doSearch();
    }
  },
);

onMounted(() => {
  const preset = route.query.keyword;
  if (typeof preset === 'string' && preset) {
    keyword.value = preset;
    doSearch();
  }
  fetchCatalogResources()
    .then((list) => {
      /* 热门推荐：按数据量取前 5 */
      hotDatasets.value = [...list].sort((a, b) => b.size - a.size).slice(0, 5);
    })
    .catch(() => {
      hotDatasets.value = [];
    });
});
</script>

<template>
  <div class="page portal-scope">
    <section class="search-hero">
      <div class="hero-main">
        <h1 class="hero-title">统一搜索</h1>
        <p class="hero-sub">一次检索，贯通数据资源、住更资讯、应用服务与 AI 能力</p>
        <div class="hero-search">
          <Input
            v-model:value="keyword"
            placeholder="输入关键词，如「公租房」「城市更新」「预售资金监管」"
            allow-clear
            @press-enter="submit"
          >
            <template #prefix>
              <PortalIcon name="search" :size="16" />
            </template>
            <template #suffix>
              <Button type="primary" size="small" :auto-insert-space="false" @click="submit">搜索</Button>
            </template>
          </Input>
        </div>
        <div class="hero-hot">
          <span class="hot-label">热门搜索</span>
          <button v-for="word in hotWords" :key="word" type="button" class="hot-item" @click="useHotWord(word)">
            {{ word }}
          </button>
        </div>
      </div>

      <aside class="hero-scope">
        <span class="hs-title">检索范围</span>
        <button
          v-for="item in scopes"
          :key="item.key"
          type="button"
          class="hs-item"
          :class="{ 'is-on': scope === item.key }"
          @click="scope = item.key"
        >
          <PortalIcon :name="item.icon" :size="15" class="hs-icon" />
          <span>{{ item.label }}</span>
          <PortalIcon name="check" :size="13" class="hs-check" />
        </button>
      </aside>
    </section>

    <div v-if="searched && result" class="result-bar">
      <span class="rb-kw">「{{ result.keyword }}」</span>
      <span class="muted">共命中 <b class="num">{{ result.total }}</b> 条结果</span>
      <span class="rb-dot" />
      <span class="muted">范围：{{ scopes.find((s) => s.key === scope)?.label }}</span>
    </div>

    <p v-if="searching" class="state-text">
      <PortalIcon name="refresh" :size="14" /> 正在检索「{{ keyword }}」…
    </p>

    <template v-else-if="searched && result">
      <template v-if="result.groups.length">
        <section v-for="group in result.groups" :key="group.key" class="card group-card">
          <div class="card-head">
            <h2 class="card-title">{{ group.label }}</h2>
            <div class="card-extra"><span class="muted">{{ group.items.length }} 条</span></div>
          </div>
          <div class="card-body card-body--flush">
            <button v-for="hit in group.items" :key="`${hit.id}-${hit.link}`" type="button" class="hit" @click="openHit(hit)">
              <span class="hit-mark"><PortalIcon :name="group.key === 'data' ? 'database' : group.key === 'news' ? 'file' : group.key === 'app' ? 'apps' : 'ai'" :size="16" /></span>
              <div class="hit-main">
                <h3 class="hit-title">
                  <template v-for="(seg, index) in segments(hit.title)" :key="index">
                    <mark v-if="seg.hit">{{ seg.text }}</mark>
                    <span v-else>{{ seg.text }}</span>
                  </template>
                </h3>
                <p class="hit-summary clamp-2">
                  <template v-for="(seg, index) in segments(hit.summary)" :key="index">
                    <mark v-if="seg.hit">{{ seg.text }}</mark>
                    <span v-else>{{ seg.text }}</span>
                  </template>
                </p>
                <p class="hit-meta muted">{{ hit.meta }}</p>
              </div>
              <PortalIcon name="chevron-right" :size="16" class="hit-arrow" />
            </button>
          </div>
        </section>
      </template>

      <div v-else class="card search-empty-card">
        <Empty :styles="{ image: { display: 'none' } }">
          <template #description>
            <p class="search-empty-text">未找到与「{{ result.keyword }}」相关的结果</p>
            <p class="search-empty-hint">试试更换关键词，或切换搜索范围</p>
          </template>
        </Empty>
      </div>
    </template>

    <section v-else class="intro-wrap">
      <section class="card intro-card">
        <div class="card-head"><h2 class="card-title">搜索范围说明</h2></div>
        <div class="card-body">
          <div class="intro-grid">
            <div class="intro-item">
              <span class="intro-icon"><PortalIcon name="database" :size="17" /></span>
              <div>
                <strong>数据资源</strong>
                <p class="muted">数据目录中的数据资源，命中后可直达资源详情</p>
              </div>
            </div>
            <div class="intro-item">
              <span class="intro-icon"><PortalIcon name="file" :size="17" /></span>
              <div>
                <strong>住更资讯</strong>
                <p class="muted">工作动态、通知公告、政策文件与行业观察</p>
              </div>
            </div>
            <div class="intro-item">
              <span class="intro-icon"><PortalIcon name="apps" :size="17" /></span>
              <div>
                <strong>应用服务</strong>
                <p class="muted">已接入统一门户的业务应用与数据服务</p>
              </div>
            </div>
            <div class="intro-item">
              <span class="intro-icon"><PortalIcon name="ai" :size="17" /></span>
              <div>
                <strong>AI 服务</strong>
                <p class="muted">AI 场景能力，命中后可进入场景详情体验</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="card hot-card">
        <div class="card-head">
          <h2 class="card-title">热门数据资源</h2>
          <div class="card-extra">
            <RouterLink class="link-btn" to="/catalog">全部目录</RouterLink>
          </div>
        </div>
        <div class="card-body card-body--flush">
          <button
            v-for="item in hotDatasets"
            :key="item.id"
            type="button"
            class="hot-row"
            @click="router.push({ path: '/catalog', query: { res: item.id } })"
          >
            <span class="hot-mark"><PortalIcon name="database" :size="15" /></span>
            <span class="hot-main">
              <span class="hot-name">{{ item.name }}</span>
              <span class="hot-meta">{{ item.provider }} · {{ item.fmt }} · {{ item.shareType }}</span>
            </span>
            <span class="hot-num num">{{ item.size }} 万</span>
          </button>
          <p v-if="!hotDatasets.length" class="hot-empty muted">暂无推荐</p>
        </div>
      </section>
    </section>
  </div>
</template>

<style scoped>
.search-hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 268px;
  gap: 28px;
  padding: 22px 24px 20px;
  border-radius: 12px;
  border: 1px solid #e2ecfa;
  background: linear-gradient(112deg, #f2f7ff 0%, #f8fbff 48%, #ffffff 100%);
  box-shadow:
    0 14px 34px -30px rgba(24, 71, 148, 0.6),
    inset 0 1px 0 #fff;
  overflow: hidden;
}
.search-hero::before {
  content: '';
  position: absolute;
  left: 0;
  top: 22px;
  width: 3px;
  height: 22px;
  border-radius: 0 2px 2px 0;
  background: linear-gradient(180deg, #3d7bf0, #2159d8);
}
.hero-main {
  min-width: 0;
}
.hero-title {
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 0.2px;
  color: var(--ink-1);
}
.hero-sub {
  margin-top: 6px;
  font-size: 13px;
  color: var(--ink-3);
}
.hero-search {
  max-width: 100%;
  margin-top: 16px;
}
.hero-search :deep(.ant-input-affix-wrapper) {
  height: 36px;
  border-radius: var(--r-sm);
}
.hero-hot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
}
.hot-label {
  font-size: 12px;
  color: var(--ink-3);
}
.hot-item {
  padding: 4px 10px;
  border-radius: var(--r-pill);
  border: 1px solid var(--brand-100);
  background: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  color: var(--brand-700);
  transition: all 0.16s ease;
}
.hot-item:hover {
  border-color: var(--brand-300);
  background: var(--brand-50);
}

/* 检索范围快捷选择 */
.hero-scope {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding-left: 24px;
  border-left: 1px dashed #d8e6fa;
  align-self: center;
}
.hs-title {
  margin-bottom: 3px;
  padding-left: 2px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.4px;
  color: var(--ink-3);
}
.hs-item {
  display: flex;
  align-items: center;
  gap: 9px;
  height: 32px;
  padding: 0 10px;
  border-radius: 8px;
  font-size: 13px;
  color: var(--ink-2);
  text-align: left;
  transition:
    background 0.15s ease,
    color 0.15s ease;
}
.hs-item:hover {
  background: rgba(255, 255, 255, 0.9);
  color: var(--ink-1);
}
.hs-icon {
  color: var(--ink-4);
  transition: color 0.15s ease;
}
.hs-item span {
  flex: 1;
  min-width: 0;
}
.hs-check {
  opacity: 0;
  color: var(--brand-600);
  transition: opacity 0.15s ease;
}
.hs-item.is-on {
  background: #eaf2ff;
  color: var(--accent-ink);
  font-weight: 600;
  box-shadow: inset 2px 0 0 #2159d8;
}
.hs-item.is-on .hs-icon {
  color: var(--accent-ink);
}
.hs-item.is-on .hs-check {
  opacity: 1;
}

/* 结果摘要条 */
.result-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  padding: 0 4px;
  font-size: 13px;
  color: var(--ink-2);
}
.rb-kw {
  font-weight: 600;
  color: var(--ink-1);
}
.rb-kw + .muted b {
  color: var(--accent-ink);
  font-size: 14px;
}
.rb-dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--ink-4);
}
.state-text {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 36px;
  justify-content: center;
  color: var(--ink-3);
  font-size: 14px;
}
.group-card {
  margin-top: 14px;
  overflow: hidden;
}
.hit {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  padding: 14px 18px;
  text-align: left;
  border-bottom: 1px solid var(--line-soft);
  transition:
    background 0.16s ease,
    box-shadow 0.16s ease;
}
.hit:last-child {
  border-bottom: 0;
}
.hit:hover {
  background: linear-gradient(90deg, #f2f8ff 0%, #fbfdff 70%);
  box-shadow: inset 3px 0 0 #3d7bf0;
}
.hit-mark {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid #e3ecfd;
  background: linear-gradient(160deg, #f3f8ff, #e8f0ff);
  color: var(--brand-600);
  flex: none;
}
.hit-main {
  flex: 1;
  min-width: 0;
}
.hit-title {
  font-size: 14.5px;
  font-weight: 600;
  line-height: 1.5;
  color: var(--ink-1);
}
.hit-summary {
  margin-top: 4px;
  font-size: 12.8px;
  line-height: 1.7;
  color: var(--ink-3);
}
.hit-meta {
  margin-top: 5px;
  font-size: 12px;
}
.hit-arrow {
  margin-top: 6px;
  color: var(--ink-4);
  flex: none;
}
mark {
  padding: 0 1px;
  border-radius: 3px;
  background: rgba(255, 214, 102, 0.45);
  color: inherit;
  font-weight: 700;
}
.search-empty-card {
  margin-top: 14px;
  padding: 34px 0;
}
.search-empty-text {
  color: var(--ink-2);
  font-size: 14px;
}
.search-empty-hint {
  margin-top: 6px;
  color: var(--ink-4);
  font-size: 13px;
}
.intro-wrap {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: 14px;
  margin-top: 14px;
  align-items: start;
}
.intro-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px;
}
.intro-item {
  display: flex;
  gap: 12px;
  padding: 13px 14px;
  border-radius: 10px;
  background: var(--surface-2);
  border: 1px solid var(--line-soft);
  transition:
    border-color 0.16s ease,
    background 0.16s ease;
}
.intro-item:hover {
  border-color: var(--brand-200);
  background: #f4f9ff;
}
.intro-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--surface);
  border: 1px solid var(--brand-100);
  color: var(--brand-600);
  flex: none;
}
.intro-item strong {
  font-size: 13.5px;
  color: var(--ink-1);
}
.intro-item p {
  margin-top: 3px;
  font-size: 12px;
  line-height: 1.65;
}

/* 热门数据资源 */
.hot-row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 11px 18px;
  text-align: left;
  border-bottom: 1px solid var(--line-soft);
  transition:
    background 0.15s ease,
    box-shadow 0.15s ease;
}
.hot-row:last-child {
  border-bottom: 0;
}
.hot-row:hover {
  background: linear-gradient(90deg, #f2f8ff 0%, #fbfdff 70%);
  box-shadow: inset 2px 0 0 #3d7bf0;
}
.hot-mark {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: var(--brand-50);
  color: var(--brand-600);
  flex: none;
}
.hot-main {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
}
.hot-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.hot-meta {
  font-size: 11.5px;
  color: var(--ink-4);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.hot-num {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-3);
  flex: none;
}
.hot-empty {
  padding: 28px;
  text-align: center;
  font-size: 13px;
}
@media (max-width: 1100px) {
  .intro-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .intro-wrap {
    grid-template-columns: minmax(0, 1fr);
  }
  .search-hero {
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
  }
  .hero-scope {
    flex-direction: row;
    flex-wrap: wrap;
    padding-left: 0;
    padding-top: 14px;
    border-left: 0;
    border-top: 1px dashed #d8e6fa;
  }
  .hs-title {
    width: 100%;
  }
  .hs-item {
    width: auto;
  }
  .hs-check {
    display: none;
  }
}
</style>
