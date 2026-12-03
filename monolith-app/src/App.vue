<script setup>
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { siteConfig } from './config/siteConfig'
import { translations } from './i18n/translations'
import { fetchPortfolioProjects, fallbackProjects } from './services/firebase'

import SiteHeader from './components/SiteHeader.vue'
import HomeView from './components/HomeView.vue'
import EstimatorView from './components/EstimatorView.vue'
import ProjectsMap from './components/ProjectsMap.vue'
import StyleLab from './components/StyleLab.vue'
import SiteFooter from './components/SiteFooter.vue'

const VALID_THEMES = [
  'y3k',
  'mri',
  'uv',
  'dark-brutal',
  'cyber',
  'street-asphalt',
  'rust-foundry',
  'timber-hearth',
  'montreal-stone',
  'studio-swiss',
  'studio-monograph',
  'studio-sky',
]
const VALID_LAYOUTS = [
  'monolith',
  'editorial',
  'bento',
  'rail',
  'blueprint',
  'poster',
  'factory',
  'craftsman',
  'neighborhood',
  'swiss-grid',
  'monograph',
  'modernist',
]
const VALID_BGS = [
  'formwork',
  'dither-concrete',
  'terrazzo',
  'fluted',
  'cinder',
  'diamond-plate',
  'street-curb',
  'lime-plaster',
  'cedar-slat',
  'studio-columns',
  'studio-ivory',
  'studio-facets',
]
const VALID_FONTS = [
  'grotesk',
  'condensed',
  'syne',
  'orbitron',
  'mono',
  'street',
  'foundry',
  'heritage',
  'neighbor',
  'swiss-sans',
  'editorial-clean',
  'airy-modern',
]
const VALID_BOXES = [
  'slab',
  'hairline',
  'heavy',
  'bracket',
  'chamfer',
  'street-tag',
  'steel-plate',
  'cozy-card',
  'timber-frame',
  'studio-rule',
  'studio-gallery',
  'studio-cloud',
]
const VALID_MAP_PINS = ['cross', 'diamond', 'triangle', 'reticle', 'hex']
const VALID_MAP_LAYOUTS = ['split', 'stage', 'rail', 'top']
const VALID_LOGOS = [
  'ribbon-m',
  'neg-slab',
  'slash-m',
  'arch-m',
  'wire-m',
  'chevron-m',
  'stencil-m',
  'beam-m',
  'chrome-m',
  'echo-m',
]

const detectLocale = () => {
  const saved = localStorage.getItem('monolith-locale')
  if (saved === 'fr' || saved === 'en') return saved
  return navigator.language?.toLowerCase().startsWith('en') ? 'en' : 'fr'
}

const detectOption = (storageKey, validList, fallback) => {
  if (!siteConfig.enableStyleLab) return fallback
  const saved = localStorage.getItem(storageKey)
  return validList.includes(saved) ? saved : fallback
}

const activeTab = ref('home')
const locale = ref(detectLocale())
const theme = ref(detectOption('monolith-theme', VALID_THEMES, siteConfig.defaultTheme))
const layout = ref(detectOption('monolith-layout', VALID_LAYOUTS, siteConfig.defaultLayout))
const bg = ref(detectOption('monolith-bg', VALID_BGS, siteConfig.defaultBg))
const font = ref(detectOption('monolith-font', VALID_FONTS, siteConfig.defaultFont))
const box = ref(detectOption('monolith-box', VALID_BOXES, siteConfig.defaultBox))
const mapPin = ref(detectOption('monolith-map-pin', VALID_MAP_PINS, siteConfig.defaultMapPin))
const mapLayout = ref(detectOption('monolith-map-layout', VALID_MAP_LAYOUTS, siteConfig.defaultMapLayout))
const logo = ref(detectOption('monolith-logo', VALID_LOGOS, siteConfig.defaultLogo))
const projects = ref(fallbackProjects)
const attachedEstimate = ref(null)

const t = computed(() => translations[locale.value] || translations.fr)

