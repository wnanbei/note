<script setup>
import { useData, useRoute, withBase } from 'vitepress'
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'
import { getIconSvg } from './icons.js'

const VPLocalSearchBox = defineAsyncComponent(() =>
  import('vitepress/dist/client/theme-default/components/VPLocalSearchBox.vue')
)

const { site, theme, page, frontmatter, isDark } = useData()
const route = useRoute()

const showSearch = ref(false)
const mobileSidebarOpen = ref(false)
const mobileTocOpen = ref(false)

const charCount = ref(0)
const readMinutes = ref(0)
const tocItems = ref([])
const activeHash = ref('')
const tocIndicatorTop = ref(6)
const tocIndicatorHeight = ref(16)
const tocListRef = ref(null)

const isHome = computed(() => frontmatter.value.layout === 'home')

function stripBase(rawPath) {
  const base = site.value.base || '/'
  let p = rawPath || '/'
  if (base !== '/' && p.startsWith(base)) {
    p = p.slice(base.length - 1)
  }
  return decodeURIComponent(p)
}

function normalizeLink(link) {
  if (!link) return ''
  let clean = decodeURIComponent(link).replace(/\.html$/, '')
  if (clean.endsWith('/index')) clean = clean.slice(0, -5)
  if (!clean.startsWith('/')) clean = '/' + clean
  if (clean.length > 1 && clean.endsWith('/')) clean = clean.slice(0, -1)
  return clean
}

const currentNormalizedPath = computed(() => normalizeLink(stripBase(route.path)))

// Resolve active sidebar groups from theme.sidebar
const sidebarGroups = computed(() => {
  const sidebar = theme.value.sidebar
  if (!sidebar) return []
  if (Array.isArray(sidebar)) return sidebar

  const rel = stripBase(route.path)
  const keys = Object.keys(sidebar).sort((a, b) => b.length - a.length)
  for (const key of keys) {
    if (rel.startsWith(key)) {
      return sidebar[key] || []
    }
  }
  return []
})

// Bottom portal switcher links (from theme.nav excluding 首页)
const portalLinks = computed(() => {
  const nav = theme.value.nav || []
  return nav
    .filter((item) => item.link && item.link !== '/')
    .map((item) => {
      const target = normalizeLink(item.link)
      const active =
        currentNormalizedPath.value === target ||
        currentNormalizedPath.value.startsWith(target + '/')
      return {
        text: item.text,
        href: withBase(item.link),
        active,
        icon: getIconSvg(item.text),
      }
    })
})

function isLinkActive(link) {
  return normalizeLink(link) === currentNormalizedPath.value
}

function hasActiveChild(items = []) {
  return items.some((child) => isLinkActive(child.link) || hasActiveChild(child.items))
}

// Flatten all sidebar links for prev/next navigation
const flatLinks = computed(() => {
  const result = []
  const walk = (groups) => {
    for (const g of groups) {
      if (g.link) result.push({ text: g.text, link: g.link })
      if (Array.isArray(g.items)) walk(g.items)
    }
  }
  walk(sidebarGroups.value)
  return result
})

const prevNext = computed(() => {
  const list = flatLinks.value
  const idx = list.findIndex((item) => isLinkActive(item.link))
  if (idx === -1) return { prev: null, next: null }
  return {
    prev: idx > 0 ? list[idx - 1] : null,
    next: idx < list.length - 1 ? list[idx + 1] : null,
  }
})

// Header breadcrumb derived from current path & page title
const breadcrumbs = computed(() => {
  if (isHome.value) return []
  const clean = stripBase(route.path).replace(/\.html$/, '').replace(/\/index$/, '')
  const segments = clean.split('/').filter(Boolean)
  if (segments.length === 0) return []

  const portalSet = new Set(
    (theme.value.nav || [])
      .filter((n) => n.link && n.link !== '/')
      .map((n) => n.link.replace(/^\/|\/$/g, ''))
  )

  return segments.map((seg, idx) => {
    const isLast = idx === segments.length - 1
    const isPortal = idx === 0 && portalSet.has(seg)
    return {
      label: isLast && frontmatter.value.title ? frontmatter.value.title : seg,
      href: !isLast && isPortal ? withBase(`/${seg}/`) : null,
      current: isLast,
    }
  })
})

const formattedDate = computed(() => {
  const raw = frontmatter.value.date
  if (!raw) return ''
  if (typeof raw === 'string') return raw.slice(0, 10)
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return raw.toISOString().slice(0, 10)
  }
  return String(raw).slice(0, 10)
})

