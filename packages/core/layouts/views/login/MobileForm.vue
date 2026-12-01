<template>
  <div v-if="getShow">
    <Form class="enter-x" :model="formData" :rules="getFormRules" ref="formRef">
      <div class="mb-4 text-center text-sm text-red" v-if="demoMode">
        Tip：演示系统未开放手机登录，请联系官方人员获取账号密码。
      </div>
      <FormItem name="mobile" class="enter-x">
        <Input
          v-model:value="formData.mobile"
          size="large"
          :placeholder="t('sys.login.mobilePlaceholder')"
          class="fix-auto-fill"
        />
      </FormItem>
      <FormItem name="validCode" class="enter-x valid-code">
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
      <FormItem name="loginValidCode" class="enter-x">
        <CountdownInput
          class="fix-auto-fill"
          size="large"
          v-model:value="formData.loginValidCode"
          :placeholder="t('sys.login.smsCode')"
          :sendCodeApi="handleSendCodeApi"
        />
      </FormItem>
      <FormItem v-if="userOptions.length > 0" name="selectLoginCode" class="enter-x">
        <Select
          showSearch
          :options="userOptions"
          v-model:value="formData.selectLoginCode"
          :placeholder="t('sys.login.userPlaceholder')"
          size="large"
        />
      </FormItem>
      <FormItem class="enter-x">
        <Button type="primary" size="large" block class="jeesite-login-btn" @click="handleLogin" :loading="loading">
          {{ t('sys.login.loginButton') }}
        </Button>
      </FormItem>
    </Form>
  </div>
</template>
<script lang="ts" setup>
  import { reactive, ref, computed, unref, shallowRef } from 'vue';
  import { Form, FormItem, Input, Button } from 'antdv-next';
  import { CountdownInput } from '@jeesite/core/components/CountDown';
  import { useI18n } from '@jeesite/core/hooks/web/useI18n';
  import { useLoginState, useFormRules, useFormValid, LoginStateEnum } from './useLogin';
  import { ValidCode } from '@jeesite/core/components/ValidCode';
  import { getLoginValidCode, loginByValidCode } from '@jeesite/core/api/sys/account';
  import { useMessage } from '@jeesite/core/hooks/web/useMessage';
  import { Select } from '@jeesite/core/components/Form';
  import { useUserStore } from '@jeesite/core/store/modules/user';

  defineProps({
    demoMode: { type: Boolean, default: false },
  });

  const { t } = useI18n();
  const { getLoginState } = useLoginState();
  const { showMessage, notification } = useMessage();
  const userStore = useUserStore();

  const formRef = shallowRef<InstanceType<typeof Form>>();
  const validCodeRef = ref();
  const loading = ref(false);
  const validCodeRefreshTime = ref(0);
  const userOptions = ref<Recordable[]>([]);

  const formData = reactive({
    mobile: '',
    validCode: '',
    loginValidCode: '',
    selectLoginCode: '',
  });

  const { getFormRules } = useFormRules(formData);
  const { validForm } = useFormValid(formRef);

  const getShow = computed(() => unref(getLoginState) === LoginStateEnum.MOBILE);

  async function handleSendCodeApi() {
    const data = await getLoginValidCode({
      mobile: formData.mobile,
      validCode: formData.validCode,
    });
    showMessage(data.message);
    if (data.result == 'true') {
      if (data.extMessage && data.userList) {
        showMessage(data.extMessage, 'warning');
        userOptions.value = data.userList.map((user) => ({
          label: user.userName + ' (' + user.loginCode + ')',
          value: user.loginCode,
        }));
      } else {
        userOptions.value = [];
      }
    } else {
      validCodeRefreshTime.value = new Date().getTime();
    }
    return data.result == 'true';
  }

  async function handleLogin() {
    try {
      const data = await validForm();
      if (!data) return;
      loading.value = true;
      const res = await loginByValidCode(data);
      if (res.result == 'true') {
        // 如果已经登录，根据业务需要，是否自动跳转到系统首页
        await userStore.afterLoginAction(res, true);
        notification.success({
          title: t('sys.login.loginSuccessTitle'),
          description: `${t('sys.login.loginSuccessDesc')}: ${res.user.userName}`,
          duration: 1,
        });
      } else {
        showMessage(res.message);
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
