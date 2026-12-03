/**
 * 门户图标集：24x24 线框风格，路径取自常用几何，不依赖任何外网图标 CDN。
 * paths 中每个元素对应一个 <path d="...">，多段路径用于组合图标。
 *
 * 来源：源门户 web/src/components/icons.ts，迁移时逐字搬移。
 * 门户业务图标必须沿用这里的路径，才能与源门户视觉完全一致；
 * PortalIcon 未命中本表时再回落到 @antdv-next/icons（见 PortalIcon.vue）。
 */
export interface IconDef {
  paths: string[]
  /** 实心图标：用 currentColor 填充而非描边 */
  fill?: boolean
}

export const ICONS = {
  home: { paths: ['M3 10.6 12 3l9 7.6V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'] },
  chart: { paths: ['M4 20V11M10 20V4M16 20v-6M22 20H2'] },
  dashboard: { paths: ['M4 4h7v6H4zM13 4h7v10h-7zM4 12h7v8H4zM13 16h7v4h-7z'] },
  map: { paths: ['M9 3 3 5.6v15.2L9 18l6 3 6-2.6V3.2L15 6z', 'M9 3v15M15 6v15'] },
  database: {
    paths: [
      'M3 6c0-1.7 4-3 9-3s9 1.3 9 3-4 3-9 3-9-1.3-9-3z',
      'M3 6v6c0 1.7 4 3 9 3s9-1.3 9-3V6',
      'M3 12v6c0 1.7 4 3 9 3s9-1.3 9-3v-6',
    ],
  },
  layers: { paths: ['M12 3l9 5-9 5-9-5z', 'M3 13l9 5 9-5'] },
  apps: { paths: ['M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'] },
  ai: { paths: ['M12 3.2l1.9 5 5 1.9-4.4 3.1 1.5 5.3-4-2.8-4 2.8 1.5-5.3L5.1 10l5-1.9z'] },
  search: { paths: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.7-3.7'] },
  bell: { paths: ['M18 16v-5a6 6 0 1 0-12 0v5l-2 3h16z', 'M10 21a2 2 0 0 0 4 0'] },
  user: { paths: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 21c0-3.9 3.6-7 8-7s8 3.1 8 7'] },
  users: {
    paths: [
      'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
      'M2 21c0-3.6 3.1-6.5 7-6.5s7 2.9 7 6.5',
      'M17 5.2a3 3 0 0 1 0 5.6M18 14.6c2.4.6 4 2.7 4 5.2',
    ],
  },
  setting: {
    paths: [
      'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
      'M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2.1 2.1M17 17l2.1 2.1M19 5l-2.1 2.1M7 17l-2.1 2.1',
    ],
  },
  log: { paths: ['M6 3h8l4 4v14H6z', 'M14 3v4h4', 'M9 12h6M9 16h5'] },
  org: { paths: ['M9 3h6v4H9zM3 17h6v4H3zM15 17h6v4h-6z', 'M12 7v4M6 17v-2h12v2'] },
  role: { paths: ['M12 3l7.5 3.2v5.6c0 4.5-3.2 7.8-7.5 9.2-4.3-1.4-7.5-4.7-7.5-9.2V6.2z', 'M9 12l2.2 2.2L15.5 10'] },
  tenant: { paths: ['M4 21V6l7-3 7 3v15', 'M9 21v-5h6v5', 'M8 9h1.5M14.5 9H16M8 12.5h1.5M14.5 12.5H16'] },
  check: { paths: ['M5 12.6l4.4 4.4L19 7.4'] },
  star: { paths: ['M12 3.6l2.6 5.5 6 .9-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 10l6-.9z'] },
  plus: { paths: ['M12 5v14M5 12h14'] },
  minus: { paths: ['M5 12h14'] },
  refresh: { paths: ['M20 12a8 8 0 1 1-2.4-5.7', 'M20 3.6v5.2h-5.2'] },
  download: { paths: ['M12 4v10', 'M8 11l4 4 4-4', 'M5 20h14'] },
  upload: { paths: ['M12 20V9', 'M8 12l4-4 4 4', 'M5 4h14'] },
  close: { paths: ['M6 6l12 12M18 6L6 18'] },
  'chevron-left': { paths: ['M15 5l-7 7 7 7'] },
  'chevron-right': { paths: ['M9 5l7 7-7 7'] },
  'chevron-down': { paths: ['M6 9.5l6 6 6-6'] },
  'chevron-up': { paths: ['M6 14.5l6-6 6 6'] },
  filter: { paths: ['M3 5h18l-7 8.2V20l-4 1.6v-8.4z'] },
  edit: { paths: ['M4 20h4.2L20 8.2 15.8 4 4 15.8z', 'M14.2 5.8l4.2 4.2'] },
  trash: { paths: ['M4 7h16M9.5 7V4h5v3', 'M6.5 7l1 13h9l1-13'] },
  eye: { paths: ['M2 12s3.8-6.4 10-6.4S22 12 22 12s-3.8 6.4-10 6.4S2 12 2 12z', 'M12 14.6a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2z'] },
  eyeOff: {
    paths: [
      'M4 4l16 16',
      'M9.6 6.2A9.6 9.6 0 0 1 12 5.8c6 0 9.5 6.2 9.5 6.2a17 17 0 0 1-3.3 4',
      'M6.4 8.2A16.6 16.6 0 0 0 2.5 12S6 18.2 12 18.2c1.3 0 2.5-.3 3.5-.7',
      'M10.2 10.4a2.8 2.8 0 0 0 3.7 3.8',
    ],
  },
  shield: { paths: ['M12 3.5 20 6.6v6.2c0 4.4-3.4 7.3-8 9.1-4.6-1.8-8-4.7-8-9.1V6.6z', 'M8.8 12.4l2.4 2.4 4.2-4.6'] },
  phone: { paths: ['M7 3.5h10v17H7z', 'M11 18.6h2'] },
  mail: { paths: ['M3.5 6.5h17v11h-17z', 'M3.9 6.9 12 13l8.1-6.1'] },
  spark: {
    paths: [
      'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z',
      'M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z',
    ],
  },
  message: { paths: ['M4 5h16v11.5H8.6L4 20.5z'] },
  file: { paths: ['M6 3h8l4 4v14H6z', 'M14 3v4h4'] },
  folder: { paths: ['M3 6h6l2 2.4h10V20H3z'] },
  link: {
    paths: [
      'M10.4 13.6a4 4 0 0 0 5.7 0l2.4-2.4a4 4 0 1 0-5.7-5.7l-1.3 1.3',
      'M13.6 10.4a4 4 0 0 0-5.7 0l-2.4 2.4a4 4 0 1 0 5.7 5.7l1.3-1.3',
    ],
  },
  warning: { paths: ['M12 4l9 16H3z', 'M12 10v4.4M12 17.4h.01'] },
  info: { paths: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 11v5.4M12 7.8h.01'] },
  clipboard: { paths: ['M8 4h8v3H8z', 'M6 5H4v16h16V5h-2', 'M8 12h8M8 16h5'] },
  calendar: { paths: ['M4 6h16v14H4z', 'M4 10.4h16M8 3.2v4M16 3.2v4'] },
  clock: { paths: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7.4V12l3.2 2'] },
  arrowRight: { paths: ['M4 12h15', 'M13.4 6l6 6-6 6'] },
  arrowLeft: { paths: ['M20 12H5', 'M10.6 18l-6-6 6-6'] },
  more: { paths: ['M6 12h.01M12 12h.01M18 12h.01'] },
  lock: { paths: ['M6 11h12v9H6z', 'M9 11V8a3 3 0 0 1 6 0v3'] },
  key: { paths: ['M15 8.5a3.5 3.5 0 1 1-3 5.2L4 21.5l-2-2 8-8A3.5 3.5 0 0 1 15 8.5z'] },
  list: { paths: ['M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01'] },
  tree: { paths: ['M9 3h6v4H9zM3 17h6v4H3zM15 17h6v4h-6z', 'M12 7v4M6 17v-2h12v2'] },
  monitor: { paths: ['M3 5h18v11H3z', 'M9 20h6M12 16v4'] },
  pin: { paths: ['M12 21s7-6.4 7-11a7 7 0 1 0-14 0c0 4.6 7 11 7 11z', 'M12 12.6a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2z'] },
  target: { paths: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 16.4a4.4 4.4 0 1 0 0-8.8 4.4 4.4 0 0 0 0 8.8z', 'M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z'] },
  book: { paths: ['M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z', 'M20 4h-5a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h5z'] },
  send: { paths: ['M21 3L10.5 13.5', 'M21 3l-6.6 18-3.9-7.5L3 9.6z'] },
  sparkle: { paths: ['M12 3v4M12 17v4M5 12H3M21 12h-2M6.6 6.6L5.2 5.2M18.8 18.8l-1.4-1.4M6.6 17.4l-1.4 1.4M18.8 5.2l-1.4 1.4'] },
  expand: { paths: ['M4 9V4h5M20 15v5h-5M15 4h5v5M9 20H4v-5'] },
  grid: { paths: ['M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'] },
} as const

export type IconName = keyof typeof ICONS
export const ICON_NAMES = Object.keys(ICONS) as IconName[]
