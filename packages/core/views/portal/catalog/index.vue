<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { Button, CheckableTag, Input, Modal, message } from 'antdv-next';
import { fetchCatalogNav, fetchCatalogResources } from '@jeesite/core/portal/api/catalog';
import type { CatalogNavItem, CatalogResource, CatalogResourceType } from '@jeesite/core/portal/types/domain';

const route = useRoute();

const nav = ref<CatalogNavItem[]>([]);
const resources = ref<CatalogResource[]>([]);
const active = ref('all');
const type = ref<'all' | CatalogResourceType>('all');
const keyword = ref('');
const current = ref<CatalogResource | null>(null);
const visible = ref(false);

const TYPES: { id: 'all' | CatalogResourceType; name: string }[] = [
  { id: 'all', name: '全部' },
  { id: 'table', name: '库表' },
  { id: 'api', name: '接口' },
  { id: 'layer', name: '图层' },
  { id: 'file', name: '文件' },
];

/** 资源类型 → 列表标签名 */
const TYPE_LABELS: Record<CatalogResourceType, string> = { table: '库表', api: '接口', layer: '图层', file: '文件' };

/** 资源类型 → 详情弹窗格式名 */
const FORMAT_LABELS: Record<CatalogResourceType, string> = { table: '数据库', api: '接口', layer: '空间图层', file: '文件' };

/** 资源类型 → 图标 path */
const ICONS: Record<CatalogResourceType, string> = {
  table: '<rect x="2.2" y="3" width="11.6" height="10" rx="1.6"/><path d="M2.2 6.2h11.6M2.2 9.8h11.6M6 3v10"/>',
  api: '<path d="M6.2 5.4 3.2 8l3 2.6M9.8 5.4l3 2.6-3 2.6"/><path d="M8.8 3.6 7.2 12.4"/>',
  layer: '<path d="M8 2.4 13.4 5.6 8 8.8 2.6 5.6z"/><path d="M2.6 8.4 8 11.6l5.4-3.2M2.6 11.2 8 14.4l5.4-3.2"/>',
  file: '<path d="M4 2.2h4.8l3 3v8.6H4z"/><path d="M8.8 2.2v3h3"/>',
};

function iconSvg(kind: CatalogResourceType) {
  return `<svg viewBox="0 0 16 16" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${ICONS[kind] || ICONS.table}</svg>`;
}

/** 分类导航 key → 过滤规则（与 mock 的导航计数口径一致） */
function matchNav(key: string, item: CatalogResource) {
  if (key === 'all' || key === 'high') return key === 'all' ? true : item.high;
  if (key === 'out' || key === 'in') return item.branch === key;
  if (key.startsWith('out.')) return item.branch === 'out' && item.sector === key.slice(4);
  if (key.startsWith('in.')) {
    const dept = key.slice(3) === 'sp' ? '审批处' : '质安处';
    return item.branch === 'in' && item.dept === dept;
  }
  return true;
}

function matchKeyword(text: string, item: CatalogResource) {
  const key = text.trim().toLowerCase();
  if (!key) return true;
  return [item.name, item.desc, item.deptFull, item.system].some((field) =>
    String(field || '').toLowerCase().includes(key),
  );
}

const list = computed(() =>
  resources.value.filter(
    (item) =>
      matchNav(active.value, item) &&
      (type.value === 'all' || item.type === type.value) &&
      matchKeyword(keyword.value, item),
  ),
);

const activeLabel = computed(() => nav.value.find((item) => item.key === active.value)?.label ?? '全部数据');

/** 当前详情的数据项：中文名|英文名|数据类型|长度|值域/注释|是否加密 */
const items = computed(() =>
  (current.value?.items ? current.value.items.split(';') : []).map((row) => row.split('|')),
);

/** 当前详情的分类三元组：分类,类目名称,类目编码 */
const cls = computed(() => (current.value?.cls || '').split(','));

function provider(item: CatalogResource) {
  return '市住更局' + (item.deptFull ? ' · ' + item.deptFull : '');
}

function dataSize(item: CatalogResource) {
  return (item.size >= 1 ? item.size.toFixed(1) : item.size) + ' 万条';
}

