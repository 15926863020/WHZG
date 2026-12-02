/**
 * Copyright (c) 2013-Now https://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author ThinkGem
 */
import 'virtual:uno.css';
import 'antdv-next/dist/reset.css';
import '@jeesite/core/design/index.less';
import '@jeesite/core/portal/styles/index.css';

import App from './App.vue';
import { createApp } from 'vue';
import { isDevMode } from '@jeesite/core/utils/env';
import { registerGlobComp } from '@jeesite/core/components/registerGlobComp';
import { initAppConfigStore } from '@jeesite/core/logics/initAppConfig';
import { setupErrorHandle } from '@jeesite/core/logics/error-handle';
import { setupGlobDirectives } from '@jeesite/core/directives';
import { setupI18n } from '@jeesite/core/locales/setupI18n';
import { setupRouter, router } from '@jeesite/core/router';
import { setupRouterGuard } from '@jeesite/core/router/guard';
import { setupStore } from '@jeesite/core/store';
import { defHttp } from '@jeesite/core/utils/http/axios';
import { mockAdapter } from '@jeesite/core/portal/mock/adapter';

// 门户接口走 mock（登录、用户信息、菜单与 /a/portal 业务接口全部在此拦截，不访问网关）
if (import.meta.env.VITE_USE_MOCK === 'true') {
  defHttp.getAxios().defaults.adapter = mockAdapter;
}

async function bootstrap() {
  const app = createApp(App);

  // 状态管理
  setupStore(app);

  // 系统配置初始化（主题、布局等）
  initAppConfigStore();

  // 全局组件注册（仅 Input 和 Button，体积小）
  registerGlobComp(app);

  // 国际化配置（await 确保首屏文案正确渲染）
  await setupI18n(app);

  // 路由配置
  setupRouter(app);

  // 路由守卫（权限控制等）
  setupRouterGuard(router);

  // 全局指令（权限、加载等）
  setupGlobDirectives(app);

  // 全局错误处理
  setupErrorHandle(app);

  // 先挂载应用，让用户尽快看到页面
  app.mount('#app');
}

bootstrap().then();
