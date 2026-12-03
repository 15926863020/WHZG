<template>
  <div class="portal-scope portal-login">
    <header class="brand">
      <PortalLogo size="md" :show-title="false" sub="武汉市住房和城市更新局" />
    </header>

    <section class="hero">
      <h1>数字住更综合管理平台</h1>
      <ul class="feats">
        <li v-for="item in FEATS" :key="item.t">
          <span class="ic"><PortalIcon :name="item.i" :size="20" /></span>
          <div>
            <strong>{{ item.t }}</strong>
            <em>{{ item.d }}</em>
          </div>
        </li>
      </ul>
    </section>

    <section class="panel">
      <div class="panel-head">
        <h2>欢迎登录</h2>
        <p>数字住更综合管理平台 · 政务内部应用</p>
      </div>

      <div class="seg tabs3">
        <button
          v-for="item in TABS"
          :key="item.k"
          type="button"
          class="seg-item"
          :class="{ 'is-active': tab === item.k }"
          @click="switchTab(item.k)"
        >
          {{ item.n }}
        </button>
      </div>

      <!-- 账号登录 -->
      <form v-if="tab === 'account'" class="form" @submit.prevent="submitAccount">
        <label class="field" :class="{ 'is-err': accountErr.account }">
          <PortalIcon name="user" :size="17" />
          <input v-model.trim="accountForm.account" placeholder="请输入手机号 / 工号" autocomplete="username" />
        </label>
        <p v-if="accountErr.account" class="err">{{ accountErr.account }}</p>

        <label class="field" :class="{ 'is-err': accountErr.password }">
          <PortalIcon name="key" :size="17" />
          <input
            v-model="accountForm.password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="请输入密码"
            autocomplete="current-password"
          />
          <button
            type="button"
            class="eye"
            :aria-label="showPassword ? '隐藏密码' : '显示密码'"
            @click="showPassword = !showPassword"
          >
            <PortalIcon :name="showPassword ? 'eye' : 'eyeOff'" :size="17" />
          </button>
        </label>
        <p v-if="accountErr.password" class="err">{{ accountErr.password }}</p>

        <div class="row2">
          <label class="field grow" :class="{ 'is-err': accountErr.captcha }">
            <PortalIcon name="shield" :size="17" />
            <input v-model.trim="accountForm.captcha" maxlength="4" placeholder="请输入动态验证码" />
          </label>
          <PortalCaptcha ref="captchaRef" :w="104" :h="44" @change="captchaCode = $event" />
        </div>
        <p v-if="accountErr.captcha" class="err">{{ accountErr.captcha }}</p>

        <div class="opts">
          <label class="check">
            <input v-model="rememberAccount" type="checkbox" />
            <span>记住密码</span>
          </label>
          <Button type="link" class="link" @click="forgotOpen = true">忘记密码？</Button>
        </div>

        <Button type="primary" size="large" html-type="submit" block class="submit" :disabled="loading">
          {{ loading ? '正在校验身份…' : '登 录' }}
        </Button>
      </form>

      <!-- 短信登录 -->
      <form v-else class="form" @submit.prevent="submitSms">
        <label class="field" :class="{ 'is-err': smsErr.phone }">
          <PortalIcon name="phone" :size="17" />
          <input v-model.trim="smsForm.phone" maxlength="11" inputmode="numeric" placeholder="请输入政务手机号" />
          <span class="pre">+86</span>
        </label>
        <p v-if="smsErr.phone" class="err">{{ smsErr.phone }}</p>

        <label class="field" :class="{ 'is-err': smsErr.code }">
          <PortalIcon name="mail" :size="17" />
          <input v-model.trim="smsForm.code" maxlength="6" inputmode="numeric" placeholder="请输入 6 位短信验证码" />
          <Button class="code-btn" size="small" :disabled="smsCountdown > 0 || smsSending" @click="sendSms">
            {{ smsCountdown > 0 ? `${smsCountdown} 秒后重发` : smsSending ? '发送中…' : '获取验证码' }}
          </Button>
        </label>
        <p v-if="smsErr.code" class="err">{{ smsErr.code }}</p>
        <p v-if="smsTip" class="tip">{{ smsTip }}</p>

        <div class="opts">
          <label class="check">
            <input v-model="rememberPhone" type="checkbox" />
            <span>记住手机号</span>
          </label>
          <span class="muted">连续 5 次错误将锁定账号 30 分钟</span>
        </div>

        <Button type="primary" size="large" html-type="submit" block class="submit" :disabled="loading">
          {{ loading ? '正在校验身份…' : '登 录' }}
        </Button>
      </form>

      <div class="demo">
        <span>演示账号</span>
        <button v-for="item in demoAccounts" :key="item.account" type="button" class="chip" @click="fill(item)">
          {{ item.account }}<u>／{{ item.roleName }}</u>
        </button>
      </div>
    </section>

    <footer class="foot">
      <span>政务内网访问 · 建议使用 Chrome / Edge 最新版本浏览器</span>
    </footer>

    <!-- 找回密码 -->
    <Modal
      :open="forgotOpen"
      :width="440"
      :footer="null"
      centered
      wrap-class-name="forget-modal-wrap"
      @cancel="closeForgot"
    >
      <template #title>
        <div>
          <div class="fm-title">找回密码</div>
          <div class="fm-sub">通过绑定手机号验证身份后重置登录密码</div>
        </div>
      </template>

      <div v-if="forgotDone" class="fm-done">
        <PortalIcon name="check" :size="34" />
        <h3>密码已重置</h3>
        <p>请使用新密码登录，建议尽快在个人中心再次修改。</p>
        <Button type="primary" class="fm-btn-primary" @click="closeForgot">返回登录</Button>
      </div>

      <form v-else class="fm-stack" @submit.prevent="submitForgot">
        <div class="fm-cell">
          <label>绑定手机号<i>*</i></label>
          <input v-model.trim="forgotForm.phone" maxlength="11" placeholder="11 位手机号" />
        </div>
        <div class="fm-cell">
          <label>短信验证码<i>*</i></label>
          <div class="fm-with-btn">
            <input v-model.trim="forgotForm.code" maxlength="6" placeholder="6 位验证码" />
            <Button class="fm-btn-ghost" :disabled="forgotCountdown > 0" @click="sendForgotCode">
              {{ forgotCountdown > 0 ? `${forgotCountdown} 秒` : '获取验证码' }}
            </Button>
          </div>
        </div>
        <div class="fm-cell">
          <label>新密码<i>*</i></label>
          <input v-model="forgotForm.pwd" type="password" placeholder="8-16 位，含大小写字母与数字" />
        </div>
        <div class="fm-cell">
          <label>确认新密码<i>*</i></label>
          <input v-model="forgotForm.pwd2" type="password" placeholder="再次输入新密码" />
        </div>
        <p v-if="forgotErr" class="fm-err">{{ forgotErr }}</p>
      </form>

      <div v-if="!forgotDone" class="fm-btns">
        <Button class="fm-btn-plain" :auto-insert-space="false" @click="closeForgot">取消</Button>
        <Button type="primary" class="fm-btn-primary" @click="submitForgot">重置密码</Button>
      </div>
    </Modal>
  </div>