function open(item: CatalogResource) {
  current.value = item;
  visible.value = true;
}

function close() {
  visible.value = false;
}

/** 退场动画结束后再清空数据，避免关闭瞬间弹窗内容空白 */
function onOpenChange(value: boolean) {
  if (!value) current.value = null;
}

async function copyId() {
  if (!current.value) return;
  try {
    await navigator.clipboard.writeText(current.value.id);
    message.success('已复制资源编号 ' + current.value.id);
  } catch {
    message.error('复制失败，请手动复制');
  }
}

function openFromQuery(value: unknown) {
  if (typeof value !== 'string' || !value) return;
  const target = resources.value.find((item) => item.id === value);
  if (target) open(target);
}

watch(
  () => route.query.res,
  (value) => openFromQuery(value),
);

onMounted(async () => {
  const [navData, listData] = await Promise.all([fetchCatalogNav(), fetchCatalogResources()]);
  nav.value = navData;
  resources.value = listData;
  openFromQuery(route.query.res);
});
</script>

<template>
  <div class="cat-main portal-scope">
    <div class="cat-root">
      <aside class="cat-nav">
        <template v-for="item in nav" :key="item.key">
          <div v-if="item.sep" class="cat-sep" />
          <div class="cat-i" :class="{ on: active === item.key, lv1: item.level === 1 }" @click="active = item.key">
            <b>{{ item.label }}</b>
            <em>{{ item.count }}</em>
          </div>
        </template>
      </aside>

      <section class="cat-pane">
        <div class="cat-head">
          <h2>{{ activeLabel }}</h2>
          <span>共 {{ list.length }} 项数据资源</span>
        </div>

        <div class="cat-bar">
          <div class="cat-in">
            <Input
              v-model:value="keyword"
              class="cat-input"
              placeholder="搜索资源名称 / 说明 / 提供处室 / 所属系统"
              allow-clear
            >
              <template #prefix>
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="7.2" cy="7.2" r="4.4" />
                  <path d="M10.6 10.6 13.6 13.6" />
                </svg>
              </template>
            </Input>
          </div>
          <div class="cat-types">
            <CheckableTag
              v-for="item in TYPES"
              :key="item.id"
              class="cat-chip"
              :class="{ on: type === item.id }"
              :checked="type === item.id"
              @click="type = item.id"
            >
              {{ item.name }}
            </CheckableTag>
          </div>
        </div>

        <div v-if="list.length" class="cat-list">
          <article v-for="item in list" :key="item.id" class="rs-row" @click="open(item)">
            <div class="rs-ic" v-html="iconSvg(item.type)" />
            <div class="rs-main">
              <div class="rs-t">
                <b>{{ item.name }}</b>
                <span v-if="item.high" class="tag tag-high">高质量数据集</span>
                <span class="tag tag-type">{{ TYPE_LABELS[item.type] }}</span>
                <span class="tag" :class="item.branch === 'in' ? 'tag-in' : 'tag-open'">
                  {{ item.branch === 'in' ? '汇聚接入' : '开放共享' }}
                </span>
              </div>
              <div class="rs-d">{{ item.desc }}</div>
              <div class="rs-m">
                <span>{{ provider(item) }}</span>
                <span>{{ item.shareType }}</span>
                <span>数据量 <b>{{ dataSize(item) }}</b></span>
                <span>更新 <b>{{ item.freq }}</b></span>
                <span>{{ item.area }}</span>
              </div>
            </div>
          </article>
        </div>
        <div v-else class="cat-empty">未找到匹配的数据资源，换个关键词试试</div>
      </section>
    </div>

    <Modal
      :open="visible"
      :width="940"
      centered
      wrap-class-name="cat-modal-wrap"
      @cancel="close"
      @after-open-change="onOpenChange"
    >
      <template #title>
        <div v-if="current" class="cm-h">
          <h3>{{ current.name }}</h3>
          <span v-if="current.high" class="tag tag-high">高质量数据集</span>
          <span class="tag tag-type">{{ TYPE_LABELS[current.type] }}</span>
          <span class="tag" :class="current.branch === 'in' ? 'tag-in' : 'tag-open'">
            {{ current.branch === 'in' ? '汇聚接入' : '开放共享' }}
          </span>
        </div>
      </template>

      <div v-if="current" class="cm-b">
        <div class="cm-sec"><i /><b>数据资源目录基本信息</b></div>
        <table class="cm-tbl">
          <tbody>
            <tr><th class="lb">数据资源目录名称</th><td colspan="3">{{ current.name }}</td></tr>
            <tr><th class="lb">数据资源说明</th><td colspan="3">{{ current.desc }}</td></tr>
            <tr>
              <th class="lb">数据资源格式</th><td>{{ FORMAT_LABELS[current.type] }}</td>
              <th class="lb">数据资源提供方</th><td>{{ provider(current) }}</td>
            </tr>
            <tr>
              <th class="lb">数据资源分类</th><td>{{ cls[0] }}</td>
              <th class="lb">类目名称</th><td>{{ cls[1] }}</td>
            </tr>
            <tr>
              <th class="lb">类目编码</th><td>{{ cls[2] }}</td>
              <th class="lb">地域范围</th><td>{{ current.area }}</td>
            </tr>
            <tr>
              <th class="lb">关键字</th><td>{{ current.kw }}</td>
              <th class="lb">词典名称</th><td>{{ current.dict }}</td>
            </tr>
            <tr>
              <th class="lb">共享类型</th><td>{{ current.shareType }}</td>
              <th class="lb">是否向社会开放</th><td>{{ current.openFlag }}</td>
            </tr>
            <tr><th class="lb">共享条件</th><td colspan="3">{{ current.shareCond }}</td></tr>
            <tr><th class="lb">开放条件</th><td colspan="3">{{ current.openCond }}</td></tr>
            <tr>
              <th class="lb">数据来源</th><td>{{ current.source }}</td>
              <th class="lb">数据资源发布日期</th><td>{{ current.pubDate }}</td>
            </tr>
            <tr>
              <th class="lb">数据同步机制</th><td>{{ current.sync }}</td>
              <th class="lb">数据更新频率</th><td>{{ current.freq }}</td>
            </tr>
            <tr>
              <th class="lb">所属应用系统</th><td>{{ current.system }}</td>
              <th class="lb">数据源权属方</th><td>{{ current.owner }}</td>
            </tr>
            <tr>
              <th class="lb">资源编号</th><td>{{ current.id }}</td>
              <th class="lb">最近更新时间</th><td>{{ current.updated }}</td>
            </tr>
          </tbody>
        </table>

        <div class="cm-sec"><i /><b>涉及数据项基本信息</b><em>共 {{ items.length }} 项</em></div>
        <div class="cm-items">
          <table class="it-tbl">
            <colgroup>
              <col style="width: 44px" />
              <col />
              <col style="width: 150px" />
              <col style="width: 92px" />
              <col style="width: 58px" />
              <col style="width: 150px" />
              <col style="width: 60px" />
            </colgroup>
            <thead>
              <tr>
                <th>序号</th>
                <th>中文名称</th>
                <th>英文名称</th>
                <th>数据类型</th>
                <th>长度</th>
                <th>值域 / 注释</th>
                <th>加密</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in items" :key="index">
                <td class="c-no">{{ index + 1 }}</td>
                <td>{{ row[0] }}</td>
                <td class="c-en">{{ row[1] }}</td>
                <td>{{ row[2] }}</td>
                <td>{{ row[3] === '0' ? '—' : row[3] }}</td>
                <td>{{ row[4] || '—' }}</td>
                <td :class="{ 'it-enc': row[5] === '是' }">{{ row[5] }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <template #footer>
        <div class="cm-f">
          <Button @click="close">关闭</Button>
          <Button type="primary" @click="copyId">复制资源编号</Button>
        </div>
      </template>
    </Modal>
  </div>
</template>

<style scoped>
.cat-main {
  min-height: calc(100vh - var(--h-header));
  padding: 18px 30px 40px;
  background:
    radial-gradient(1200px 300px at 50% -120px, #fffffff2, #fff0 72%),
    linear-gradient(180deg, #f3f9ff, #eaf4ff 58%, #e6f1ff);
}
.cat-root {
  max-width: 1300px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 232px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}

/* 左侧分类导航 */
.cat-nav {
  background: #fff;
  border: 1px solid #e7eff9;
  border-radius: 6px;
  padding: 10px 8px;
  position: sticky;
  top: calc(var(--h-header) + 14px);
}
.cat-i {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 10px;
  border-radius: 5px;
  font-size: 14px;
  color: #3f4f63;
  cursor: pointer;
  user-select: none;
}
.cat-i:hover {
  background: #f4f9ff;
}
.cat-i.on {
  background: #eaf3ff;
  color: #2a68cc;
  font-weight: 600;
}
.cat-i.lv1 {
  height: 32px;
  padding-left: 26px;
  color: #5b6a7c;
}
.cat-i.lv1.on {
  color: #2a68cc;
}
.cat-i b {
  flex: 1;
  font-weight: inherit;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cat-i em {
  font-style: normal;
  font-size: 14px;
  color: #9aa8b8;
}
.cat-i.on em {
  color: #5c8ed4;
}
.cat-sep {
  height: 1px;
  background: #eef4fb;
  margin: 8px 6px;
}

/* 右侧列表 */
.cat-pane {
  min-width: 0;
}
.cat-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin: 2px 0 12px;
}
.cat-head h2 {
  margin: 0;
  font-size: 17px;
  color: #16283c;
  font-weight: 700;
}
.cat-head span {
  font-size: 14px;
  color: #8b98a8;
}
.cat-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #fff;
  border: 1px solid #e7eff9;
  border-radius: 6px;
  padding: 12px 14px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.cat-in {
  flex: 1;
  min-width: 220px;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 34px;
  border: 1px solid #dfe8f4;
  border-radius: 5px;
  padding: 0 12px;
  color: #8ea0b4;
  background: #fff;
}
/* 输入框不参与外层容器的边框，由 .cat-in 提供 */
.cat-input {
  flex: 1;
  min-width: 0;
  border: 0;
  box-shadow: none;
  background: transparent;
  font-size: 14px;
  color: #22303f;
  padding: 0;
}
.cat-input:hover,
.cat-input:focus,
.cat-input:focus-within {
  border: 0;
  box-shadow: none;
  background: transparent;
}
.cat-types {
  display: flex;
  gap: 6px;
}
.cat-chip {
  border: 0;
  background: #f2f6fb;
  color: #4a5a6d;
  font-size: 14px;
  padding: 6px 14px;
  border-radius: 14px;
  cursor: pointer;
  margin: 0;
}
.cat-chip.on {
  background: #2a68cc;
  color: #fff;
}
.cat-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.rs-row {
  display: flex;
  gap: 12px;
  background: #fff;
  border: 1px solid #e7eff9;
  border-radius: 6px;
  padding: 14px 16px;
  cursor: pointer;
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease,
    border-color 0.15s ease;
}
.rs-row:hover {
  transform: translateY(-1px);
  border-color: #c9dcfb;
  box-shadow: 0 8px 18px #1f57b517;
}
.rs-ic {
  flex: 0 0 36px;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #eaf2ff;
  color: #3a78d8;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 2px;
}
.rs-main {
  flex: 1;
  min-width: 0;
}
.rs-t {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.rs-t b {
  font-size: 14.5px;
  font-weight: 600;
  color: #1b2a3a;
  line-height: 1.5;
}
.tag {
  font-size: 14px;
  line-height: 1;
  padding: 4px 8px;
  border-radius: 10px;
  white-space: nowrap;
}
.tag-high {
  color: #a35c0a;
  background: #fdf1dd;
  border: 1px solid #f7dcae;
}
.tag-type {
  color: #3a6fbb;
  background: #eef5ff;
}
.tag-open {
  color: #2f7d5c;
  background: #e8f7ef;
}
.tag-in {
  color: #6b5bb5;
  background: #f1eefc;
}
.rs-d {
  margin-top: 7px;
  font-size: 14px;
  color: #6b7a8c;
  line-height: 1.65;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.rs-m {
  margin-top: 9px;
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  font-size: 14px;
  color: #8b98a8;
}
.rs-m b {
  color: #41556b;
  font-weight: 600;
}
.cat-empty {
  background: #fff;
  border: 1px dashed #cbdeee;
  border-radius: 6px;
  color: #93a3b5;
  font-size: 14px;
  padding: 46px;
  text-align: center;
}

/* 资源详情弹窗（Modal 容器样式见文件末尾的 :global 段） */
.cm-h {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.cm-h h3 {
  margin: 0;
  font-size: 16.5px;
  color: #16283c;
  font-weight: 700;
  line-height: 1.45;
  flex: 1;
  min-width: 200px;
}
.cm-b {
  padding: 4px 0 0;
}
.cm-sec {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 16px 0 9px;
}
.cm-sec i {
  width: 3px;
  height: 13px;
  border-radius: 2px;
  background: #2a68cc;
  display: block;
}
.cm-sec b {
  font-size: 14px;
  color: #16283c;
  font-weight: 600;
}
.cm-sec em {
  font-style: normal;
  font-size: 14px;
  color: #8b98a8;
}
.cm-tbl {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  table-layout: fixed;
}
.cm-tbl th {
  background: #f6f9fd;
  color: #5b6a7c;
  font-weight: 500;
  text-align: left;
  padding: 8px 10px;
  border: 1px solid #e9eff7;
  vertical-align: top;
}
.cm-tbl td {
  padding: 8px 10px;
  border: 1px solid #e9eff7;
  color: #22303f;
  line-height: 1.6;
  word-break: break-word;
}
.cm-tbl th.lb {
  width: 128px;
}
.cm-items {
  border: 1px solid #e9eff7;
  border-radius: 5px;
  overflow: auto;
  max-height: 322px;
}
.it-tbl {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  table-layout: fixed;
}
.it-tbl thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #f4f8fd;
  color: #5b6a7c;
  font-weight: 500;
  text-align: left;
  padding: 8px 10px;
  border-bottom: 1px solid #e3ecf7;
  white-space: nowrap;
}
.it-tbl td {
  padding: 7px 10px;
  border-bottom: 1px solid #f0f5fb;
  color: #33455a;
  vertical-align: top;
  word-break: break-word;
}
.it-tbl tbody tr:last-child td {
  border-bottom: 0;
}
.it-tbl tbody tr:hover td {
  background: #fafcff;
}
.it-tbl .c-no {
  color: #9aa8b8;
  font-size: 14px;
}
.it-tbl .c-en {
  color: #6b7a8c;
  font-family: 'DIN Alternate', Consolas, monospace;
  font-size: 14px;
}
.it-enc {
  color: #c0592a;
}
.cm-f {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

@media (max-width: 1100px) {
  .cat-root {
    grid-template-columns: minmax(0, 1fr);
  }
  .cat-nav {
    position: static;
  }
}
</style>

<style>
/* Modal 通过 teleport 渲染到 body，scoped 选择器与 .portal-scope 变量都够不到，
   这里按源的弹窗视觉统一覆盖容器样式 */
/* antdv-next 的弹窗内容容器是 .ant-modal-container（不是 antd React 的 .ant-modal-content），
   max-height 与纵向 flex 必须落在它身上，body 才能内部滚动 */
.cat-modal-wrap .ant-modal-container {
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 24px 60px #0a1e3c47;
  padding: 0;
  display: flex;
  flex-direction: column;
  max-height: 86vh;
}
.cat-modal-wrap .ant-modal-header {
  flex: none;
  margin: 0;
  /* 右侧留出 antd 关闭按钮的位置，避免压住标题后的标签 */
  padding: 16px 56px 13px 20px;
  border-bottom: 1px solid #eef4fb;
  background: #fbfdff;
}
.cat-modal-wrap .ant-modal-body {
  flex: 1;
  min-height: 0;
  padding: 4px 20px 20px;
  overflow-y: auto;
}
.cat-modal-wrap .ant-modal-footer {
  flex: none;
  margin: 0;
  padding: 11px 20px;
  border-top: 1px solid #eef4fb;
  background: #fbfdff;
}
</style>
