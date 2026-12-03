<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Button, Empty, message, Pagination, Tag } from 'antdv-next';
import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
import {
  fetchMessages,
  getUnreadCount,
  markMessageRead,
  readAllMessages,
} from '@jeesite/core/portal/api/message';
import type { MessageItem, MessageType } from '@jeesite/core/portal/types/domain';

const router = useRouter();

const types: (MessageType | '全部')[] = ['全部', '系统通知', '待办提醒', '数据共享', 'AI 服务'];
const TONE: Record<MessageType, 'blue' | 'house' | 'green' | 'violet'> = {
  系统通知: 'blue',
  待办提醒: 'house',
  数据共享: 'green',
  'AI 服务': 'violet',
};

const ICON: Record<MessageType, string> = {
  系统通知: 'bell',
  待办提醒: 'clipboard',
  数据共享: 'database',
  'AI 服务': 'ai',
};

const type = ref<MessageType | '全部'>('全部');
const unreadOnly = ref(false);
const page = ref(1);
const size = ref(10);
const total = ref(0);
const list = ref<MessageItem[]>([]);
const loading = ref(true);
/* 未读总数：源页放在全局 app store，迁移后仅本页使用，就地维护，初值取 /messages/unread-count */
const unreadCount = ref(0);

const unreadInList = computed(() => list.value.filter((item) => !item.read).length);
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / size.value)));

async function load() {
  loading.value = true;
  try {
    const data = await fetchMessages({
      type: type.value,
      unreadOnly: unreadOnly.value,
      pageNum: page.value,
      pageSize: size.value,
    });
    list.value = data.list;
    total.value = data.total;
  } catch (err) {
    message.error(err instanceof Error ? err.message : '消息加载失败');
  } finally {
    loading.value = false;
  }
}

async function loadUnread() {
  try {
    unreadCount.value = await getUnreadCount();
  } catch {
    /* 未读数失败不阻断列表加载 */
  }
}

async function openMessage(item: MessageItem) {
  if (!item.read) {
    try {
      const res = await markMessageRead(item.id);
      item.read = true;
      unreadCount.value = res.unread;
    } catch {
      message.error('标记已读失败');
    }
  }
  if (item.link) {
    router.push(item.link);
    return;
  }
  await load();
}

