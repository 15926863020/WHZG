<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Button, CheckableTag, Empty, Input } from 'antdv-next';
import AiLayout from './index.vue';
import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
import { fetchAiCases } from '@jeesite/core/portal/api/ai';
import type { AiCase } from '@jeesite/core/portal/types/domain';

const CATEGORIES = ['全部', '数智工程', '数智住房', '数智城市', '数智村镇', '数智政务', '数据服务', '其它'];

const router = useRouter();

const category = ref('全部');
const keyword = ref('');
/** 点击「搜索」或回车后才生效的关键词 */
const appliedKeyword = ref('');
const cases = ref<AiCase[]>([]);
const loading = ref(true);

const filtered = computed(() => {
  const kw = appliedKeyword.value.trim().toLowerCase();
  return cases.value.filter((item) => {
    const catMatched = category.value === '全部' || item.cat === category.value;
    const kwMatched = !kw || `${item.title}${item.need}${item.org}${item.scene}`.toLowerCase().includes(kw);
    return catMatched && kwMatched;
  });
});

function shortTitle(title: string) {
  return title.length > 20 ? `${title.slice(0, 20)}…` : title;
}

function search() {
  appliedKeyword.value = keyword.value;
}

function reset() {
  keyword.value = '';
  appliedKeyword.value = '';
  category.value = '全部';
}

function openCase(item: AiCase) {
  router.push(`/ai/scenes/${item.id}`);
}

async function load() {
  loading.value = true;
  try {
    cases.value = await fetchAiCases();
  } finally {
    loading.value = false;
  }
}

onMounted(load);
</script>

<template>
  <AiLayout active="case">
    <div class="cas-fbar">
      <div class="fb-row">
        <span class="fb-lb">场景类别：</span>
        <div class="fb-row cats">
          <CheckableTag
            v-for="item in CATEGORIES"
            :key="item"
            :checked="category === item"
            class="chip"
            :class="{ on: category === item }"
            @click="category = item"
          >
            {{ item }}
          </CheckableTag>
        </div>
      </div>
      <div class="fb-row">
        <span class="fb-lb">关键词</span>
        <Input v-model:value="keyword" class="fb-in" placeholder="请输入需求名称搜索" @press-enter="search" />
        <Button type="primary" class="btn-p" :auto-insert-space="false" @click="search">搜索</Button>
        <Button class="btn-g" :auto-insert-space="false" @click="reset">清空</Button>
      </div>
    </div>

    <div v-if="filtered.length" class="cas-grid">
      <article v-for="item in filtered" :key="item.id" class="cas-card" @click="openCase(item)">
        <div class="cas-h">
          <i />
          <h3 :title="item.title">{{ shortTitle(item.title) }}</h3>
          <span class="cas-ai">AI</span>
        </div>
        <div class="cas-b">
          <div class="cas-row">
            <PortalIcon name="clock" :size="13" class="ai-ic" />
            <span>发布时间</span>
            <b>{{ item.publish }}</b>
          </div>
          <div class="cas-row">
            <PortalIcon name="calendar" :size="13" class="ai-ic" />
            <span>截止时间</span>
            <b>{{ item.deadline }}</b>
          </div>
          <div class="cas-row">
            <PortalIcon name="apps" :size="13" class="ai-ic" />
            <span>场景类别</span>
            <b>{{ item.scene }}</b>
          </div>
          <div class="cas-row">
            <PortalIcon name="clipboard" :size="13" class="ai-ic" />
            <span>合作需求</span>
            <b class="cas-nm">{{ item.need }}</b>
          </div>
        </div>
        <div class="cas-f">
          <PortalIcon name="org" :size="13" />
          <span>{{ item.org }}</span>
        </div>
      </article>
    </div>

    <Empty v-else-if="!loading" class="ai-empty" :styles="{ image: { display: 'none' } }">
      <template #description>
        <span class="ai-empty-text">没有匹配的场景案例，换个关键词或类别试试</span>
      </template>
    </Empty>
  </AiLayout>
