import { defHttp } from '@jeesite/core/utils/http/axios';
import { useGlobSetting } from '@jeesite/core/hooks/setting';

const { adminPath } = useGlobSetting();

export interface PortalRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  params?: Record<string, unknown>;
  body?: Record<string, unknown>;
}

/**
 * 门户业务请求：统一走 `{adminPath}/portal` 下的接口。
 * mock 不在本文件出现——`defHttp` 会把前缀拼成 `/js/a/portal/...`，
 * 由 `portal/mock/adapter.ts` 在 axios adapter 层接管。
 *
 * 显式声明 JSON 请求头：`defHttp` 默认 form-urlencoded，会把 data 序列化成
 * `a=1&b=2` 字符串，adapter 拿到的就不是对象了。
 */
export async function portalRequest<T>(
  path: string,
  options: PortalRequestOptions = {},
): Promise<T> {
  const config = {
    url: `${adminPath}/portal${path}`,
    params: options.params,
    data: options.body,
    headers: { 'content-type': 'application/json;charset=UTF-8' },
  };
  switch (options.method ?? 'GET') {
    case 'POST':
      return defHttp.post<T>(config);
    case 'PUT':
      return defHttp.put<T>(config);
    case 'DELETE':
      return defHttp.delete<T>(config);
    default:
      return defHttp.get<T>(config);
  }
}
