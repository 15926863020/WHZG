<template>
  <div v-if="getShow">
    <!-- <div class="jeesite-login-title">{{ t('sys.login.signInFormTitle') }}</div> -->
    <Form class="enter-x" :model="formData" :rules="getFormRules" ref="formRef" @keypress.enter="handleLogin">
      <div class="mb-4 text-center text-sm text-red" v-if="demoMode">
        💡提示：当前您连接的后端服务，可能是
        <a class="!text-red" href="https://vue.jeesite.com" target="_blank"> vue.jeesite.com </a> <br />
        这是一个演示服务器，请进入文档：《
        <a
          class="!text-red"
          href="https://jeesite.com/docs/vue-install-deploy/#%E9%85%8D%E7%BD%AE%E5%90%8E%E7%AB%AF%E6%8E%A5%E5%8F%A3"
          target="_blank"
        >
          配置服务端接口
        </a>
        》
      </div>
      <FormItem name="account" class="enter-x">
        <Input
          v-model:value="formData.account"
          size="large"
          :placeholder="t('sys.login.loginAccountPlaceholder')"
          class="fix-auto-fill"
        />
      </FormItem>
      <FormItem name="password" class="enter-x">
        <InputPassword
          visibilityToggle
          size="large"
          v-model:value="formData.password"
          :placeholder="t('sys.login.loginPasswordPlaceholder')"
          autoComplete="off"
        />
      </FormItem>
      <FormItem v-if="validCodeRefreshTime" name="validCode" class="enter-x valid-code">
        <div class="flex items-center">
          <ValidCode
            ref="validCodeRef"
            class="flex-1"
            size="large"
            v-model:value="formData.validCode"
            :refreshTime="validCodeRefreshTime"
          />
          <a class="ml-3 whitespace-nowrap text-sm text-[#8b8b8b]" @click="handleRefreshValidCode">
            看不清,换一张
          </a>
        </div>
      </FormItem>

      <FormItem class="enter-x">
        <Button type="primary" size="large" block class="jeesite-login-btn" @click="handleLogin" :loading="loading">
          {{ t('sys.login.loginButton') }}
        </Button>
        <div class="jeesite-login-links">
          <Button type="link" size="small" class="!px-0" @click="setLoginState(LoginStateEnum.REGISTER)">
            {{ t('sys.login.registerButton') }}
          </Button>
          <Button type="link" size="small" class="!px-0" @click="setLoginState(LoginStateEnum.RESET_PASSWORD)">
            {{ t('sys.login.forgetPassword') }}
          </Button>
        </div>
      </FormItem>
    </Form>
  </div>
</template>
<script lang="ts" setup>
  import { reactive, ref, toRaw, unref, computed, onMounted, shallowRef } from 'vue';

  import { Form, FormItem, Input, Button, message } from 'antdv-next';

  import { useI18n } from '@jeesite/core/hooks/web/useI18n';
  import { useMessage } from '@jeesite/core/hooks/web/useMessage';

  import { useUserStore } from '@jeesite/core/store/modules/user';
  import { LoginStateEnum, useLoginState, useFormRules, useFormValid } from './useLogin';
  import { userInfoApi } from '@jeesite/core/api/sys/login';
  import { ValidCode } from '@jeesite/core/components/ValidCode';

  const InputPassword = Input.Password;
  const { t } = useI18n();
  const { showMessage, notification } = useMessage();
  const userStore = useUserStore();

  const { setLoginState, getLoginState } = useLoginState();

  const formRef = shallowRef<InstanceType<typeof Form>>();
  const validCodeRef = ref();
  const loading = ref(false);
  const validCodeRefreshTime = ref(0);
  const demoMode = ref(false);

  const emit = defineEmits(['demoMode', 'useCorpModel', 'loginCodeCorpUnique', 'corpOptions']);

  const formData = reactive({
    account: '',
    password: '',
    validCode: '',
  });

  const { getFormRules } = useFormRules(formData);
  const { validForm } = useFormValid(formRef);

  //onKeyStroke('Enter', handleLogin);

  const getShow = computed(() => unref(getLoginState) === LoginStateEnum.LOGIN);

  onMounted(async () => {
    setTimeout(() => message.destroy());
    try {
      const res = await userInfoApi('none');
      if (res.result == 'true') {
        // 如果已经登录，根据业务需要，是否自动跳转到系统首页
        await userStore.afterLoginAction(res, true);
        return;
      }
      userStore.initPageCache(res);
      demoMode.value = res.demoMode || false;
      emit('demoMode', demoMode.value);
      if (res.isValidCodeLogin) {
        validCodeRefreshTime.value = new Date().getTime();
      }
    } catch (error: any) {
      const err: string = error?.toString?.() ?? '';
      if (error?.code === 'ECONNABORTED' && err.indexOf('timeout of') !== -1) {
        showMessage(t('sys.api.apiTimeoutMessage'));
      } else if (err.indexOf('Network Error') !== -1) {
        showMessage(t('sys.api.networkExceptionMsg'));
      } else if (error?.code === 'ERR_BAD_RESPONSE') {
        showMessage(t('sys.api.apiRequestFailed'));
      }
      console.log(error);
    }
  });

  async function handleLogin() {
    try {
      const data = await validForm();
      if (!data) return;
      loading.value = true;
      const res = await userStore.login(
        toRaw({
          password: data.password,
          username: data.account,
          validCode: data.validCode,
          rememberMe: false,
        }),
      );
      if (res.isValidCodeLogin) {
        validCodeRefreshTime.value = new Date().getTime();
      }
      if (res.result === 'true') {
        notification.success({
          title: t('sys.login.loginSuccessTitle'),
          description: `${t('sys.login.loginSuccessDesc')}: ${res.user.userName}`,
          duration: 1,
        });
      }
    } catch (error: any) {
      const err: string = error?.toString?.() ?? '';
      if (error?.code === 'ECONNABORTED' && err.indexOf('timeout of') !== -1) {
        showMessage(t('sys.api.apiTimeoutMessage'));
      } else if (err.indexOf('Network Error') !== -1) {
        showMessage(t('sys.api.networkExceptionMsg'));
      } else if (error?.code === 'ERR_BAD_RESPONSE') {
        showMessage(t('sys.api.apiRequestFailed'));
      }
      console.log(error);
    } finally {
      loading.value = false;
    }
  }

  function handleRefreshValidCode() {
    validCodeRef.value?.refreshValidCodeImg();
  }
</script>