const tags = computed(() => {
  const raw = frontmatter.value.tags
  return Array.isArray(raw) ? raw.filter(Boolean) : []
})

function toggleDark() {
  isDark.value = !isDark.value
}

function openSearch() {
  showSearch.value = true
  mobileSidebarOpen.value = false
}

function handleKeydown(e) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    showSearch.value = !showSearch.value
  } else if (e.key === 'Escape') {
    mobileSidebarOpen.value = false
    mobileTocOpen.value = false
  }
}

function collectArticleInfo() {
  if (typeof document === 'undefined' || isHome.value) {
    charCount.value = 0
    readMinutes.value = 0
    tocItems.value = []
    return
  }

  const prose = document.querySelector('.ln-prose')
  if (!prose) return

  // Character count & reading time
  const text = (prose.innerText || '').trim()
  const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length
  const latin = (text.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9]+/g) || []).length
  const total = cjk + latin
  charCount.value = total
  readMinutes.value = total > 0 ? Math.max(1, Math.round(total / 380)) : 0

  // Headings for right TOC (h2, h3)
  const headings = Array.from(prose.querySelectorAll('h2[id], h3[id]'))
  tocItems.value = headings.map((el) => ({
    id: el.id,
    text: (el.textContent || '').replace(/\s*#\s*$/, '').trim(),
    level: el.tagName === 'H3' ? 3 : 2,
  }))

  updateActiveHeading()
}

function updateActiveHeading() {
  if (typeof window === 'undefined' || tocItems.value.length === 0) return

  const scrollY = window.scrollY
  const offset = 108
  let current = tocItems.value[0]?.id || ''

  for (const item of tocItems.value) {
    const el = document.getElementById(item.id)
    if (!el) continue
    const top = el.getBoundingClientRect().top + scrollY
    if (scrollY + offset >= top) {
      current = item.id
    } else {
      break
    }
  }

  if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24) {
    current = tocItems.value[tocItems.value.length - 1]?.id || current
  }

  activeHash.value = current
  nextTick(syncTocIndicator)
}

function syncTocIndicator() {
  const listEl = tocListRef.value
  if (!listEl || !activeHash.value) return
  const activeLink = listEl.querySelector(`a[href="#${CSS.escape(activeHash.value)}"]`)
  if (!activeLink) return
  const listRect = listEl.getBoundingClientRect()
  const linkRect = activeLink.getBoundingClientRect()
  tocIndicatorTop.value = Math.max(4, Math.round(linkRect.top - listRect.top + 4))
  tocIndicatorHeight.value = Math.max(16, Math.round(linkRect.height - 8))
}

function scrollToHeading(id) {
  mobileTocOpen.value = false
  const el = document.getElementById(id)
  if (!el) return
  const y = el.getBoundingClientRect().top + window.scrollY - 84
  window.scrollTo({ top: y, behavior: 'smooth' })
  history.replaceState(null, '', `#${id}`)
  activeHash.value = id
  nextTick(syncTocIndicator)
}

onMounted(() => {
  collectArticleInfo()
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('scroll', updateActiveHeading, { passive: true })
  window.addEventListener('resize', syncTocIndicator, { passive: true })
})

onBeforeUnmount(() => {
  if (typeof window === 'undefined') return
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('scroll', updateActiveHeading)
  window.removeEventListener('resize', syncTocIndicator)
})

watch(
  () => route.path,
  async () => {
    mobileSidebarOpen.value = false
    mobileTocOpen.value = false
    await nextTick()
    collectArticleInfo()
  }
)
</script>

