<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { Tag } from 'antdv-next';
import { fetchProfile } from '@jeesite/core/portal/api/auth';
import { useUserStore } from '@jeesite/core/store/modules/user';
import type { UserInfo as PortalUserInfo } from '@jeesite/core/portal/types/domain';
import type { UserInfo as BaseUserInfo } from '@jeesite/types/store';

const userStore = useUserStore();

/** 基座登录态（userCode / loginCode / userName / roleList）→ 门户资料字段，仅作接口失败时的兜底 */
const fallback = computed<PortalUserInfo | null>(() => {
  const base = (userStore.getUserInfo ?? {}) as BaseUserInfo;
  if (!base.userCode && !base.userName) return null;
  const firstRole = (base.roleList?.[0] ?? null) as { roleName?: string } | null;
  return {
    id: String(base.userCode ?? ''),
    account: base.loginCode ? String(base.loginCode) : '—',
    name: base.userName || '—',
    role: 'user',
    roleName: firstRole?.roleName ?? '—',
    orgId: '',
    orgName: '',
    dataScope: 'city',
    districtCode: '',
    districtName: '',
    title: '',
    companyName: '',
    deptName: '',
  };
});

const profile = ref<PortalUserInfo | null>(null);

const info = computed(() => profile.value ?? fallback.value);
const initial = computed(() => (info.value?.name ?? '用').slice(0, 1));
/** 身份副标：部门 · 岗位 */
const identity = computed(() => {
  const dept = info.value?.deptName || info.value?.orgName;
  const post = info.value?.title;
  return [dept, post].filter(Boolean).join(' · ') || '—';
});

onMounted(async () => {
  const base = (userStore.getUserInfo ?? {}) as BaseUserInfo;
  const id = String(base.userCode ?? '');
  if (!id) return;
  try {
    /* 会话缓存可能是旧结构，以主数据最新资料回显 */
    profile.value = await fetchProfile(id);
  } catch {
    /* 接口不可用时回退基座登录态，页面不空白 */
    profile.value = null;
  }
});
</script>

<template>
  <div class="page portal-scope">
    <section class="card">
      <header class="pf-hero">
        <span class="avatar-xl">{{ initial }}</span>
        <div class="pf-id">
          <h2 class="pf-name">{{ info?.name ?? '—' }}</h2>
          <div class="pf-meta">
            <Tag class="tag tag-blue">{{ info?.roleName ?? '—' }}</Tag>
            <span class="pf-sub">{{ identity }}</span>
          </div>
        </div>
      </header>

      <div class="card-body">
        <div class="dl dl--3">
          <div class="dl-row"><span class="k">姓名</span><span class="v">{{ info?.name ?? '—' }}</span></div>
          <div class="dl-row"><span class="k">登录账号</span><span class="v">{{ info?.account ?? '—' }}</span></div>
          <div class="dl-row">
            <span class="k">所属单位</span>
            <span class="v">{{ info?.companyName ?? info?.orgName ?? '—' }}</span>
          </div>
          <div class="dl-row">
            <span class="k">部门</span>
            <span class="v">{{ info?.deptName ?? info?.orgName ?? '—' }}</span>
          </div>
          <div class="dl-row"><span class="k">岗位</span><span class="v">{{ info?.title ?? '—' }}</span></div>
          <div class="dl-row"><span class="k">角色</span><span class="v">{{ info?.roleName ?? '—' }}</span></div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.pf-hero {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px 20px;
  background: linear-gradient(120deg, rgba(232, 242, 255, 0.9), rgba(247, 251, 255, 0.4));
  border-bottom: 1px solid var(--line-soft);
}
.avatar-xl {
  display: grid;
  place-items: center;
  flex: none;
  width: 60px;
  height: 60px;
  border-radius: 16px;
  font-size: 22px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(150deg, #6fa3f5, #2a6be8);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45);
}
.pf-id {
  min-width: 0;
}
.pf-name {
  font-size: 18px;
  font-weight: 600;
  color: var(--ink-1);
}
.pf-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 10px;
  margin-top: 8px;
}
/* 角色标签：复用门户胶囊样式（antd Tag 只负责结构与语义） */
.tag {
  height: 22px;
  padding: 0 8px;
  margin: 0;
  border-radius: 6px;
  line-height: 1;
  font-size: var(--fs-xs);
  font-weight: 500;
}
.pf-sub {
  font-size: 12.5px;
  color: var(--ink-3);
}
/* 所属单位名称较长，允许换行显示 */
.dl-row .v {
  white-space: normal;
}
@media (max-width: 900px) {
  .dl--3 {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