async function readAll() {
  if (!unreadCount.value) {
    message.success('当前没有未读消息');
    return;
  }
  try {
    const res = await readAllMessages();
    unreadCount.value = res.unread;
    message.success('已将全部消息标记为已读');
    await load();
  } catch {
    message.error('操作失败，请稍后重试');
  }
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

/** 与源分页一致：共 N 条 · 第 x/y 页 */
function showTotal(value: number) {
  return `共 ${value} 条 · 第 ${page.value}/${pageCount.value} 页`;
}

watch([type, unreadOnly], () => {
  page.value = 1;
  load();
});
watch([page, size], () => load());

onMounted(() => {
  load();
  loadUnread();
});
</script>

<template>
  <div class="page portal-scope">
    <div class="page-head">
      <h1 class="page-title">统一消息</h1>
      <p class="page-sub">系统通知、待办提醒、数据共享与 AI 服务消息统一汇聚</p>
      <div class="page-actions">
        <span class="unread-pill">
          <PortalIcon name="bell" :size="14" /> 未读 <strong class="num">{{ unreadCount }}</strong> 条
        </span>
        <Button class="read-all-btn" size="small" :disabled="!unreadCount" @click="readAll">
          <PortalIcon name="check" :size="14" /> 全部已读
        </Button>
      </div>
    </div>

    <div class="card filter-card">
      <div class="chip-row">
        <button
          v-for="item in types"
          :key="item"
          type="button"
          class="chip"
          :class="{ 'is-active': type === item }"
          @click="type = item"
        >
          {{ item }}
        </button>
      </div>
      <div class="filter-right">
        <button type="button" class="switch-item" @click="unreadOnly = !unreadOnly">
          <span class="switch" :class="{ 'is-on': unreadOnly }" />
          <span>只看未读</span>
        </button>
        <span class="muted">共 {{ total }} 条 · 本页未读 {{ unreadInList }} 条</span>
      </div>
    </div>

    <div class="card msg-card">
      <div v-if="list.length" class="msg-list">
        <article
          v-for="item in list"
          :key="item.id"
          class="msg-row"
          :class="{ 'is-unread': !item.read }"
          role="button"
          tabindex="0"
          @click="openMessage(item)"
          @keydown.enter="openMessage(item)"
        >
          <span class="msg-icon" :class="`is-${TONE[item.type]}`">
            <PortalIcon :name="ICON[item.type]" :size="16" />
            <i v-if="!item.read" class="msg-unread" />
          </span>
          <div class="msg-body">
            <div class="msg-top">
              <Tag class="tag" :class="`tag-${TONE[item.type]}`">{{ item.type }}</Tag>
              <h3 class="msg-title">{{ item.title }}</h3>
              <span class="msg-time num">{{ item.createdAt }}</span>
            </div>
            <p class="msg-content">{{ item.content }}</p>
          </div>
          <span v-if="item.link" class="msg-go">
            查看 <PortalIcon name="arrowRight" :size="14" />
          </span>
        </article>
      </div>

      <Empty v-else-if="!loading" :styles="{ image: { display: 'none' } }">
        <template #description>
          <span class="empty-icon"><PortalIcon name="bell" :size="24" /></span>
          <p class="empty-text">{{ unreadOnly ? '没有未读消息' : '暂无消息' }}</p>
          <p class="muted">新的系统通知与待办提醒会在这里集中展示</p>
        </template>
      </Empty>
      <p v-else class="loading-text">消息加载中…</p>

      <div v-if="total > 0" class="pager">
        <Pagination
          :current="page"
          :page-size="size"
          :total="total"
          :page-size-options="[10, 20, 50]"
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
.unread-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 30px;
  padding: 0 12px;
  border-radius: var(--r-pill);
  background: var(--brand-50);
  border: 1px solid var(--brand-100);
  color: var(--brand-700);
  font-size: 13px;
  font-weight: 600;
}
.unread-pill strong {
  font-size: 14px;
}
/* 「全部已读」：antd 小按钮对齐源的 btn-plain/btn-sm（30px 高、12px 内边距） */
.read-all-btn {
  height: 30px;
  padding: 0 12px;
  gap: 6px;
  border-radius: 6px;
  font-size: 12px;
  color: var(--ink-2);
}
.read-all-btn:hover:not(:disabled) {
  color: var(--ink-1);
  border-color: var(--ink-4);
  background: var(--surface-2);
}
.filter-card {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 16px;
}
.filter-right {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-left: auto;
  font-size: 13px;
}
.switch-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-2);
}
.msg-card {
  margin-top: 14px;
  overflow: hidden;
}
.msg-list {
  display: flex;
  flex-direction: column;
}
.msg-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--line-soft);
  cursor: pointer;
  transition: background 0.16s ease;
}
.msg-row:last-child {
  border-bottom: 0;
}
.msg-row:hover {
  background: linear-gradient(90deg, #f4f9ff, #fbfdff);
}
.msg-row:focus-visible {
  outline: 2px solid var(--brand-300);
  outline-offset: -2px;
}
.msg-icon {
  position: relative;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 10px;
  border: 1px solid transparent;
}
.msg-icon.is-blue {
  color: var(--brand-600);
  background: var(--brand-50);
  border-color: #e3ecfd;
}
.msg-icon.is-house {
  color: var(--house);
  background: var(--house-soft);
  border-color: #f4e6cb;
}
.msg-icon.is-green {
  color: var(--works);
  background: var(--works-soft);
  border-color: #d8efe4;
}
.msg-icon.is-violet {
  color: var(--violet);
  background: var(--violet-soft);
  border-color: #e5e1fb;
}
.msg-unread {
  position: absolute;
  top: -2px;
  right: -2px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--danger);
  box-shadow: 0 0 0 2px #fff;
}
.msg-body {
  flex: 1;
  min-width: 0;
}
.msg-top {
  display: flex;
  align-items: center;
  gap: 8px;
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
.msg-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  font-weight: 600;
  color: var(--ink-2);
}
.msg-row.is-unread .msg-title {
  font-weight: 700;
  color: var(--ink-1);
}
.msg-time {
  flex: none;
  font-size: 12px;
  color: var(--ink-4);
}
.msg-content {
  margin-top: 5px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--ink-3);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.msg-row.is-unread .msg-content {
  color: var(--ink-2);
}
.msg-go {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-top: 10px;
  flex: none;
  font-size: 12px;
  color: var(--brand-600);
  opacity: 0;
  transition: opacity 0.16s ease;
}
.msg-row:hover .msg-go {
  opacity: 1;
}
.loading-text {
  padding: 40px;
  text-align: center;
  color: var(--ink-3);
}
/* 空态：复用门户 empty 三段结构（icon 圆底 + 主文案 + 提示） */
.empty-icon {
  margin: 0 auto;
}
.pager :deep(.ant-pagination) {
  width: 100%;
}
.pager :deep(.ant-pagination-total-text) {
  margin-right: auto;
  font-size: var(--fs-sm);
  color: var(--ink-3);
}
</style>
