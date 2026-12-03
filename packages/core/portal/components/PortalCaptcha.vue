<script setup lang="ts">
/**
 * 门户登录页动态验证码（与源门户 components/CaptchaCanvas.vue 一致）
 * 纯前端 canvas 绘制：4 位字符、干扰线 + 干扰点、点击刷新。
 */
import { onMounted, ref } from 'vue';

const props = withDefaults(defineProps<{ w?: number; h?: number; len?: number }>(), {
  w: 104,
  h: 44,
  len: 4,
});

const emit = defineEmits<{ change: [value: string] }>();

/** 去掉易混淆字符（0/O、1/I、Z/2） */
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXY345678';
const COLORS = ['#0a4fb8', '#4892ff', '#0e9f6e', '#c07812', '#70a9ff'];

const canvasRef = ref<HTMLCanvasElement | null>(null);
const code = ref('');

function render() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { w, h } = props;
  ctx.scale(2, 2);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#f5f9ff';
  ctx.fillRect(0, 0, w, h);

  // 干扰线
  for (let i = 0; i < 4; i += 1) {
    ctx.strokeStyle = `${COLORS[i % COLORS.length]}33`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(Math.random() * w, Math.random() * h);
    ctx.lineTo(Math.random() * w, Math.random() * h);
    ctx.stroke();
  }

  // 干扰点
  for (let i = 0; i < 26; i += 1) {
    ctx.fillStyle = `${COLORS[i % COLORS.length]}55`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6);
  }

  // 字符：随机字号、角度、颜色
  const step = (w - 12) / props.len;
  code.value.split('').forEach((char, index) => {
    ctx.save();
    ctx.translate(8 + step * index + step / 2 - 4, h / 2);
    ctx.rotate(((Math.random() - 0.5) * 34 * Math.PI) / 180);
    ctx.font = `800 ${18 + Math.round(Math.random() * 5)}px "DIN Alternate", "PingFang SC", sans-serif`;
    ctx.fillStyle = COLORS[Math.floor(Math.random() * COLORS.length)];
    ctx.textBaseline = 'middle';
    ctx.fillText(char, 0, 0);
    ctx.restore();
  });

  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

function refresh() {
  code.value = Array.from({ length: props.len }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('');
  render();
  emit('change', code.value);
}

onMounted(refresh);

defineExpose({ refresh, getCode: () => code.value });
</script>

<template>
  <canvas
    ref="canvasRef"
    class="captcha"
    :width="w * 2"
    :height="h * 2"
    :style="{ width: `${w}px`, height: `${h}px` }"
    title="点击刷新验证码"
    @click="refresh"
  />
</template>

<style scoped>
.captcha {
  display: block;
  flex: none;
  cursor: pointer;
}
</style>
