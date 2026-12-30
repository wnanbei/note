// Handcrafted 15x15 monochrome SVG icon paths (stroke-width 1.4, round caps)
// Matched semantically by article/section title for Linear Docs sidebar feel.

const ICONS = {
  book: '<path d="M2.5 3.5h11v9h-11z"/><path d="M5.5 3.5v9"/>',
  policy: '<path d="M3 3.5h10v9H3z"/><path d="M5.5 6.5h5M5.5 9.5h3.5"/>',
  medical: '<circle cx="8" cy="8" r="5.5"/><path d="M8 5.5v5M5.5 8h5"/>',
  nutrition: '<path d="M8 2.5c2.5 2 4 4.2 4 6.5a4 4 0 0 1-8 0c0-2.3 1.5-4.5 4-6.5Z"/>',
  lifestyle: '<path d="M8 2.5v11M3.5 7l4.5-4.5L12.5 7"/>',
  person: '<circle cx="8" cy="5.5" r="2.5"/><path d="M3.5 13c.6-2.2 2.3-3.5 4.5-3.5s3.9 1.3 4.5 3.5"/>',
  calendar: '<rect x="2.5" y="3" width="11" height="10.5" rx="1.5"/><path d="M5.5 1.8v2.4M10.5 1.8v2.4M2.5 6.5h11"/>',
  pulse: '<path d="M2.5 8h2.5l1.5-3.5 3 7 1.5-3.5h2.5"/>',
  clock: '<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/>',
  bag: '<path d="M3 5h10l-1 8H4L3 5Z"/><path d="M6 5V4a2 2 0 0 1 4 0v1"/>',
  shield: '<path d="M8 2.2 12.8 4v3.8c0 2.9-2 5-4.8 6-2.8-1-4.8-3.1-4.8-6V4L8 2.2Z"/>',
  spark: '<path d="M8 2.5v2.2M8 11.3v2.2M2.5 8h2.2M11.3 8h2.2M4.1 4.1l1.6 1.6M10.3 10.3l1.6 1.6M11.9 4.1l-1.6 1.6M5.7 10.3l-1.6 1.6"/>',
  heart: '<path d="M8 3.6c1.6-1.4 4.5-.5 4.5 2.2 0 2.5-2.9 4.7-4.5 6.4-1.6-1.7-4.5-3.9-4.5-6.4 0-2.7 2.9-3.6 4.5-2.2Z"/>',
  home: '<path d="M2.5 7.5 8 3l5.5 4.5"/><path d="M4.2 6.5v6.5h7.6V6.5"/>',
  checklist: '<path d="M3 4.5h2.5M7.5 4.5h5.5M3 8h2.5M7.5 8h5.5M3 11.5h2.5M7.5 11.5h5.5"/>',
  shirt: '<path d="M5.5 3 8 4.5 10.5 3l3 2-1.5 2.5-1.5-.8V13h-5V6.7L4 7.5 2.5 5l3-2Z"/>',
  doc: '<path d="M4 2.5h5.2L12.5 5.8v7.7a1 1 0 0 1-1 1h-7.5a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1Z"/><path d="M9 2.5v3.5h3.5"/>',
}

const MATCHERS = [
  [/概览/, 'book'],
  [/政策|补贴|办证|手续/, 'policy'],
  [/检查|产检|复查|疫苗/, 'calendar'],
  [/营养|饮食|辅食|喂养/, 'nutrition'],
  [/生活|运动|修复|身材/, 'lifestyle'],
  [/男方|家庭|陪产|分工/, 'person'],
  [/症状|不适|疾病|镇痛/, 'pulse'],
  [/发育|里程碑|早教|节点|黄金/, 'clock'],
  [/衣物/, 'shirt'],
  [/用品|购物|备货|待产|布置/, 'bag'],
  [/注意|安全|住院|入院|出院/, 'shield'],
  [/心理|情绪|月子/, 'heart'],
  [/护理|分娩|产程/, 'medical'],
  [/备孕孕期/, 'book'],
  [/分娩产后/, 'medical'],
  [/育儿/, 'heart'],
  [/首页/, 'home'],
]

export function getIconSvg(label = '') {
  for (const [pattern, key] of MATCHERS) {
    if (pattern.test(label)) return ICONS[key]
  }
  return ICONS.doc
}
