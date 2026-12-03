<template>
  <div class="portal-shell portal-scope">
    <header ref="headerRef" class="top">
      <div class="left-side">
        <div class="weather">
          <span class="weather-date num">{{ clockDate }}</span>
          <i class="weather-line" />
          <span class="weather-text">{{ weather.text }}</span>
          <span class="weather-temp num">{{ weather.temp }}</span>
        </div>
        <nav class="tabs tabs-l" aria-label="主导航">
          <component
            :is="item.external ? 'a' : RouterLink"
            v-for="item in leftNav"
            :key="item.path"
            :to="item.external ? undefined : item.path"
            :href="item.external || undefined"
            :target="item.external ? '_blank' : undefined"
            :rel="item.external ? 'noopener' : undefined"
            class="tab"
            :class="{ 'is-on': !item.external && isActive(item.path) }"
            @click="item.external ? onExternalClick($event, item.external) : undefined"
          >
            <PortalIcon :name="item.icon" :size="14" />
            <span>{{ item.title }}</span>
          </component>
        </nav>
      </div>

      <PortalBrandPlate />

      <div class="right-side">
        <nav class="tabs tabs-r" aria-label="扩展导航">
          <component
            :is="item.external ? 'a' : RouterLink"
            v-for="item in rightNav"
            :key="item.path"
            :to="item.external ? undefined : item.path"
            :href="item.external || undefined"
            :target="item.external ? '_blank' : undefined"
            :rel="item.external ? 'noopener' : undefined"
            class="tab"
            :class="{ 'is-on': !item.external && isActive(item.path) }"
            @click="item.external ? onExternalClick($event, item.external) : undefined"
          >
            <PortalIcon :name="item.icon" :size="14" />
            <span>{{ item.title }}</span>
          </component>
          <RouterLink v-if="hasAdminEntry" :to="adminEntryPath" class="tab tab-admin">
            <PortalIcon name="setting" :size="14" />
            <span>后台管理</span>
          </RouterLink>
        </nav>

        <div class="top-right">
          <div class="user-entry">
            <button type="button" class="user-btn" @click.stop="userMenuOpen = !userMenuOpen">
              <span v-if="deptName" class="user-dept">{{ deptName }}</span>
              <span class="avatar"><PortalIcon name="user" :size="17" /></span>
              <span class="user-meta">{{ userName }}</span>
              <PortalIcon name="more" :size="13" class="user-caret" />
            </button>

            <div v-if="userMenuOpen" class="user-menu">
              <div class="user-menu-head">
                <span class="avatar"><PortalIcon name="user" :size="17" /></span>
                <div class="user-menu-id">
                  <strong>{{ userName }}</strong>
                </div>
              </div>
              <button type="button" class="user-menu-item" @click="goProfile">
                <PortalIcon name="user" :size="15" /> 个人信息
              </button>
              <button type="button" class="user-menu-item" @click="openPassword">
                <PortalIcon name="key" :size="15" /> 修改密码
              </button>
              <button type="button" class="user-menu-item is-danger" @click="handleLogout">
                <PortalIcon name="lock" :size="15" /> 退出登录
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>

    <main class="portal-main">
      <iframe v-if="frameSrc" class="portal-frame" :src="frameSrc" :title="frameTitle" />
      <PageLayout v-else />
    </main>

    <!-- 修改密码 / 找回密码：与源门户顶栏用户菜单一致 -->
    <Modal
      :open="pwdOpen"
      :width="440"
      :footer="null"
      centered
      wrap-class-name="pwd-modal-wrap"
      @cancel="pwdOpen = false"
    >
      <template #title>
        <div>
          <div class="pm-title">{{ pwdMode === 'change' ? '修改密码' : '找回密码' }}</div>
          <div class="pm-sub">
            {{ pwdMode === 'change' ? '新密码需为 8-20 位，且同时包含字母与数字' : '通过手机短信验证码重置登录密码' }}
          </div>
        </div>
      </template>

      <div v-if="pwdMode === 'change'" class="pm-form">
        <div class="pm-item">
          <span class="pm-label">
            原密码
            <button type="button" class="pm-forgot" @click="switchMode('forgot')">忘记原密码？</button>
          </span>
          <Input.Password v-model:value="pwdForm.oldPassword" placeholder="请输入当前登录密码" />
        </div>
        <div class="pm-item">
          <span class="pm-label">新密码</span>
          <Input.Password v-model:value="pwdForm.newPassword" placeholder="8-20 位，含字母与数字" />
        </div>
        <div class="pm-item">
          <span class="pm-label">确认新密码</span>
          <Input.Password v-model:value="pwdForm.confirmPassword" placeholder="请再次输入新密码" />
        </div>
        <p v-if="pwdError" class="pm-error">{{ pwdError }}</p>
      </div>

      <div v-else class="pm-form">
        <p class="pm-tip">
          验证码将发送至 <b class="num">{{ account }}</b>，重置后请使用新密码登录
        </p>
        <div class="pm-code">
          <div class="pm-item">
            <span class="pm-label">短信验证码</span>
            <Input v-model:value="forgotForm.code" placeholder="6 位验证码" />
          </div>
          <Button class="pm-code-btn" :disabled="smsCountdown > 0" @click="sendSmsCode">
            {{ smsCountdown > 0 ? `${smsCountdown} 秒后重发` : '获取验证码' }}
          </Button>
        </div>
        <p v-if="smsTip" class="pm-sms-tip">{{ smsTip }}</p>
        <div class="pm-item">
          <span class="pm-label">新密码</span>
          <Input.Password v-model:value="forgotForm.newPassword" placeholder="8-20 位，含字母与数字" />
        </div>
        <div class="pm-item">
          <span class="pm-label">确认新密码</span>
          <Input.Password v-model:value="forgotForm.confirmPassword" placeholder="请再次输入新密码" />
        </div>
        <p v-if="pwdError" class="pm-error">{{ pwdError }}</p>
      </div>

      <div class="pm-btns">
        <template v-if="pwdMode === 'change'">
          <Button :auto-insert-space="false" @click="pwdOpen = false">取消</Button>
          <Button type="primary" :disabled="pwdSubmitting" @click="submitPassword">
            {{ pwdSubmitting ? '提交中…' : '确认修改' }}
          </Button>
        </template>
        <template v-else>
          <Button @click="switchMode('change')">返回修改密码</Button>
          <Button type="primary" :disabled="pwdSubmitting" @click="submitForgot">
            {{ pwdSubmitting ? '提交中…' : '重置密码' }}
          </Button>
        </template>
      </div>
    </Modal>
  </div>
