<script setup lang="ts">
/**
 * 图标适配层：门户页面统一用 <PortalIcon name="xxx" /> 调用，
 * 内部改由 @antdv-next/icons 渲染，外部 props 与迁移前保持一致。
 * strokeWidth 仅为不破坏调用方类型保留，antdv 图标不支持该属性。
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

const props = withDefaults(
  defineProps<{
    name: string;
    size?: number | string;
    color?: string;
    strokeWidth?: number;
  }>(),
  { size: 18 },
);

const icon = computed(() => MAP[props.name] ?? InfoCircleOutlined);
const style = computed(() => ({
  fontSize: typeof props.size === 'number' ? `${props.size}px` : props.size,
  color: props.color,
}));
</script>

<template>
  <component :is="icon" class="icon" :style="style" />
</template>

<style scoped>
.icon {
  flex: none;
  display: block;
  line-height: 0;
}
</style>