</template>

<script lang="ts" setup>
  /**
   * 门户登录页：内容与登录方式对齐源门户 views/login/LoginView.vue
   * （品牌位 + 平台能力说明 + 账号/短信双登录 + 动态验证码 + 记住账号 + 找回密码 + 演示账号）。
   * 登录动作仍走基座 userStore.login，由它签发会话、建动态路由并跳转 homePath。
   */
  import { onMounted, reactive, ref } from 'vue';
  import { Button, Modal, message } from 'antdv-next';
  import PortalCaptcha from '@jeesite/core/portal/components/PortalCaptcha.vue';
  import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
  import PortalLogo from '@jeesite/core/portal/components/PortalLogo.vue';
  import { fetchDemoAccounts, type DemoAccount } from '@jeesite/core/portal/api/auth';
  import { useUserStore } from '@jeesite/core/store/modules/user';
  import { userInfoApi } from '@jeesite/core/api/sys/login';

  defineProps({
    sessionTimeout: {
      type: Boolean,
    },
  });

  type TabKey = 'account' | 'sms';

  const TABS: { k: TabKey; n: string }[] = [
    { k: 'account', n: '账号登录' },
    { k: 'sms', n: '短信登录' },
  ];

  const FEATS = [
    { i: 'shield', t: '统一认证', d: '市·区两级账号，权限分级授权' },
    { i: 'grid', t: '统一入口', d: '5 类 14 个业务系统一处触达' },
    { i: 'layers', t: '统一数据视图', d: '武汉 13 区地图一屏看全局' },
    { i: 'spark', t: '统一智能能力', d: '政策问答、自然语言查数、数图联动' },
  ];

  const REMEMBER_KEY = 'whzg_remember';
  const REMEMBER_PHONE_KEY = 'whzg_remember_phone';
  const DEMO_SMS_CODE = '888888';
  const DEMO_PASSWORD = '123456';

  const userStore = useUserStore();

  const tab = ref<TabKey>('account');
  const loading = ref(false);
  const showPassword = ref(false);
  const demoAccounts = ref<DemoAccount[]>([]);

  const captchaRef = ref<InstanceType<typeof PortalCaptcha> | null>(null);
  const captchaCode = ref('');

  const accountForm = reactive({ account: '', password: '', captcha: '' });
  const accountErr = reactive({ account: '', password: '', captcha: '' });
  const rememberAccount = ref(false);

  const smsForm = reactive({ phone: '', code: '' });
  const smsErr = reactive({ phone: '', code: '' });
  const rememberPhone = ref(false);
  const smsSending = ref(false);
  const smsCountdown = ref(0);
  const smsTip = ref('');

  const forgotOpen = ref(false);
  const forgotDone = ref(false);
  const forgotErr = ref('');
  const forgotCountdown = ref(0);
  const forgotForm = reactive({ phone: '', code: '', pwd: '', pwd2: '' });

  function clearAccountErr() {
    accountErr.account = '';
    accountErr.password = '';
    accountErr.captcha = '';
  }

  function clearSmsErr() {
    smsErr.phone = '';
    smsErr.code = '';
  }

  function switchTab(key: TabKey) {
    tab.value = key;
    clearAccountErr();
    clearSmsErr();
  }

  function maskPhone(phone: string) {
    return `${phone.slice(0, 3)}****${phone.slice(7)}`;
  }

  function persistRemember() {
    if (rememberAccount.value) localStorage.setItem(REMEMBER_KEY, JSON.stringify({ account: accountForm.account }));
    else localStorage.removeItem(REMEMBER_KEY);

    if (rememberPhone.value) localStorage.setItem(REMEMBER_PHONE_KEY, smsForm.phone);
    else localStorage.removeItem(REMEMBER_PHONE_KEY);
  }

  /** 统一登录出口：基座 login 内部会建路由并按 homePath 跳转 */
  async function doLogin(username: string, password: string, validCode: string) {
    const res = await userStore.login({ username, password, validCode, rememberMe: false });
    if (res?.result !== 'true') {
      message.error(res?.message || '登录失败，请重试');
      return false;
    }
    persistRemember();
    return true;
  }

  async function submitAccount() {
    clearAccountErr();
    if (!accountForm.account) {
      accountErr.account = '请输入账号 / 工号';
      return;
    }
    if (!accountForm.password) {
      accountErr.password = '请输入密码';
      return;
    }
    if (!accountForm.captcha) {
      accountErr.captcha = '请输入动态验证码';
      return;
    }
    if (accountForm.captcha.toUpperCase() !== captchaCode.value.toUpperCase()) {
      accountForm.captcha = '';
      captchaRef.value?.refresh();
      accountErr.captcha = '验证码错误，请重新输入';
      return;
    }

    /* 演示账号校验：与源门户一致，非演示账号 / 密码不符直接提示，不发起登录请求。
       演示账号列表拉取失败时跳过本地校验，交给基座登录接口判断。 */
    if (demoAccounts.value.length) {
      const matched = demoAccounts.value.find((item) => item.account === accountForm.account);
      if (!matched) {
        accountErr.account = '该账号未开通门户权限，请使用下方演示账号';
        return;
      }
      if (matched.password !== accountForm.password) {
        accountForm.captcha = '';
        captchaRef.value?.refresh();
        accountErr.password = `账号或密码错误，演示密码为 ${DEMO_PASSWORD}`;
        return;
      }
    }

    loading.value = true;
    try {
      await doLogin(accountForm.account, accountForm.password, accountForm.captcha);
    } catch (err) {
      accountForm.captcha = '';
      captchaRef.value?.refresh();
      accountErr.password = err instanceof Error ? err.message : '登录失败，请重试';
    } finally {
      loading.value = false;
    }
  }

  async function sendSms() {
    clearSmsErr();
    if (!/^1[3-9]\d{9}$/.test(smsForm.phone)) {
      smsErr.phone = '请输入正确的 11 位手机号';
      return;
    }
    smsSending.value = true;
    await new Promise((resolve) => setTimeout(resolve, 420));
    smsSending.value = false;
    smsTip.value = `演示环境短信验证码为 ${DEMO_SMS_CODE}（已发送至 ${maskPhone(smsForm.phone)}）`;
    smsCountdown.value = 60;
    const timer = window.setInterval(() => {
      smsCountdown.value -= 1;
      if (smsCountdown.value <= 0) window.clearInterval(timer);
    }, 1000);
  }

  async function submitSms() {
    clearSmsErr();
    if (!/^1[3-9]\d{9}$/.test(smsForm.phone)) {
      smsErr.phone = '请输入正确的 11 位手机号';
      return;
    }
    if (!/^\d{6}$/.test(smsForm.code)) {
      smsErr.code = '请输入 6 位短信验证码';
      return;
    }
    if (smsForm.code !== DEMO_SMS_CODE) {
      smsErr.code = '验证码错误或已超时，请重新获取';
      return;
    }

    const matched = demoAccounts.value.find((item) => item.account === smsForm.phone);
    if (!matched) {
      smsErr.code = '该手机号未开通门户账号，请使用下方演示账号';
      return;
    }

    loading.value = true;
    try {
      await doLogin(matched.account, matched.password, '');
    } catch (err) {
      smsErr.code = err instanceof Error ? err.message : '登录失败，请重试';
    } finally {
      loading.value = false;
    }
  }

  function fill(item: DemoAccount) {
    switchTab('account');
    accountForm.account = item.account;
    accountForm.password = item.password;
    accountForm.captcha = captchaCode.value;
  }

  function resetForgot() {
    forgotDone.value = false;
    forgotErr.value = '';
    forgotForm.phone = '';
    forgotForm.code = '';
    forgotForm.pwd = '';
    forgotForm.pwd2 = '';
  }

  function closeForgot() {
    forgotOpen.value = false;
    resetForgot();
  }

  function sendForgotCode() {
    forgotErr.value = '';
    if (!/^1[3-9]\d{9}$/.test(forgotForm.phone)) {
      forgotErr.value = '请填写正确的 11 位手机号';
      return;
    }
    forgotCountdown.value = 60;
    const timer = window.setInterval(() => {
      forgotCountdown.value -= 1;
      if (forgotCountdown.value <= 0) window.clearInterval(timer);
    }, 1000);
  }

  function submitForgot() {
    forgotErr.value = '';
    if (!/^1[3-9]\d{9}$/.test(forgotForm.phone)) {
      forgotErr.value = '请填写正确的 11 位手机号';
      return;
    }
    if (!/^\d{6}$/.test(forgotForm.code)) {
      forgotErr.value = '请填写 6 位短信验证码';
      return;
    }
    if (forgotForm.code !== DEMO_SMS_CODE) {
      forgotErr.value = `验证码错误（演示验证码 ${DEMO_SMS_CODE}）`;
      return;
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,16}$/.test(forgotForm.pwd)) {
      forgotErr.value = '新密码需 8-16 位且含大小写字母与数字';
      return;
    }
    if (forgotForm.pwd !== forgotForm.pwd2) {
      forgotErr.value = '两次输入的新密码不一致';
      return;
    }
    forgotDone.value = true;
  }

  onMounted(async () => {
    /* 已登录（会话仍在）时直接进首页，与基座原登录页行为一致 */
    try {
      const res = await userInfoApi('none');
      if (res?.result === 'true') {
        await userStore.afterLoginAction(res, true);
        return;
      }
      userStore.initPageCache(res);
    } catch {
      /* 探测失败不影响登录，继续渲染表单 */
    }

    try {
      demoAccounts.value = await fetchDemoAccounts();
    } catch {
      demoAccounts.value = [];
    }

    const raw = localStorage.getItem(REMEMBER_KEY);
    if (raw) {
      try {
        const saved = JSON.parse(raw) as { account?: string };
        if (saved.account) {
          accountForm.account = saved.account;
          rememberAccount.value = true;
        }
      } catch {
        localStorage.removeItem(REMEMBER_KEY);
      }
    }

    const savedPhone = localStorage.getItem(REMEMBER_PHONE_KEY);
    if (savedPhone) {
      smsForm.phone = savedPhone;
      rememberPhone.value = true;
    }
  });
</script>

<style lang="less">
  @import '@jeesite/core/portal/styles/login.css';
</style>