</template>

<style scoped>
.cas-fbar {
  background: #fff;
  border: 1px solid #e7eff9;
  border-radius: 6px;
  padding: 14px 16px;
  margin-bottom: 14px;
}
.fb-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.fb-row + .fb-row {
  margin-top: 12px;
}
.cats {
  gap: 8px;
}
.fb-lb {
  font-size: 14px;
  color: #5b6a7c;
  min-width: 66px;
}
.chip.ant-tag {
  margin: 0;
  height: auto;
  line-height: 1.5;
  border: 0;
  background: #f2f6fb;
  color: #4a5a6d;
  font-size: 14px;
  padding: 6px 15px;
  border-radius: 14px;
  cursor: pointer;
}
.chip.ant-tag.on,
.chip.ant-tag.on.ant-tag-checkable-checked {
  background: #2a68cc;
  color: #fff;
}
.fb-in.ant-input {
  width: 330px;
  height: 34px;
  border: 1px solid #dfe8f4;
  border-radius: 5px;
  padding: 0 12px;
  font-size: 14px;
  color: #22303f;
  background: #fff;
  box-shadow: none;
}
.fb-in.ant-input:focus,
.fb-in.ant-input-focused {
  border-color: #9dc2f2;
  box-shadow: 0 0 0 3px #4892ff1f;
}
.btn-p.ant-btn {
  height: 34px;
  padding: 0 22px;
  border-radius: 5px;
  font-size: 14px;
}
.btn-g.ant-btn {
  height: 34px;
  padding: 0 18px;
  border-radius: 5px;
  font-size: 14px;
  border-color: #dfe8f4;
  background: #f6f9fd;
  color: #5b6a7c;
}
.cas-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
.cas-card {
  background: #fff;
  border: 1px solid #e7eff9;
  border-radius: 5px;
  cursor: pointer;
  transition:
    transform 0.16s ease,
    box-shadow 0.16s ease,
    border-color 0.16s ease;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.cas-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 22px #1f57b51c;
  border-color: #c9dcfb;
}
.cas-h {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 14px 12px;
  border-bottom: 1px solid #eef4fb;
  background: linear-gradient(180deg, #f8fbff, #fff);
}
.cas-h i {
  flex: 0 0 3px;
  width: 3px;
  height: 15px;
  border-radius: 2px;
  background: linear-gradient(180deg, #63a0f2, #2a68cc);
}
.cas-h h3 {
  flex: 1;
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #1b2a3a;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.cas-ai {
  flex: 0 0 auto;
  font-size: 14px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(135deg, #6aa6f5, #2a68cc);
  border-radius: 10px;
  padding: 2px 8px;
  letter-spacing: 0.5px;
}
.cas-b {
  padding: 12px 14px 10px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  flex: 1;
}
.cas-row {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  font-size: 14px;
  color: #5b6a7c;
  line-height: 1.55;
}
.cas-row > span {
  flex: 0 0 auto;
  white-space: nowrap;
}
.cas-row .ai-ic {
  flex: 0 0 auto;
  margin-top: 2px;
  color: #8aa0b8;
}
.cas-row b {
  font-weight: 400;
  color: #1f2c3d;
  margin-left: 2px;
}
.cas-nm {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-weight: 400;
  color: #3d4b5c;
  margin-left: 2px;
}
.cas-f {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 9px 14px;
  background: #f5f9ff;
  border-top: 1px solid #eef4fb;
  color: #3a6fbb;
  font-size: 14px;
}
.ai-empty.ant-empty {
  margin: 0;
  background: #fff;
  border: 1px dashed #cbdeee;
  border-radius: 6px;
  padding: 40px 0;
}
.ai-empty-text {
  color: #93a3b5;
  font-size: 14px;
}
@media (max-width: 1100px) {
  .cas-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 720px) {
  .cas-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
