<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import type { EChartsOption } from 'echarts';
import { Tag } from 'antdv-next';
import PortalChart from '@jeesite/core/portal/components/PortalChart.vue';
import PortalIcon from '@jeesite/core/portal/components/PortalIcon.vue';
import { fetchDashboard } from '@jeesite/core/portal/api/dashboard';
import { AXIS_LABEL_STYLE, CHART_COLORS, SPLIT_LINE_STYLE } from '@jeesite/core/portal/components/chartTheme';
import type { DashboardData } from '@jeesite/core/portal/types/domain';

const data = ref<DashboardData | null>(null);
const loading = ref(true);

onMounted(async () => {
  try {
    data.value = await fetchDashboard();
  } finally {
    loading.value = false;
  }
});

const rankList = computed(() =>
  [...(data.value?.rank ?? [])]
    .sort((a, b) => b.value - a.value)
    .slice(0, 10)
    .map((item, index) => ({ ...item, rank: index + 1 })),
);

const trendOption = computed<EChartsOption>(() => {
  const trend = data.value?.trend;
  if (!trend) return {};
  return {
    grid: { left: 4, right: 16, top: 44, bottom: 0, containLabel: true },
    tooltip: { trigger: 'axis' },
    legend: {
      top: 0,
      right: 0,
      icon: 'roundRect',
      itemWidth: 10,
      itemHeight: 10,
      textStyle: { color: '#3F5468', fontSize: 12 },
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: trend.months,
      axisLine: { lineStyle: { color: '#C6D3E7' } },
      axisTick: { show: false },
      axisLabel: AXIS_LABEL_STYLE,
    },
    yAxis: {
      type: 'value',
      axisLabel: AXIS_LABEL_STYLE,
      splitLine: SPLIT_LINE_STYLE,
    },
    series: [
      {
        name: '房屋交易',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 5,
        data: trend.deals,
        areaStyle: { opacity: 0.12 },
      },
      {
        name: '住房租赁',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 5,
        data: trend.rents,
        areaStyle: { opacity: 0.1 },
      },
      {
        name: '公租房在保',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 5,
        data: trend.security,
      },
    ],
  };
});

const structureOption = computed<EChartsOption>(() => {
  const list = data.value?.structure ?? [];
  return {
    tooltip: { trigger: 'item', formatter: '{b}<br/>{c}（{d}%）' },
    legend: {
      bottom: 0,
      left: 'center',
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      textStyle: { color: '#3F5468', fontSize: 12 },
    },
    series: [
      {
        type: 'pie',
        radius: ['44%', '66%'],
        center: ['50%', '44%'],
        itemStyle: { borderColor: '#fff', borderWidth: 2, borderRadius: 4 },
        label: { formatter: '{d}%', fontSize: 11, color: '#3F5468' },
        labelLine: { length: 6, length2: 6 },
        data: list.map((item, index) => ({
          ...item,
          itemStyle: { color: CHART_COLORS[index % CHART_COLORS.length] },
        })),
      },
    ],
  };
});

const urbanOption = computed<EChartsOption>(() => {
  const list = data.value?.urban ?? [];
  return {
    grid: { left: 4, right: 36, top: 8, bottom: 4, containLabel: true },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    xAxis: { type: 'value', axisLabel: AXIS_LABEL_STYLE, splitLine: SPLIT_LINE_STYLE },
    yAxis: {
      type: 'category',
      inverse: true,
      data: list.map((item) => item.name),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: AXIS_LABEL_STYLE,
    },
    series: [
      {
        type: 'bar',
        barWidth: 14,
        barCategoryGap: '46%',
        itemStyle: { borderRadius: [0, 7, 7, 0], color: '#4892FF' },
        label: { show: true, position: 'right', fontSize: 11, color: '#3F5468' },
        data: list.map((item) => item.value),
      },
    ],
  };
});

const worksOption = computed<EChartsOption>(() => {
  const list = data.value?.works ?? [];
  return {
    grid: { left: 4, right: 36, top: 8, bottom: 4, containLabel: true },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    xAxis: { type: 'value', axisLabel: AXIS_LABEL_STYLE, splitLine: SPLIT_LINE_STYLE },
    yAxis: {
      type: 'category',
      inverse: true,
      data: list.map((item) => item.name),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: AXIS_LABEL_STYLE,
    },
    series: [
      {
        type: 'bar',
        barWidth: 14,
        barCategoryGap: '46%',
        itemStyle: { borderRadius: [0, 7, 7, 0], color: '#0E9F6E' },
        label: { show: true, position: 'right', fontSize: 11, color: '#3F5468' },
        data: list.map((item) => item.value),
      },
    ],
  };
});
</script>