<template>
  <!-- ======================================================================
       HOME PAGE LAYOUT (Linear-inspired minimal knowledge portal)
       ====================================================================== -->
  <div v-if="isHome" class="ln-home">
    <header class="ln-home-header">
      <a :href="withBase('/')" class="ln-brand">
        <span class="ln-brand-mark">知</span>
        <span class="ln-brand-title">{{ site.title }}</span>
      </a>
      <div class="ln-topbar-actions">
        <button
          type="button"
          class="ln-search-pill"
          aria-label="搜索笔记"
          @click="openSearch"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7.5" />
            <path d="m20 20-3.8-3.8" />
          </svg>
          <span>搜索笔记</span>
          <kbd>⌘K</kbd>
        </button>
        <button
          type="button"
          class="ln-icon-btn"
          :aria-label="isDark ? '切换到浅色模式' : '切换到深色模式'"
          title="切换深浅色"
          @click="toggleDark"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </header>

    <main class="ln-home-main">
      <section class="ln-home-hero">
        <h1>{{ frontmatter.hero?.name || site.title }}</h1>
        <p>{{ frontmatter.hero?.tagline || site.description }}</p>
      </section>

      <section v-if="frontmatter.features?.length" class="ln-home-grid">
        <a
          v-for="feat in frontmatter.features"
          :key="feat.title"
          :href="withBase(feat.link)"
          class="ln-home-card"
        >
          <div class="ln-home-card-head">
            <span class="ln-home-card-icon">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="getIconSvg(feat.title)" />
            </span>
            <h2>{{ feat.title }}</h2>
          </div>
          <p>{{ feat.details }}</p>
          <span class="ln-home-card-cta">
            {{ feat.linkText || '进入查看' }}
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3.5 8h9M8.5 4l4 4-4 4" />
            </svg>
          </span>
        </a>
      </section>
    </main>
  </div>

  <!-- ======================================================================
       DOCS / NOTE PAGE LAYOUT (Faithful Linear Docs Architecture)
       ====================================================================== -->
  <div v-else class="ln-shell">
    <!-- Mobile backdrop -->
    <div
      v-if="mobileSidebarOpen"
      class="ln-backdrop"
      aria-hidden="true"
      @click="mobileSidebarOpen = false"
    />

    <!-- 1. Full-Height Left Sidebar (280px, y: 0..100vh) -->
    <aside class="ln-sidebar" :class="{ 'is-open': mobileSidebarOpen }">
      <div class="ln-sidebar-header">
        <a :href="withBase('/')" class="ln-brand">
          <span class="ln-brand-mark">知</span>
          <span class="ln-brand-title">{{ site.title }}</span>
        </a>
        <button
          type="button"
          class="ln-icon-btn"
          title="搜索 (⌘K)"
          aria-label="搜索"
          @click="openSearch"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7.5" />
            <path d="m20 20-3.8-3.8" />
          </svg>
        </button>
      </div>

      <div class="ln-sidebar-scroll-wrap">
        <nav class="ln-sidebar-nav" aria-label="文档目录">
          <div
            v-for="group in sidebarGroups"
            :key="group.text"
            class="ln-nav-section"
          >
            <div v-if="group.text" class="ln-nav-section-label">
              {{ group.text }}
            </div>
            <ul v-if="group.items?.length" class="ln-nav-list">
              <li v-for="item in group.items" :key="item.link || item.text">
                <a
                  v-if="item.link"
                  :href="withBase(item.link)"
                  class="ln-nav-item-link"
                  :class="{
                    'is-active': isLinkActive(item.link),
                    'is-parent-active': item.items?.length && hasActiveChild(item.items),
                  }"
                >
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="getIconSvg(item.text)" />
                  <span>{{ item.text }}</span>
                </a>
                <div
                  v-else
                  class="ln-nav-item-link"
                  :class="{ 'is-parent-active': hasActiveChild(item.items) }"
                >
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="getIconSvg(item.text)" />
                  <span>{{ item.text }}</span>
                </div>

                <!-- Nested Linear Curved Tree Connectors (when child items exist) -->
                <ul v-if="item.items?.length" class="ln-nav-children">
                  <li
                    v-for="child in item.items"
                    :key="child.link || child.text"
                    class="ln-nav-child"
                  >
                    <a
                      :href="withBase(child.link)"
                      class="ln-nav-child-link"
                      :class="{ 'is-active': isLinkActive(child.link) }"
                    >
                      {{ child.text }}
                    </a>
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </nav>
        <div class="ln-sidebar-fade" aria-hidden="true" />
      </div>

      <!-- Bottom Pinned Portal Switcher -->
      <div class="ln-sidebar-footer">
        <a
          v-for="portal in portalLinks"
          :key="portal.href"
          :href="portal.href"
          class="ln-footer-link"
          :class="{ 'is-active': portal.active }"
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="portal.icon" />
          <span>{{ portal.text }}</span>
        </a>
      </div>
    </aside>

    <!-- 2. Top Header Bar (Right of Sidebar, Breadcrumb + Utilities) -->
    <header class="ln-topbar">
      <div class="ln-topbar-left">
        <button
          type="button"
          class="ln-icon-btn ln-mobile-menu-btn"
          aria-label="打开导航菜单"
          @click="mobileSidebarOpen = !mobileSidebarOpen"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>

        <nav v-if="breadcrumbs.length" class="ln-breadcrumb" aria-label="面包屑导航">
          <template v-for="(crumb, idx) in breadcrumbs" :key="`${crumb.label}-${idx}`">
            <span v-if="idx > 0" class="ln-breadcrumb-sep" aria-hidden="true">/</span>
            <a v-if="crumb.href" :href="crumb.href">{{ crumb.label }}</a>
            <span v-else :class="crumb.current ? 'ln-breadcrumb-current' : ''">
              {{ crumb.label }}
            </span>
          </template>
        </nav>
      </div>

      <div class="ln-topbar-actions">
        <span v-if="readMinutes > 0" class="ln-meta-pill">
          约 {{ charCount.toLocaleString() }} 字 · {{ readMinutes }} 分钟
        </span>

        <div v-if="tocItems.length > 0" class="ln-mobile-toc-wrap">
          <button
            type="button"
            class="ln-mobile-toc-btn"
            :aria-expanded="mobileTocOpen"
            @click="mobileTocOpen = !mobileTocOpen"
          >
            <span>目录</span>
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m4 6 4 4 4-4" />
            </svg>
          </button>
          <div v-if="mobileTocOpen" class="ln-mobile-toc-popover">
            <a
              v-for="item in tocItems"
              :key="item.id"
              :href="`#${item.id}`"
              class="ln-mobile-toc-link"
              :class="{
                'is-active': activeHash === item.id,
                'depth-3': item.level === 3,
              }"
              @click.prevent="scrollToHeading(item.id)"
            >
              {{ item.text }}
            </a>
          </div>
        </div>

        <button
          type="button"
          class="ln-icon-btn"
          :aria-label="isDark ? '切换到浅色模式' : '切换到深色模式'"
          title="切换深浅色"
          @click="toggleDark"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </header>

    <!-- 3. Main Content + Right Sticky TOC -->
    <main class="ln-main">
      <div class="ln-content-grid" :class="{ 'no-toc': tocItems.length === 0 }">
        <article class="ln-article">
          <div v-if="page.isNotFound" class="ln-not-found">
            <h1>页面未找到</h1>
            <p>该笔记可能已移动或更名，请从左侧目录重新选择，或返回首页。</p>
            <a :href="withBase('/')">返回首页</a>
          </div>
          <Content v-else class="ln-prose" />

          <!-- Article Footer: Date + Tags -->
          <footer
            v-if="!page.isNotFound && (formattedDate || tags.length > 0)"
            class="ln-article-footer"
          >
            <span v-if="formattedDate">记录日期：{{ formattedDate }}</span>
            <div v-if="tags.length > 0" class="ln-tag-row" aria-label="标签">
              <span v-for="tag in tags" :key="tag" class="ln-tag">{{ tag }}</span>
            </div>
          </footer>

          <!-- Prev / Next Pager -->
          <nav
            v-if="!page.isNotFound && (prevNext.prev || prevNext.next)"
            class="ln-pager"
            aria-label="上下篇导航"
          >
            <a
              v-if="prevNext.prev"
              :href="withBase(prevNext.prev.link)"
              class="ln-pager-card"
            >
              <span class="ln-pager-dir">上一篇</span>
              <span class="ln-pager-title">{{ prevNext.prev.text }}</span>
            </a>
            <div v-else />
            <a
              v-if="prevNext.next"
              :href="withBase(prevNext.next.link)"
              class="ln-pager-card is-next"
            >
              <span class="ln-pager-dir">下一篇</span>
              <span class="ln-pager-title">{{ prevNext.next.text }}</span>
            </a>
          </nav>
        </article>

        <!-- Pure Linear Sticky Right TOC -->
        <aside v-if="tocItems.length > 0" class="ln-toc" aria-label="本页目录">
          <ul ref="tocListRef" class="ln-toc-list">
            <div
              class="ln-toc-indicator"
              :style="{
                transform: `translateY(${tocIndicatorTop}px)`,
                height: `${tocIndicatorHeight}px`,
              }"
            />
            <li
              v-for="item in tocItems"
              :key="item.id"
              class="ln-toc-item"
              :class="{
                'is-active': activeHash === item.id,
                'depth-3': item.level === 3,
              }"
            >
              <a
                :href="`#${item.id}`"
                @click.prevent="scrollToHeading(item.id)"
              >
                {{ item.text }}
              </a>
            </li>
          </ul>
        </aside>
      </div>
    </main>
  </div>

  <!-- Native VitePress Local Full-Text Search Modal (⌘K) -->
  <VPLocalSearchBox v-if="showSearch" @close="showSearch = false" />
</template>