</template>

<script lang="ts" setup name="PortalLayout">
  /**
   * 门户布局（用户端）：与源门户 layouts/PortalLayout.vue 一致的一体化顶栏。
   *
   * 仍然是 JeeSite 的布局：路由由 permission store 动态注册、内容区用基座的
   * `<PageLayout />`（RouterView + keep-alive + iframe）、用户态取 user store、
   * 菜单取 `getMenus()`（后端菜单路由）、改密走门户 mock 接口。
   * 只把「侧边栏 + 多页签」换成源门户的「顶栏 + 居中品牌板」，用户端与管理端因此在
   * 同一套框架下有两种外壳：用户端一体化顶栏、管理端保留基座默认布局。
   */
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
  import { RouterLink, useRoute, useRouter } from 'vue-router';
  import { Button, Input, Modal, message } from 'antdv-next';
  import PageLayout from '@jeesite/core/layouts/page/index.vue';
  import PortalBrandPlate from '@jeesite/core/portal/components/PortalBrandPlate.vue';
  import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
  import { PORTAL_ADMIN_PATH, PORTAL_NAV_CONFIG, topSegment } from '@jeesite/core/portal/navConfig';
  import { changePassword, fetchProfile, resetPassword } from '@jeesite/core/portal/api/auth';
  import { getMenus } from '@jeesite/core/router/menus';
  import type { Menu } from '@jeesite/core/router/types';
  import { useUserStore } from '@jeesite/core/store/modules/user';
  import type { UserInfo as PortalUserInfo } from '@jeesite/core/portal/types/domain';

  const route = useRoute();
  const router = useRouter();
  const userStore = useUserStore();

  /* ---------- 用户信息（部门名与数据范围决定顶栏分区） ---------- */
  const profile = ref<PortalUserInfo | null>(null);
  const userName = computed(() => profile.value?.name || userStore.getUserInfo?.userName || '未登录');
  const account = computed(() => profile.value?.account || (userStore.getUserInfo?.loginCode as string) || '');
  const deptName = computed(() => profile.value?.deptName || '局机关');

  /* ---------- 菜单：一律取 JeeSite 菜单路由，后端改了就跟着改 ---------- */
  const menuMap = ref<Map<string, Menu>>(new Map());

  function collectLeaves(nodes: Menu[], acc: Map<string, Menu>) {
    nodes.forEach((node) => {
      if (node.path && node.path.startsWith('/')) acc.set(node.path, node);
      if (node.children?.length) collectLeaves(node.children, acc);
    });
  }

  const navItems = computed(() =>
    PORTAL_NAV_CONFIG.filter((item) => menuMap.value.has(item.path)).map((item) => ({
      path: item.path,
      title: item.title,
      side: item.side,
      districtVisible: item.districtVisible ?? false,
      /** 门户自绘图标优先，不取后台菜单的 icon-* 口径 */
      icon: item.icon,
      /** 菜单是外链（meta.frameSrc）时按源门户做法新窗口打开，不在站内嵌 iframe */
      external: (menuMap.value.get(item.path)?.meta?.frameSrc as string) || '',
    })),
  );

  const isDistrict = computed(() => profile.value?.dataScope === 'district');

  const leftNav = computed(() =>
    navItems.value.filter((item) => item.side === 'left' && (!isDistrict.value || item.districtVisible)),
  );
  const rightNav = computed(() =>
    navItems.value.filter((item) => item.side === 'right' && (!isDistrict.value || item.districtVisible)),
  );

  /**
   * 后台分组的一级前缀：与主分支真实后端下发的 5 个菜单分组对齐
   * （组织管理 `/sys/org`、权限管理 `/sys/perm`、系统设置 `/sys/setting`、
   * 系统监控 `/sys/monitor`、消息推送 `/msg`），另有门户侧新增的
   * 门户管理 `/portalAdmin`，以及组内落到的 `/job`、`/state`。
   * 任一命中即视为拥有后台入口。
   */
  const ADMIN_PREFIXES = [PORTAL_ADMIN_PATH, '/msg', '/job', '/state', '/portalAdmin'];

  /**
   * 点「后台管理」落地的首个后台菜单。
   * 不再跳外链 `PORTAL_ADMIN_URL`：后台路由就在本应用内，站内直接进，
   * 因此取菜单里第一个命中后台前缀的路径（当前为 `/sys/org`，其 redirect 落到用户管理）。
   */
  const adminEntryPath = computed(() => {
    for (const key of menuMap.value.keys()) {
      if (ADMIN_PREFIXES.some((p) => key === p || key.startsWith(`${p}/`))) return key;
    }
    return '';
  });

  /** 菜单里存在任一带后台前缀的页面才显示后台管理 */
  const hasAdminEntry = computed(() => !!adminEntryPath.value);

  /* ---------- 外链页（如「一张图」）：直接铺 iframe ---------- */
  const frameSrc = computed(() => (route.meta.frameSrc as string) || '');
  const frameTitle = computed(() => (route.meta.title as string) || '外链页面');

  /* ---------- 顶栏高亮 ---------- */
  const activeTop = computed(() => topSegment(route.path));

  function isActive(path: string) {
    return activeTop.value === path;
  }

  /**
   * 外链菜单（如「一张图」）一律**新开标签页**。
   * `target="_blank"` 在部分内嵌预览 / 弹窗被拦截的环境里会静默失效，所以主动 `window.open`；
   * 拿不到窗口句柄时**不劫持当前窗口**（用户要求原页面保持不动），只提示放开弹窗。
   */
  function onExternalClick(event: MouseEvent, url: string) {
    // 右键、中键、带修饰键（新标签/新窗口）一律交给浏览器默认行为
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const win = window.open(url, '_blank');
    if (win) {
      try {
        win.opener = null;
      } catch {
        /* 跨域窗口不可写，忽略 */
      }
      event.preventDefault();
      return;
    }
    // 被拦截：保持门户当前页不动，提示原因
    event.preventDefault();
    message.warning('新窗口被浏览器拦截，请在地址栏允许本站弹出窗口后重试');
  }

  /* ---------- 日期与天气 ---------- */
  const now = ref(new Date());
  let clockTimer = 0;
  const pad = (value: number) => String(value).padStart(2, '0');
  const clockDate = computed(() => {
    const week = ['日', '一', '二', '三', '四', '五', '六'][now.value.getDay()];
    return `${now.value.getFullYear()}-${pad(now.value.getMonth() + 1)}-${pad(now.value.getDate())} 星期${week}`;
  });
  /** 演示环境天气取静态值，接入天气服务后替换 */
  const weather = { text: '多云', temp: '13~20℃' };

  /* ---------- 用户菜单 ---------- */
  const userMenuOpen = ref(false);
  const headerRef = ref<HTMLElement | null>(null);

  watch(
    () => route.path,
    () => {
      userMenuOpen.value = false;
    },
  );

  function onDocumentClick(event: MouseEvent) {
    if (headerRef.value?.contains(event.target as Node)) return;
    userMenuOpen.value = false;
  }

  function goProfile() {
    userMenuOpen.value = false;
    router.push('/profile');
  }

  async function handleLogout() {
    userMenuOpen.value = false;
    await userStore.logout(true);
  }

  /* ---------- 修改密码 / 找回密码 ---------- */
  const PWD_RULE = /^(?=.*[A-Za-z])(?=.*\d)\S{8,20}$/;
  /** 演示环境短信验证码，与登录页找回密码一致 */
  const DEMO_SMS_CODE = '888888';

  const pwdOpen = ref(false);
  const pwdMode = ref<'change' | 'forgot'>('change');
  const pwdSubmitting = ref(false);
  const pwdError = ref('');
  const pwdForm = ref({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const forgotForm = ref({ code: '', newPassword: '', confirmPassword: '' });
  const smsTip = ref('');
  const smsCountdown = ref(0);
  let smsTimer = 0;

  function openPassword() {
    userMenuOpen.value = false;
    pwdMode.value = 'change';
    pwdError.value = '';
    pwdForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' };
    forgotForm.value = { code: '', newPassword: '', confirmPassword: '' };
    smsTip.value = '';
    smsCountdown.value = 0;
    window.clearInterval(smsTimer);
    pwdOpen.value = true;
  }

  function switchMode(mode: 'change' | 'forgot') {
    pwdError.value = '';
    pwdMode.value = mode;
  }

  function sendSmsCode() {
    pwdError.value = '';
    smsCountdown.value = 60;
    smsTip.value = `演示环境短信验证码为 ${DEMO_SMS_CODE}`;
    window.clearInterval(smsTimer);
    smsTimer = window.setInterval(() => {
      smsCountdown.value -= 1;
      if (smsCountdown.value <= 0) window.clearInterval(smsTimer);
    }, 1000);
  }

  async function submitPassword() {
    const { oldPassword, newPassword, confirmPassword } = pwdForm.value;
    if (!oldPassword) {
      pwdError.value = '请输入原密码';
      return;
    }
    if (!PWD_RULE.test(newPassword)) {
      pwdError.value = '新密码需为 8-20 位，且同时包含字母与数字';
      return;
    }
    if (newPassword !== confirmPassword) {
      pwdError.value = '两次输入的新密码不一致';
      return;
    }
    pwdSubmitting.value = true;
    pwdError.value = '';
    try {
      await changePassword({ account: account.value, oldPassword, newPassword });
      pwdOpen.value = false;
      message.success('密码修改成功，下次登录请使用新密码');
    } catch (err) {
      pwdError.value = err instanceof Error ? err.message : '密码修改失败';
    } finally {
      pwdSubmitting.value = false;
    }
  }

  async function submitForgot() {
    const { code, newPassword, confirmPassword } = forgotForm.value;
    if (!/^\d{6}$/.test(code)) {
      pwdError.value = '请填写 6 位短信验证码';
      return;
    }
    if (!PWD_RULE.test(newPassword)) {
      pwdError.value = '新密码需为 8-20 位，且同时包含字母与数字';
      return;
    }
    if (newPassword !== confirmPassword) {
      pwdError.value = '两次输入的新密码不一致';
      return;
    }
    pwdSubmitting.value = true;
    pwdError.value = '';
    try {
      await resetPassword({ account: account.value, code, newPassword });
      pwdOpen.value = false;
      message.success('密码已重置，下次登录请使用新密码');
    } catch (err) {
      pwdError.value = err instanceof Error ? err.message : '密码重置失败';
    } finally {
      pwdSubmitting.value = false;
    }
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') pwdOpen.value = false;
  }

  onMounted(async () => {
    clockTimer = window.setInterval(() => (now.value = new Date()), 60_000);
    document.addEventListener('click', onDocumentClick);
    document.addEventListener('keydown', onKeydown);

    /* 菜单：JeeSite 动态菜单（mock 下由 /a/menuRoute 提供） */
    try {
      const menus = await getMenus();
      const acc: Map<string, Menu> = new Map();
      collectLeaves(menus ?? [], acc);
      /**
       * 「门户」分组在后台菜单里是 hideMenu（用户要求后台顶栏不出现「门户」），
       * 但它的页面仍要由本布局的顶栏渲染。从路由表把 4 个导航项补回来：
       * hideMenu 只影响菜单展示，不影响路由注册，所以这里一定能拿到。
       */
      const allRoutes = router.getRoutes();
      for (const item of PORTAL_NAV_CONFIG) {
        if (acc.has(item.path)) continue;
        const record = allRoutes.find((r) => r.path === item.path);
        if (record) acc.set(item.path, { path: item.path, meta: record.meta } as Menu);
      }
      menuMap.value = acc;
    } catch {
      menuMap.value = new Map();
    }

    /* 用户资料：部门名、数据范围（区级只看应用入口） */
    const userCode = String(userStore.getUserInfo?.userCode ?? '');
    if (userCode) {
      try {
        profile.value = await fetchProfile(userCode);
      } catch {
        profile.value = null;
      }
    }
  });

  onBeforeUnmount(() => {
    window.clearInterval(clockTimer);
    window.clearInterval(smsTimer);
    document.removeEventListener('click', onDocumentClick);
    document.removeEventListener('keydown', onKeydown);
  });
</script>

<style scoped>
.portal-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* ---------- 顶栏 ---------- */
.top {
  position: sticky;
  top: 0;
  z-index: 60;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1.12fr);
  align-items: center;
  height: var(--h-header);
  padding: 0 20px;
  background: linear-gradient(180deg, rgba(250, 252, 255, 0.94), rgba(246, 250, 255, 0.78));
  backdrop-filter: saturate(170%) blur(14px);
}
.top::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, #c9dcf6 16%, #c9dcf6 84%, transparent);
}