<template>
  <div class="page portal-scope">
    <div class="page-head">
      <h1 class="page-title">数据看板</h1>
      <p class="page-sub">全市住房和城市更新核心指标运行监测</p>
      <div class="page-actions">
        <span class="muted data-time"><PortalIcon name="clock" :size="14" /> 数据更新至 2026-11-30</span>
      </div>
    </div>

    <template v-if="data">
      <div class="kpi-grid">
        <div v-for="item in data.kpis" :key="item.key" class="kpi">
          <span class="kpi-icon"><PortalIcon :name="item.icon" :size="18" /></span>
          <div class="kpi-main">
            <p class="kpi-label">{{ item.label }}</p>
            <p class="kpi-value num">
              {{ item.value }}<span class="kpi-unit">{{ item.unit }}</span>
            </p>
          </div>
          <span class="kpi-delta" :class="item.trend">
            <PortalIcon :name="item.trend === 'up' ? 'chevron-up' : 'chevron-down'" :size="12" />
            {{ item.delta }}
          </span>
        </div>
      </div>

      <div class="board-grid">
        <section class="card span-2">
          <div class="card-head">
            <h2 class="card-title">全市交易与保障趋势<small>近 12 个月</small></h2>
            <div class="card-extra"><Tag class="tag tag-blue">单位：套 / 户</Tag></div>
          </div>
          <div class="card-body">
            <PortalChart :option="trendOption" height="300px" />
          </div>
        </section>

        <section class="card">
          <div class="card-head"><h2 class="card-title">交易结构</h2></div>
          <div class="card-body">
            <PortalChart :option="structureOption" height="300px" />
          </div>
        </section>

        <section class="card">
          <div class="card-head">
            <h2 class="card-title">区域交易排行</h2>
            <div class="card-extra"><span class="muted">按成交套数</span></div>
          </div>
          <div class="card-body">
            <ul class="rank-list">
              <li v-for="item in rankList" :key="item.name" class="rank-item">
                <span class="rank-idx num" :class="{ 'is-top': item.rank <= 3 }">{{ item.rank }}</span>
                <span class="rank-name">{{ item.name }}</span>
                <span class="rank-bar"><i :style="{ width: `${item.ratio}%` }" /></span>
                <span class="rank-value num">{{ item.value.toLocaleString() }}</span>
              </li>
            </ul>
          </div>
        </section>

        <section class="card">
          <div class="card-head">
            <h2 class="card-title">城市更新推进</h2>
            <div class="card-extra"><span class="muted">单位：个</span></div>
          </div>
          <div class="card-body">
            <PortalChart :option="urbanOption" height="240px" />
          </div>
        </section>

        <section class="card">
          <div class="card-head">
            <h2 class="card-title">市政工程结构</h2>
            <div class="card-extra"><span class="muted">单位：个</span></div>
          </div>
          <div class="card-body">
            <PortalChart :option="worksOption" height="240px" />
          </div>
        </section>
      </div>
    </template>

    <p v-else-if="loading" class="loading-text">数据看板加载中…</p>
  </div>
</template>

<style scoped>
.data-time {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: var(--fs-xs);
}
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 14px;
}
.kpi {
  position: relative;
  align-items: flex-start;
  gap: 0;
  padding: 16px 18px;
}
.kpi-icon {
  display: none;
}
.kpi-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.kpi-label {
  padding-right: 56px;
  font-size: var(--fs-xs);
  color: var(--ink-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.kpi-value {
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.5px;
  line-height: 1.1;
  color: var(--ink-1);
}
.kpi-unit {
  margin-left: 2px;
  font-size: 11px;
  font-weight: 400;
  color: var(--ink-4);
}
.kpi-delta {
  position: absolute;
  right: 16px;
  top: 15px;
  display: inline-flex;
  align-items: center;
  gap: 1px;
  padding: 2px 6px;
  border-radius: 5px;
  font-size: 11px;
  font-weight: 500;
}
.kpi-delta.up {
  color: #0b7d55;
  background: var(--works-soft);
}
.kpi-delta.down {
  color: #b93a3a;
  background: var(--danger-soft);
}
.board-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-top: 16px;
  align-items: stretch;
}
.span-2 {
  grid-column: span 2;
}
.board-grid .card {
  display: flex;
  flex-direction: column;
}
.board-grid .card-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
/* 单位标签：复用门户胶囊样式（antd Tag 只负责结构与语义） */
.tag {
  height: 22px;
  padding: 0 8px;
  margin: 0;
  border-radius: 6px;
  line-height: 1;
  font-size: var(--fs-xs);
  font-weight: 500;
}
.rank-list {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  flex: 1;
  overflow-y: auto;
}
.rank-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: var(--fs-sm);
}
.rank-idx {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 5px;
  background: var(--surface-3);
  color: var(--ink-3);
  font-size: 11px;
  font-weight: 500;
  flex: none;
}
.rank-idx.is-top {
  background: var(--brand-50);
  color: var(--brand-600);
}
.rank-name {
  width: 58px;
  flex: none;
  font-weight: 400;
  color: var(--ink-2);
}
.rank-bar {
  position: relative;
  flex: 1;
  height: 6px;
  border-radius: var(--r-pill);
  background: var(--surface-3);
  overflow: hidden;
}
.rank-bar > i {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: var(--r-pill);
  background: var(--brand-500);
}
.rank-value {
  width: 54px;
  flex: none;
  text-align: right;
  font-weight: 500;
  color: var(--ink-1);
}
.loading-text {
  padding: 48px;
  text-align: center;
  color: var(--ink-3);
  font-size: var(--fs-sm);
}
@media (max-width: 1360px) {
  .kpi-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 1100px) {
  .board-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .span-2 {
    grid-column: auto;
  }
  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
