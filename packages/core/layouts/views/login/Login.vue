<template>
  <div class="jeesite-login login-bg relative h-full w-full bg-light-400 px-4">
    <div class="relative mx-auto h-full py-2 container">
      <div class="h-full flex">
        <div class="h-full w-full flex flex-col overflow-y-auto overflow-x-hidden py-5 lg:my-0 lg:h-auto lg:py-0">
          <div class="jeesite-login-form login-card enter-x relative mx-auto my-auto">
            <div class="logo">
              <img src="../../../../assets/images/logoIcon.png" alt="" />
              <span>{{ title }}</span>
            </div>
            <div class="login-head">
              <h2>欢迎登录</h2>
              <p>数字住更综合管理平台 · 政务内部应用</p>
            </div>
            <!-- 一期只开账号登录：手机验证码登录关闭时直接渲染表单，不留单个页签的空壳 -->
            <template v-if="!SHOW_MOBILE_LOGIN">
              <LoginForm v-if="getShow" @demo-mode="demoMode = $event" />
            </template>
            <Tabs v-else-if="getShow" :activeKey="getLoginState as unknown as string" @change="handleChange">
              <TabPane :key="LoginStateEnum.LOGIN" :tab="t('sys.login.signInFormTitle')">
                <LoginForm @demo-mode="demoMode = $event" />
              </TabPane>
              <TabPane :key="LoginStateEnum.MOBILE" :tab="t('sys.login.mobileSignInFormTitle')">
                <MobileForm :demoMode="demoMode" />
              </TabPane>
            </Tabs>
            <ForgetPasswordForm :demoMode="demoMode" />
            <RegisterForm v-if="SHOW_REGISTER" :demoMode="demoMode" />
          </div>
        </div>
      </div>
    </div>
    <div class="jeesite-login-footer">
      <p>为达到最佳体验效果，建议您使用谷歌浏览器或360浏览器极速模式</p>
      <p>主办单位：武汉市住房和城市更新局</p>
    </div>
  </div>
</template>
<script lang="ts" setup>
  import { computed, ref, unref } from 'vue';
  import { createAsyncComponent } from '@jeesite/core/utils/factory/createAsyncComponent';
  import { useGlobSetting } from '@jeesite/core/hooks/setting';
  import { Tabs, TabPane } from 'antdv-next';
  import { useI18n } from '@jeesite/core/hooks/web/useI18n';
  import { SHOW_MOBILE_LOGIN, SHOW_REGISTER } from '@jeesite/core/portal/loginConfig';
  import { LoginStateEnum, useLoginState } from './useLogin';

  const LoginForm = createAsyncComponent(() => import('./LoginForm.vue'), { loading: true });
  const MobileForm = createAsyncComponent(() => import('./MobileForm.vue'));
  const ForgetPasswordForm = createAsyncComponent(() => import('./ForgetPasswordForm.vue'));
  const RegisterForm = createAsyncComponent(() => import('./RegisterForm.vue'));

  const { t } = useI18n();
  const { getLoginState, setLoginState } = useLoginState();

  const getShow = computed(() => {
    const lse = unref(getLoginState);
    return lse === LoginStateEnum.LOGIN || lse === LoginStateEnum.MOBILE;
  });

  function handleChange(key: any) {
    setLoginState(key);
  }

  /* import { onMounted } from 'vue';
  import { useMessage } from '@jeesite/core/hooks/web/useMessage';
  const { createConfirm } = useMessage();
  onMounted(() => {
    if (!import.meta.env.DEV) {
      createConfirm({
        content: [
          '<div onclick="window.open(\'https://gitee.com/thinkgem/jeesite-vue\')">',
          '进入 <strong style="color: #FF0036;">JeeSite Vue</strong> 源码仓库页面，',
          '点右上角 <strong style="color: #FF0036;">Star</strong> 加星关注',
          '</div>',
        ].join(''),
        width: 480,
        iconType: 'info',
        maskClosable: false,
        cancelText: '我已 Star',
        okText: '带我去 Star',
        onOk: () => {
          window.open('https://gitee.com/thinkgem/jeesite-vue');
        },
      });
    }
  }); */

  defineProps({
    sessionTimeout: {
      type: Boolean,
    },
  });

  const globSetting = useGlobSetting();
  const title = computed(() => globSetting?.title ?? '');
  const demoMode = ref(false);
