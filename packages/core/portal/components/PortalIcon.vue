<script setup lang="ts">
/**
 * 图标适配层：门户页面统一用 <PortalIcon name="xxx" /> 调用。
 *
 * 渲染优先级：
 * 1. 门户图标注册表（portal/icons.ts，源门户自绘 24x24 线框图标）——保证与源门户视觉完全一致；
 * 2. @antdv-next/icons ——注册表未覆盖的键回落到 antd 图标，保证任何 name 都有图形可渲染。
 *
 * 外部 props 与迁移前保持一致；strokeWidth 仅对自绘图标生效，antdv 图标不支持该属性。
 */
import { computed, type Component } from 'vue';
import {
  AimOutlined,
  ApartmentOutlined,
  AppstoreOutlined,
  BarChartOutlined,
  BellOutlined,
  BlockOutlined,
  BookOutlined,
  CalendarOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  CloseOutlined,
  ClusterOutlined,
  DashboardOutlined,
  DatabaseOutlined,
  DeleteOutlined,
  DesktopOutlined,
  DownOutlined,
  DownloadOutlined,
  EditOutlined,
  EnvironmentOutlined,
  ExpandOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  FileOutlined,
  FileTextOutlined,
  FilterOutlined,
  FolderOutlined,
  HomeOutlined,
  InfoCircleOutlined,
  KeyOutlined,
  LeftOutlined,
  LinkOutlined,
  LockOutlined,
  MailOutlined,
  MessageOutlined,
  MinusOutlined,
  MoreOutlined,
  PartitionOutlined,
  PhoneOutlined,
  PlusOutlined,
  PushpinOutlined,
  ReloadOutlined,
  RightOutlined,
  RobotOutlined,
  SafetyCertificateOutlined,
  SafetyOutlined,
  SearchOutlined,
  SendOutlined,
  SettingOutlined,
  StarOutlined,
  TeamOutlined,
  ThunderboltOutlined,
  UnorderedListOutlined,
  UpOutlined,
  UploadOutlined,
  UserOutlined,
  WarningOutlined,
} from '@antdv-next/icons';
import { ICONS, type IconDef } from './icons';

const MAP: Record<string, Component> = {
  home: HomeOutlined,
  chart: BarChartOutlined,
  dashboard: DashboardOutlined,
  map: EnvironmentOutlined,
  database: DatabaseOutlined,
  layers: BlockOutlined,
  apps: AppstoreOutlined,
  ai: RobotOutlined,
  search: SearchOutlined,
  bell: BellOutlined,
  user: UserOutlined,
  users: TeamOutlined,
  setting: SettingOutlined,
  log: FileTextOutlined,
  org: ApartmentOutlined,
  role: SafetyCertificateOutlined,
  tenant: ClusterOutlined,
  check: CheckOutlined,
  star: StarOutlined,
  plus: PlusOutlined,
  minus: MinusOutlined,
  refresh: ReloadOutlined,
  download: DownloadOutlined,
  upload: UploadOutlined,
  close: CloseOutlined,
  filter: FilterOutlined,
  edit: EditOutlined,
  trash: DeleteOutlined,
  eye: EyeOutlined,
  eyeOff: EyeInvisibleOutlined,
  shield: SafetyOutlined,
  phone: PhoneOutlined,
  mail: MailOutlined,
  spark: ThunderboltOutlined,
  message: MessageOutlined,
  file: FileOutlined,
  folder: FolderOutlined,
  link: LinkOutlined,
  warning: WarningOutlined,
  info: InfoCircleOutlined,
  clipboard: FileTextOutlined,
  calendar: CalendarOutlined,
  clock: ClockCircleOutlined,
  arrowRight: RightOutlined,
  arrowLeft: LeftOutlined,
  more: MoreOutlined,
  lock: LockOutlined,
  key: KeyOutlined,
  list: UnorderedListOutlined,
  tree: PartitionOutlined,
  monitor: DesktopOutlined,
  pin: PushpinOutlined,
  target: AimOutlined,
  book: BookOutlined,
  send: SendOutlined,
  sparkle: StarOutlined,
  expand: ExpandOutlined,
  grid: AppstoreOutlined,
  'chevron-up': UpOutlined,
  'chevron-down': DownOutlined,
  'chevron-left': LeftOutlined,
  'chevron-right': RightOutlined,
};

const REGISTRY = ICONS as unknown as Record<string, IconDef>;

const props = withDefaults(
  defineProps<{
    name: string;
    size?: number | string;
    color?: string;
    strokeWidth?: number;
  }>(),
  { size: 18, strokeWidth: 1.7 },
);

/** 命中门户图标表：用 SVG path 还原源门户图形 */
const def = computed<IconDef | null>(() => REGISTRY[props.name] ?? null);
/** 未命中：回落 antd 图标 */
const fallback = computed<Component>(() => MAP[props.name] ?? InfoCircleOutlined);
const px = computed(() => (typeof props.size === 'number' ? `${props.size}px` : props.size));
const boxStyle = computed(() => ({ width: px.value, height: px.value, color: props.color }));
const antdStyle = computed(() => ({ fontSize: px.value, color: props.color }));
</script>

<template>
  <svg
    v-if="def"
    class="icon"
    :style="boxStyle"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <path
      v-for="(d, i) in def.paths"
      :key="i"
      :d="d"
      :fill="def.fill ? 'currentColor' : 'none'"
      :stroke="def.fill ? 'none' : 'currentColor'"
      :stroke-width="strokeWidth"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
  <component :is="fallback" v-else class="icon" :style="antdStyle" />
</template>

<style scoped>
.icon {
  flex: none;
  display: block;
  line-height: 0;
}
</style>
