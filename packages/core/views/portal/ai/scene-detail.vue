<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Empty } from 'antdv-next';
import AiLayout from './index.vue';
import { fetchAiCase } from '@jeesite/core/portal/api/ai';
import type { AiCase } from '@jeesite/core/portal/types/domain';

const route = useRoute();
const router = useRouter();

const item = ref<AiCase | null>(null);
const loading = ref(true);

async function load() {
  loading.value = true;
  try {
    item.value = await fetchAiCase(String(route.params.id));
  } catch {
    item.value = null;
  } finally {
    loading.value = false;
  }
}

onMounted(load);
</script>

<template>
  <AiLayout active="case">
    <div v-if="item" class="cas-dt">
      <button type="button" class="dt-back" @click="router.push('/ai/scenes')">← 返回场景案例</button>
      <h1>{{ item.title }}</h1>
      <div class="dt-meta">
        <span>· 业主单位：<b>{{ item.org }}</b></span>
        <span>· 发布时间：<b>{{ item.publish }}</b></span>
        <span>· 截止时间：<b>{{ item.deadline }}</b></span>
        <span>· 浏览量：<b>{{ item.views }}</b></span>
      </div>

      <div class="dt-sec"><i />基本信息</div>
      <table class="dt-tbl">
        <tbody>
          <tr>
            <th>场景类别</th>
            <td>{{ item.scene }}</td>
            <th>企业地址</th>
            <td>{{ item.addr }}</td>
          </tr>
          <tr>
            <th>建设基础</th>
            <td colspan="3">{{ item.base }}</td>
          </tr>
          <tr>
            <th>合作需求</th>
            <td colspan="3">{{ item.need }}</td>
          </tr>
          <tr>
            <th>拟合作方式</th>
            <td>{{ item.mode }}</td>
            <th>服务范围</th>
            <td>{{ item.scope }}</td>
          </tr>
          <tr>
            <th>联系人</th>
            <td>{{ item.contact }}</td>
            <th>联系方式</th>
            <td>{{ item.phone }}</td>
          </tr>
          <tr>
            <th>提供单位</th>
            <td colspan="3">{{ item.org }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <Empty v-else-if="!loading" class="ai-empty" :styles="{ image: { display: 'none' } }">
      <template #description>
        <span class="ai-empty-text">场景案例不存在，请返回列表重新选择</span>
      </template>
    </Empty>
  </AiLayout>
</template>

<style scoped>
.cas-dt {
  background: #fff;
  border: 1px solid #e7eff9;
  border-radius: 6px;
  padding: 6px 0 22px;
}
.dt-back {
  margin: 10px 0 0 20px;
  border: 0;
  background: transparent;
  color: #3a6fbb;
  font-size: 14px;
  cursor: pointer;
  padding: 4px 0;
}
.dt-back:hover {
  text-decoration: underline;
}
.cas-dt h1 {
  text-align: center;
  font-size: 22px;
  color: #16283c;
  margin: 8px 0 12px;
  font-weight: 700;
  padding: 0 24px;
}
.dt-meta {
  display: flex;
  justify-content: center;
  gap: 20px;
  flex-wrap: wrap;
  font-size: 14px;
  color: #6b7a8c;
  padding: 0 24px 16px;
  border-bottom: 1px solid #eef4fb;
}
.dt-meta b {
  color: #1f2c3d;
  font-weight: 600;
}
.dt-sec {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 18px 24px 12px;
  font-size: 15px;
  font-weight: 700;
  color: #1b2a3a;
}
.dt-sec i {
  width: 3px;
  height: 14px;
  background: #2a68cc;
  border-radius: 2px;
}
.dt-tbl {
  width: calc(100% - 48px);
  margin: 0 24px;
  border-collapse: collapse;
  font-size: 14px;
  table-layout: fixed;
}
.dt-tbl th {
  width: 110px;
  background: #f6f9fd;
  color: #5b6a7c;
  font-weight: 500;
  text-align: left;
  padding: 11px 13px;
  border: 1px solid #e9eff7;
  vertical-align: top;
}
.dt-tbl td {
  padding: 11px 13px;
  border: 1px solid #e9eff7;
  color: #22303f;
  line-height: 1.75;
  white-space: pre-wrap;
  word-break: break-word;
}
.ai-empty.ant-empty {
  margin: 0;
  background: #fff;
  border: 1px dashed #cbdeee;
  border-radius: 6px;
  padding: 40px 0;
}
.ai-empty-text {
  color: #93a3b5;
  font-size: 14px;
}
</style>
