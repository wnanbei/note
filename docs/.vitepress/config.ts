import { defineConfig } from 'vitepress'

export default defineConfig({
  title: '我的知识库',
  description: '个人知识笔记',
  lang: 'zh-CN',
  base: '/note/',

  // 以仓库根目录作为 Markdown 源
  srcDir: '..',
  // 将各目录的 README.md 重写为 index.md（VitePress 默认识别 index.md）
  rewrites: {
    '备孕孕期/README.md': '备孕孕期/index.md',
    '分娩产后/README.md': '分娩产后/index.md',
    '育儿/README.md': '育儿/index.md',
  },
  // 排除非内容目录和文件
  srcExclude: [
    'docs/**',
    'data/**',
    'AGENTS.md',
    'CLAUDE.md',
    'CODEBUDDY.md',
    '.claude/**',
    '.codex/**',
    '.codebuddy/**',
    '.agents/**',
    'node_modules/**',
    'skills-lock.json',
  ],

  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '备孕孕期', link: '/备孕孕期/' },
      { text: '分娩产后', link: '/分娩产后/' },
      { text: '育儿', link: '/育儿/' },
    ],

    sidebar: {
      '/备孕孕期/': [
        {
          text: '备孕孕期知识库',
          items: [
            { text: '概览', link: '/备孕孕期/' },
          ],
        },
        {
          text: '备孕',
          collapsed: false,
          items: [
            { text: '生育政策与补贴', link: '/备孕孕期/备孕/生育政策与补贴' },
            { text: '孕前检查', link: '/备孕孕期/备孕/孕前检查' },
            { text: '营养与饮食', link: '/备孕孕期/备孕/营养与饮食' },
            { text: '生活方式调整', link: '/备孕孕期/备孕/生活方式调整' },
            { text: '男方备孕', link: '/备孕孕期/备孕/男方备孕' },
          ],
        },
        {
          text: '孕期',
          collapsed: false,
          items: [
            { text: '产检指南', link: '/备孕孕期/孕期/产检指南' },
            { text: '胎儿发育', link: '/备孕孕期/孕期/胎儿发育' },
            { text: '孕期饮食', link: '/备孕孕期/孕期/孕期饮食' },
            { text: '孕期运动', link: '/备孕孕期/孕期/孕期运动' },
            { text: '孕期症状', link: '/备孕孕期/孕期/孕期症状' },
            { text: '孕期注意事项', link: '/备孕孕期/孕期/孕期注意事项' },
            { text: '待产准备', link: '/备孕孕期/孕期/待产准备' },
            { text: '备货与布置', link: '/备孕孕期/孕期/备货与布置' },
          ],
        },
        {
          text: '购物清单',
          collapsed: false,
          items: [
            { text: '婴儿衣物', link: '/备孕孕期/购物清单/婴儿衣物' },
            { text: '母婴用品', link: '/备孕孕期/购物清单/母婴用品' },
          ],
        },
      ],

      '/分娩产后/': [
        {
          text: '分娩产后知识库',
          items: [
            { text: '概览', link: '/分娩产后/' },
          ],
        },
        {
          text: '足月待产',
          collapsed: false,
          items: [
            { text: '阶段概览', link: '/分娩产后/足月待产/' },
            { text: '足月准备与入院时机', link: '/分娩产后/足月待产/足月准备与入院时机' },
            { text: '分娩方式与镇痛', link: '/分娩产后/足月待产/分娩方式与镇痛' },
            { text: '产程与陪产指南', link: '/分娩产后/足月待产/产程与陪产指南' },
          ],
        },
        {
          text: '住院期间',
          collapsed: false,
          items: [
            { text: '阶段概览', link: '/分娩产后/住院期间/' },
            { text: '产房黄金一小时与留观', link: '/分娩产后/住院期间/产房黄金一小时与留观' },
            { text: '住院期妈妈与宝宝护理', link: '/分娩产后/住院期间/住院期妈妈与宝宝护理' },
            { text: '出院准备与办证手续', link: '/分娩产后/住院期间/出院准备与办证手续' },
            { text: '新生儿办证手续', link: '/分娩产后/住院期间/新生儿办证手续' },
          ],
        },
        {
          text: '月子期',
          collapsed: false,
          items: [
            { text: '阶段概览', link: '/分娩产后/月子期/' },
            { text: '科学坐月子与家庭分工', link: '/分娩产后/月子期/科学坐月子与家庭分工' },
            { text: '月子饮食指南', link: '/分娩产后/月子期/月子饮食指南' },
            { text: '妈妈护理与常见不适', link: '/分娩产后/月子期/妈妈护理与常见不适' },
            { text: '产后42天复查', link: '/分娩产后/月子期/产后42天复查' },
          ],
        },
        {
          text: '产后至半岁',
          collapsed: false,
          items: [
            { text: '阶段概览', link: '/分娩产后/产后至半岁/' },
            { text: '盆底肌与身材修复', link: '/分娩产后/产后至半岁/盆底肌与身材修复' },
            { text: '产后心理与情绪调适', link: '/分娩产后/产后至半岁/产后心理与情绪调适' },
            { text: '半岁前关键节点与过渡', link: '/分娩产后/产后至半岁/半岁前关键节点与过渡' },
          ],
        },
      ],

      '/育儿/': [
        {
          text: '育儿知识库',
          items: [
            { text: '概览', link: '/育儿/' },
          ],
        },
        {
          text: '婴儿期',
          collapsed: false,
          items: [
            { text: '新生儿护理', link: '/育儿/婴儿期/新生儿护理' },
            { text: '母乳喂养', link: '/育儿/婴儿期/母乳喂养' },
            { text: '婴儿常见疾病', link: '/育儿/婴儿期/婴儿常见疾病' },
            { text: '疫苗接种', link: '/育儿/婴儿期/疫苗接种' },
            { text: '辅食添加', link: '/育儿/婴儿期/辅食添加' },
            { text: '早教与发育', link: '/育儿/婴儿期/早教与发育' },
          ],
        },
      ],
    },

    // 本地全文搜索
    search: {
      provider: 'local',
    },

    // 页面底部导航
    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },

    outline: {
      label: '本页目录',
      level: [2, 3],
    },

    lastUpdated: {
      text: '最后更新',
    },
  },

  lastUpdated: true,
})
