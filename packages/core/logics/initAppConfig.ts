/**
 * Application configuration
 */
import type { ProjectConfig } from '@jeesite/types/config';

import { PROJ_CFG_KEY } from '@jeesite/core/enums/cacheEnum';
import projectSetting from '@jeesite/core/settings/projectSetting';
import { HEADER_PRESET_BG_COLOR_LIST } from '@jeesite/core/settings/designSetting';

import { updateHeaderBgColor, updateSidebarBgColor } from '@jeesite/core/logics/theme/updateBackground';
import { updateColorWeak } from '@jeesite/core/logics/theme/updateColorWeak';
import { updateGrayMode } from '@jeesite/core/logics/theme/updateGrayMode';
import { updateDarkTheme } from '@jeesite/core/logics/theme/dark';
import { changeTheme } from '@jeesite/core/logics/theme';

import { useAppStore } from '@jeesite/core/store/modules/app';
import { useLocaleStore } from '@jeesite/core/store/modules/locale';

import { getCommonStoragePrefix, getStorageShortName } from '@jeesite/core/utils/env';

import { primaryColor } from '@jeesite/vite/theme/themeConfig';
import { Persistent } from '@jeesite/core/utils/cache/persistent';
import { deepMerge } from '@jeesite/core/utils';
import { ThemeEnum } from '@jeesite/core/enums/appEnum';

// Initial project configuration
export function initAppConfigStore() {
  const localeStore = useLocaleStore();
  const appStore = useAppStore();
  let projCfg: ProjectConfig = Persistent.getLocal(PROJ_CFG_KEY) as ProjectConfig;
  projCfg = deepMerge(projectSetting, projCfg || {});
  const darkMode = appStore.getDarkMode;
  let {
    colorWeak,
    grayMode,
    themeColor,
    headerSetting: { bgColor: headerBgColor } = {},
    menuSetting: { bgColor } = {},
  } = projCfg;
  /**
   * 早期版本把后台顶栏写成纯白，并随 setProjectConfig 持久化到了本地缓存；
   * 只改默认配置对已经访问过的浏览器不生效。这里把缓存里的「白色」识别为
   * 旧默认值，强制回落到当前默认（主分支预设蓝 #1951be），并纠正缓存值。
   *
   * 注意：deepMerge 会原地修改第一个参数，上面 `deepMerge(projectSetting, projCfg)`
   * 之后 projectSetting 已被缓存值污染，所以默认值必须从不可变的预设常量取。
   */
  const defaultHeaderBg = HEADER_PRESET_BG_COLOR_LIST[0];
  if (headerBgColor && ['#fff', '#ffffff'].includes(headerBgColor.toLowerCase()) && defaultHeaderBg) {
    projCfg = deepMerge(projCfg, { headerSetting: { bgColor: defaultHeaderBg } });
    headerBgColor = defaultHeaderBg;
  }
  try {
    if (themeColor && themeColor !== primaryColor) {
      changeTheme(themeColor).then();
    }

    grayMode && updateGrayMode(grayMode);
    colorWeak && updateColorWeak(colorWeak);
  } catch (error) {
    console.log(error);
  }
  appStore.setProjectConfig(projCfg);

  // init dark mode
  updateDarkTheme(darkMode);
  if (darkMode === ThemeEnum.DARK) {
    updateHeaderBgColor();
    updateSidebarBgColor();
  } else {
    headerBgColor && updateHeaderBgColor(headerBgColor);
    bgColor && updateSidebarBgColor(bgColor);
  }
  // init store
  localeStore.initLocale();

  setTimeout(() => {
    clearObsoleteStorage();
  }, 16);
}

/**
 * As the version continues to iterate, there will be more and more cache keys stored in localStorage.
 * This method is used to delete useless keys
 */
export function clearObsoleteStorage() {
  const commonPrefix = getCommonStoragePrefix();
  const shortPrefix = getStorageShortName();

  [localStorage, sessionStorage].forEach((item: Storage) => {
    Object.keys(item).forEach((key) => {
      if (key && key.startsWith(commonPrefix) && !key.startsWith(shortPrefix)) {
        item.removeItem(key);
      }
    });
  });
}
