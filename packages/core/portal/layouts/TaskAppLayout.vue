<template>
  <div class="task-shell portal-scope">
    <header class="tk-head">
      <PortalLogo size="sm" :show-title="false" :show-text="false" />
      <i class="tk-div" />
      <div class="tk-title">
        <b>任务清单</b>
      </div>

      <nav class="tk-menu" aria-label="任务清单菜单">
        <RouterLink
          v-for="tab in TASK_TABS"
          :key="tab.key"
          :to="tab.path"
          class="tk-item"
          :class="{ 'is-active': activeKey === tab.key }"
        >
          <PortalIcon :name="tab.icon" :size="15" />
          <span>{{ tab.label }}</span>
        </RouterLink>
      </nav>

      <div class="tk-right">
        <RouterLink to="/workbench" class="tk-back">
          <PortalIcon name="arrowLeft" :size="13" /> 返回门户
        </RouterLink>
      </div>
    </header>

    <main class="tk-main">
      <PageLayout />
    </main>
  </div>
</template>

<script lang="ts" setup name="TaskAppLayout">
  /**
   * 任务清单模块的独立页签外壳。
   *
   * 由工作台快捷入口 `window.open` **新开浏览器页签**进入，页签内顶部菜单就是这个模块的
   * 四个功能页（任务清单 / 计划填报 / 进展填报 / 统计分析），不再套门户顶栏或后台侧边栏，
   * 观感上「一个页签 = 一个应用」；右侧保留「返回门户」，在当前页签内跳回工作台。
   *
   * 内容区仍用基座 `<PageLayout />`（RouterView + keep-alive），切菜单时表单态不丢。
   */
  import { computed } from 'vue';
  import { RouterLink, useRoute } from 'vue-router';
  import PageLayout from '@jeesite/core/layouts/page/index.vue';
  import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
  import PortalLogo from '@jeesite/core/portal/components/PortalLogo.vue';
  import { TASK_TABS } from '@jeesite/core/views/portal/tasklist/components/taskShared';

  const route = useRoute();

  /** 当前激活菜单：按路径前缀匹配，兼容后续加详情页 */
  const activeKey = computed(
    () => TASK_TABS.find((tab) => route.path === tab.path || route.path.startsWith(`${tab.path}/`))?.key ?? 'list',
  );
</script>

<style scoped>
.task-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-page);
}
.tk-head {
  position: sticky;
  top: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  gap: 12px;
  height: 60px;
  flex: none;
  padding: 0 20px;
  background: linear-gradient(180deg, #ffffff 0%, #fbfdff 100%);
  border-bottom: 1px solid var(--line);
  box-shadow: 0 6px 18px -16px rgba(16, 24, 40, 0.5);
}
.tk-div {
  width: 1px;
  height: 20px;
  background: var(--line);
}
.tk-title {
  display: flex;
  align-items: center;
  min-width: 0;
}
.tk-title b {
  font-size: 15px;
  font-weight: 600;
  color: var(--ink-1);
  letter-spacing: 0.2px;
  white-space: nowrap;
}
.tk-menu {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: 24px;
  overflow-x: auto;
}
.tk-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 60px;
  padding: 0 14px;
  font-size: 14px;
  font-weight: 500;
  color: var(--ink-3);
  white-space: nowrap;
  border-bottom: 2px solid transparent;
  transition:
    color 0.16s ease,
    border-color 0.16s ease;
}
.tk-item:hover {
  color: var(--ink-1);
}
.tk-item.is-active {
  color: var(--brand-700);
  font-weight: 600;
  border-bottom-color: var(--brand);
}
.tk-right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}
.tk-back {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 12px;
  border-radius: var(--r-pill);
  border: 1px solid var(--line);
  color: var(--ink-2);
  font-size: 12.5px;
  transition: all 0.16s ease;
}
.tk-back:hover {
  border-color: var(--brand-200);
  background: var(--brand-50);
  color: var(--brand-700);
}
.tk-main {
  flex: 1;
  width: 100%;
  max-width: var(--w-page);
  margin: 0 auto;
  min-width: 0;
}
</style>