</script>
<style lang="less">
  @import '@jeesite/core/portal/styles/login.css';

  @logo-prefix-cls: ~'jeesite-app-logo';
  @countdown-prefix-cls: ~'jeesite-countdown-input';
  @dark-bg: #293146;

  .jeesite-login {
    min-height: 100%;
    overflow: hidden;
    //background-color: #f2fafd;
    background: url('@jeesite/assets/images/login-bg.jpg') no-repeat center center fixed;
    background-attachment: fixed;
    background-size: cover;
    .logo {
      width: 100%;
      max-width: 520px;
      display: flex;
      align-items: center;
      text-align: center;
      justify-content: center;
      position: absolute;
      top: -40%;
      left: 50%;
      transform: translateX(-50%);
      > img {
        margin-right: .6vw;
        width: 2.6vw;
        min-width: 28px;
      }
      span{
        font-weight: bold;
        font-size: 4vh;
        color: #1f2d3d;
      }
    }
    &-form {
      width: 520px;
      max-width: 100%;
      transform: translateY(-8px);
      margin: auto;
      padding: 20px 40px 22px;
      background-color: #fff;
      box-shadow: 0 2px 12px rgb(0 0 0 / 8%);
      border-radius: 8px;

      @media (max-width: @screen-md) {
        padding: 16px 20px 18px;
      }

      .ant-form-item {
        margin-bottom: 16px;
      }

      .ant-tabs {
        &-nav {
          margin-bottom: 10px;
          border-bottom: 1px solid #e8e8e8;

          &::before {
            border-bottom: 0;
          }
        }

        &-tab {
          padding: 0 4px 8px;
          margin-right: 28px !important;

          .ant-tabs-tab-btn {
            font-size: 15px;
            color: #595959;
          }

          &-active {
            color: var(--primary-color);

            .ant-tabs-tab-btn {
              color: var(--primary-color);
              font-weight: 600;
            }
          }
        }

        &-ink {
          background-color: var(--primary-color) !important;
          height: 2px;
        }
      }
    }

    &-title {
      margin-bottom: 16px;
      color: #1f1f1f;
      font-weight: 700;
      font-size: 18px;
      text-align: center;
    }

    &-btn.ant-btn.ant-btn-primary {
      height: 40px;
      font-size: 15px;
      background-color: var(--primary-color);
      border-color: var(--primary-color);

      &:hover,
      &:focus,
      &:active {
        background-color: var(--ant-color-primary-hover, var(--primary-color));
        border-color: var(--ant-color-primary-hover, var(--primary-color));
      }
    }

    &-links {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 4px;

      .ant-btn-link {
        color: var(--primary-color);
        font-size: 14px;

        &:hover {
          color: var(--ant-color-primary-hover, var(--primary-color));
        }
      }
    }

    &-footer {
      position: absolute;
      right: 0;
      bottom: 12px;
      left: 0;
      color: #333;
      font-size: 12px;
      line-height: 20px;
      text-align: center;

      p {
        margin: 0;
      }
    }

    .@{logo-prefix-cls} {
      // position: absolute;
      // top: 12px;
      // height: 30px;

      &.logo {
        margin-top: -110px;
        padding-bottom: 80px;
      }

      &__title {
        font-size: 18px;
      }

      img {
        width: 32px;
      }
    }

    .container {
      max-width: 1280px;

      .@{logo-prefix-cls} {
        display: flex;
        width: 60%;
        height: 80px;

        &__title {
          font-size: 28px;
          color: #eee;
        }

        img {
          width: 48px;
        }
      }
    }

    &-sign-in-way {
      .anticon,
      .iconfont {
        font-size: 28px;
        color: #888;
        cursor: pointer;

        &:hover {
          color: @primary-color;
        }
      }
    }

    input:not([type='checkbox']) {
      min-width: 360px;

      @media (max-width: @screen-xl) {
        min-width: 320px;
      }

      @media (max-width: @screen-lg) {
        min-width: 260px;
      }

      @media (max-width: @screen-md) {
        min-width: 240px;
      }

      @media (max-width: @screen-sm) {
        min-width: 160px;
      }
    }

    .valid-code input {
      min-width: auto;
    }

    .@{countdown-prefix-cls} input {
      min-width: unset;
    }

    .ant-divider-inner-text {
      font-size: 14px;
      color: @text-color-secondary;
    }

    .ant-btn {
      border-radius: 4px;
    }
  }
</style>