.tabs {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}
.left-side {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}
/* 左侧日期 + 天气 */
.weather {
  display: flex;
  align-items: center;
  gap: 7px;
  flex: none;
  font-size: 12px;
  white-space: nowrap;
}
.weather-date {
  color: var(--ink-2);
  letter-spacing: 0.2px;
}
.weather-line {
  width: 1px;
  height: 12px;
  background: #d7e4f6;
}
.weather-text {
  color: var(--ink-3);
}
.weather-temp {
  color: var(--ink-2);
}
.tabs-l {
  justify-content: flex-end;
  margin-left: auto;
  padding-right: 24px;
}
.tabs-r {
  justify-content: flex-start;
  padding-left: 24px;
  overflow: hidden;
}
.tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding: 0 13px;
  border-radius: 9px;
  font-size: 13px;
  color: var(--ink-2);
  white-space: nowrap;
  transition: color 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
}
.tab :deep(svg) {
  color: #7f9cc4;
  transition: color 0.18s ease;
}
.tab:hover {
  color: var(--ink-1);
  background: rgba(255, 255, 255, 0.9);
}
.tab:hover :deep(svg) {
  color: var(--brand-500);
}
.tab.is-on {
  color: #fff;
  background: linear-gradient(135deg, #3d7bf0, #2159d8);
  box-shadow: 0 8px 18px -8px rgba(33, 89, 216, 0.75);
}
.tab.is-on :deep(svg) {
  color: #fff;
}
.tab-admin {
  color: var(--ink-3);
}
.tab-admin::before {
  content: '';
  width: 1px;
  height: 14px;
  margin-right: 5px;
  background: #d7e4f6;
}
.tab-admin.is-on {
  color: #fff;
}
.tab-admin.is-on::before {
  background: rgba(255, 255, 255, 0.4);
}

/* 右半区：扩展菜单 + 工具区 */
.right-side {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.top-right {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: auto;
  flex: none;
}

.user-entry {
  position: relative;
  margin-left: 4px;
  padding-left: 10px;
  border-left: 1px solid #e2ebf8;
}
.user-btn {
  display: flex;
  align-items: center;
  gap: 7px;
  height: 36px;
  padding: 0 7px;
  border-radius: 10px;
  transition: background 0.16s ease;
}
.user-btn:hover {
  background: rgba(255, 255, 255, 0.92);
}
.avatar {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  flex: none;
  border-radius: 50%;
  color: #fff;
  background: linear-gradient(150deg, #6fa3f5, #2a6be8);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45);
}
.user-dept {
  flex: none;
  padding-right: 8px;
  margin-right: 1px;
  font-size: 11.5px;
  color: var(--ink-3);
  white-space: nowrap;
  border-right: 1px solid #e2ebf8;
}
.user-meta {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--ink-1);
  white-space: nowrap;
}
.user-caret {
  color: var(--ink-4);
  transform: rotate(90deg);
}

.user-menu {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  z-index: 70;
  width: 268px;
  padding: 6px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--surface);
  box-shadow: 0 24px 48px -18px rgba(15, 41, 74, 0.28);
}
.user-menu-head {
  display: flex;
  gap: 10px;
  padding: 12px 10px 14px;
  border-bottom: 1px solid var(--line-soft);
  margin-bottom: 6px;
}
.user-menu-id {
  min-width: 0;
}
.user-menu-head strong {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink-1);
}
.user-menu-item {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  height: 36px;
  padding: 0 10px;
  border-radius: 8px;
  font-size: 13px;
  color: var(--ink-2);
  text-align: left;
}
.user-menu-item:hover {
  color: var(--brand-700);
  background: var(--surface-3);
}
.user-menu-item.is-danger:hover {
  color: var(--danger);
  background: var(--danger-soft);
}

