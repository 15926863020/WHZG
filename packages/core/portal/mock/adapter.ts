import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { mockRequest } from '@jeesite/core/portal/mock';
import { authMockHandlers } from '@jeesite/core/portal/mock/auth';

const PORTAL_PREFIX = '/a/portal';

/** '/js/a/portal/news?pageNum=1' → '/a/portal/news'，兼容前缀多次拼接 */
function normalize(url = '') {
  const i = url.indexOf('/a/');
  return i === -1 ? url : url.substring(i);
}

/**
 * 查询串解析：`defHttp` 的 beforeRequestHook 会把 params 序列化进 url 并清空
 * config.params，所以 query 只能从 url 上取。
 */
function parseQuery(url: string) {
  const index = url.indexOf('?');
  return index === -1 ? {} : Object.fromEntries(new URLSearchParams(url.substring(index)));
}

/** 请求体容错：正常是对象，被 form-urlencoded 化后是字符串 */
function parseBody(data: unknown) {
  if (!data) return {};
  if (typeof data === 'string') {
    try {
      return JSON.parse(data) as Record<string, unknown>;
    } catch {
      return Object.fromEntries(new URLSearchParams(data));
    }
  }
  return typeof data === 'object' ? (data as Record<string, unknown>) : {};
}

function respond(config: InternalAxiosRequestConfig, data: unknown): AxiosResponse {
  return { data, status: 200, statusText: 'OK', headers: {}, config, request: {} } as AxiosResponse;
}

export const mockAdapter: AxiosAdapter = async (config) => {
  const method = (config.method ?? 'get').toUpperCase();
  const fullUrl = normalize(config.url);
  const path = fullUrl.split('?')[0];

  if (path.startsWith(PORTAL_PREFIX)) {
    const data = await mockRequest(method, path.substring(PORTAL_PREFIX.length), {
      method,
      params: { ...parseQuery(fullUrl), ...((config.params ?? {}) as Record<string, unknown>) },
      body: parseBody(config.data),
    });
    // 兜底：任何 handler 返回空值都不得让响应体为 null（transformRequestHook 会解构响应体）
    return respond(config, data ?? { result: 'true', message: 'ok' });
  }

  const handler = authMockHandlers[`${method} ${path}`];
  if (handler) {
    return respond(config, handler(config));
  }

  // 外壳初始化接口：字典数据调用方按数组消费，其余（如 switchSkin）只需 result/message
  if (path.startsWith('/a/sys/dictData/')) {
    return respond(config, []);
  }
  if (path.startsWith('/a/switchSkin/')) {
    return respond(config, { result: 'true', message: 'ok' });
  }

  console.warn('[mock] 未登记的接口：', method, path);
  // 不能返回 null：transformRequestHook 会解构 `{ sessionid, result, message }` 而崩
  return respond(config, { result: 'true', message: 'ok' });
};
