import type { CategoryTheme } from '../types'

/** Nine planetary systems — distinct hues, not a purple AI wash. */
export const CATEGORY_THEMES: CategoryTheme[] = [
  {
    name: '成长认知与心理',
    short: '成长',
    color: '#FF8FA3',
    glow: 'rgba(255,143,163,0.55)',
    accent: '#FFE0E6',
    orbit: 0.92,
    angle: -90,
  },
  {
    name: '杂项与待补充',
    short: '杂项',
    color: '#9AA8C2',
    glow: 'rgba(154,168,194,0.45)',
    accent: '#E8EEF8',
    orbit: 1.05,
    angle: -50,
  },
  {
    name: '商业职场与变现',
    short: '商业',
    color: '#F5B942',
    glow: 'rgba(245,185,66,0.55)',
    accent: '#FFF1C9',
    orbit: 0.98,
    angle: -10,
  },
  {
    name: 'AI模型与原理科普',
    short: '模型',
    color: '#2EE6C7',
    glow: 'rgba(46,230,199,0.55)',
    accent: '#C9FFF5',
    orbit: 1.12,
    angle: 30,
  },
  {
    name: '内容创作与运营',
    short: '创作',
    color: '#FF6B4A',
    glow: 'rgba(255,107,74,0.55)',
    accent: '#FFD8CE',
    orbit: 0.88,
    angle: 70,
  },
  {
    name: '订阅支付与海外账号',
    short: '订阅',
    color: '#3DDC97',
    glow: 'rgba(61,220,151,0.5)',
    accent: '#CFF8E4',
    orbit: 1.08,
    angle: 110,
  },
  {
    name: 'AI编程与开发工具',
    short: '编程',
    color: '#4DC3FF',
    glow: 'rgba(77,195,255,0.55)',
    accent: '#D4F0FF',
    orbit: 0.95,
    angle: 150,
  },
  {
    name: '数码设备与网络',
    short: '数码',
    color: '#7EC8FF',
    glow: 'rgba(126,200,255,0.5)',
    accent: '#E0F2FF',
    orbit: 1.15,
    angle: 190,
  },
  {
    name: 'AI智能体与应用',
    short: '智能体',
    color: '#E879F9',
    glow: 'rgba(232,121,249,0.5)',
    accent: '#F8D9FF',
    orbit: 1.0,
    angle: 230,
  },
]

export const themeByCategory = Object.fromEntries(
  CATEGORY_THEMES.map((t) => [t.name, t]),
) as Record<string, CategoryTheme>

export const PLATFORM_COLORS: Record<string, string> = {
  X: '#E7F3FF',
  微信视频号: '#7CFFB2',
  网页: '#F5B942',
  B站: '#FF7AA2',
  公众号: '#3DDC97',
  抖音: '#4DC3FF',
}

export function categoryIndex(name: string): number {
  const i = CATEGORY_THEMES.findIndex((t) => t.name === name)
  return i >= 0 ? i : 0
}