/* 改密弹窗（Modal 传送到 body，这里只保留内容区排版；容器样式见 login.css 同款处理） */
.pm-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.pm-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.pm-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-2);
}
.pm-forgot {
  font-size: 12px;
  font-weight: 500;
  color: var(--brand-600);
}
.pm-forgot:hover {
  color: var(--brand-700);
}
.pm-tip {
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--ink-3);
}
.pm-sms-tip {
  margin-top: -6px;
  font-size: 12px;
  color: var(--brand-600);
}
.pm-code {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 118px;
  gap: 10px;
  align-items: end;
}
.pm-code-btn {
  height: 32px;
}
.pm-error {
  font-size: 12px;
  color: var(--danger);
}
.pm-btns {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
}

.portal-main {
  flex: 1;
  width: 100%;
  max-width: var(--w-page);
  margin: 0 auto;
  min-width: 0;
}
/* 外链页（一张图）：整块内容区铺满，高度扣掉顶栏 */
.portal-frame {
  display: block;
  width: 100%;
  height: calc(100vh - var(--h-header));
  border: 0;
}

@media (min-width: 1700px) {
  .top {
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  }
}
@media (max-width: 1700px) {
  .weather-date {
    letter-spacing: 0;
  }
}
@media (max-width: 1500px) {
  .tab {
    padding: 0 11px;
  }
}
@media (max-width: 1360px) {
  .user-caret {
    display: none;
  }
  .user-btn {
    padding: 0 4px;
  }
  .weather {
    display: none;
  }
}
@media (max-width: 1400px) {
  .tabs-l,
  .tabs-r {
    padding-right: 12px;
    padding-left: 12px;
  }
  .tab {
    padding: 0 9px;
    gap: 5px;
    font-size: 12.5px;
  }
  .tab-admin::before {
    display: none;
  }
}
@media (max-width: 1120px) {
  .user-caret {
    display: none;
  }
  .tab span {
    display: none;
  }
  .tab {
    padding: 0 10px;
  }
  .tab-admin::before {
    display: none;
  }
}
@media (max-width: 860px) {
  .top {
    padding: 0 10px;
  }
}
</style>

<style>
/* 改密弹窗容器：Modal 传送到 body，scoped 选择器够不到，与登录页找回密码弹窗同一套处理方式 */
.pwd-modal-wrap .ant-modal-container {
  border-radius: 14px;
  padding: 0;
  overflow: hidden;
  box-shadow: 0 24px 56px -18px rgba(16, 24, 40, 0.28);
}
.pwd-modal-wrap .ant-modal-header {
  margin: 0;
  padding: 18px 20px 12px;
  border-bottom: 0;
}
.pwd-modal-wrap .ant-modal-body {
  padding: 0 20px 20px;
}
.pwd-modal-wrap .pm-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f294a;
}
.pwd-modal-wrap .pm-sub {
  margin-top: 4px;
  font-size: 12.5px;
  color: #6b7f9c;
}
</style>