watch(theme, (val) => {
  document.documentElement.setAttribute('data-theme', val)
  localStorage.setItem('monolith-theme', val)
}, { immediate: true })

watch(layout, (val) => {
  document.documentElement.setAttribute('data-layout', val)
  localStorage.setItem('monolith-layout', val)
}, { immediate: true })

watch(bg, (val) => {
  document.documentElement.setAttribute('data-bg', val)
  localStorage.setItem('monolith-bg', val)
}, { immediate: true })

watch(font, (val) => {
  document.documentElement.setAttribute('data-font', val)
  localStorage.setItem('monolith-font', val)
}, { immediate: true })

watch(box, (val) => {
  document.documentElement.setAttribute('data-box', val)
  localStorage.setItem('monolith-box', val)
}, { immediate: true })

watch(mapPin, (val) => {
  localStorage.setItem('monolith-map-pin', val)
}, { immediate: true })

watch(mapLayout, (val) => {
  localStorage.setItem('monolith-map-layout', val)
}, { immediate: true })

watch(logo, (val) => {
  localStorage.setItem('monolith-logo', val)
}, { immediate: true })

watch(locale, (val) => {
  document.documentElement.setAttribute('lang', val)
  localStorage.setItem('monolith-locale', val)
}, { immediate: true })

const switchTab = (tab) => {
  activeTab.value = tab
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleAttachEstimate = async (estimateSummary) => {
  attachedEstimate.value = estimateSummary
  activeTab.value = 'home'
  await nextTick()
  const contactEl = document.getElementById('contact')
  if (contactEl) {
    contactEl.scrollIntoView({ behavior: 'smooth' })
  }
}

const handleGoContact = async () => {
  activeTab.value = 'home'
  await nextTick()
  const contactEl = document.getElementById('contact')
  if (contactEl) {
    contactEl.scrollIntoView({ behavior: 'smooth' })
  }
}

const applyPreset = (preset) => {
  if (preset.theme) theme.value = preset.theme
  if (preset.layout) layout.value = preset.layout
  if (preset.bg) bg.value = preset.bg
  if (preset.font) font.value = preset.font
  if (preset.box) box.value = preset.box
}

onMounted(async () => {
  projects.value = await fetchPortfolioProjects()
})
</script>

<template>
  <div class="site-wrapper">
    <SiteHeader
      :active-tab="activeTab"
      :locale="locale"
      :logo="logo"
      :t="t"
      @switch-tab="switchTab"
      @set-locale="(lang) => (locale = lang)"
    />

    <HomeView
      v-if="activeTab === 'home'"
      :t="t"
      :locale="locale"
      :projects="projects"
      :attached-estimate="attachedEstimate"
      @go-estimates="switchTab('estimates')"
      @go-projects="switchTab('projects')"
      @clear-estimate="attachedEstimate = null"
    />

    <EstimatorView
      v-if="activeTab === 'estimates'"
      :t="t"
      :locale="locale"
      @attach-estimate="handleAttachEstimate"
    />

    <ProjectsMap
      :projects="projects"
      :visible="activeTab === 'projects'"
      :locale="locale"
      :map-pin="mapPin"
      :map-layout="mapLayout"
      :t="t"
      @go-contact="handleGoContact"
    />

    <SiteFooter v-if="activeTab !== 'projects'" :logo="logo" />

    <StyleLab
      :theme="theme"
      :layout="layout"
      :bg="bg"
      :font="font"
      :box="box"
      :map-pin="mapPin"
      :map-layout="mapLayout"
      :logo="logo"
      :t="t"
      @set-theme="(val) => (theme = val)"
      @set-layout="(val) => (layout = val)"
      @set-bg="(val) => (bg = val)"
      @set-font="(val) => (font = val)"
      @set-box="(val) => (box = val)"
      @set-map-pin="(val) => (mapPin = val)"
      @set-map-layout="(val) => (mapLayout = val)"
      @set-logo="(val) => (logo = val)"
      @apply-preset="applyPreset"
    />
  </div>
</template>
