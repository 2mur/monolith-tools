<script setup>
import { siteConfig } from '../config/siteConfig'
import MonolithLogo from './MonolithLogo.vue'

defineProps({
  activeTab: { type: String, required: true },
  locale: { type: String, required: true },
  logo: { type: String, default: 'obelisk' },
  t: { type: Object, required: true },
})

const emit = defineEmits(['switch-tab', 'set-locale'])
</script>

<template>
  <header class="main-header">
    <div class="header-container">
      <div class="brand" @click="emit('switch-tab', 'home')">
        <div class="brand-mark-svg">
          <MonolithLogo :variant="logo" :size="38" />
        </div>
        <div class="brand-text-col">
          <span class="brand-title">{{ siteConfig.brandName }}</span>
          <span class="brand-sub">{{ t.brand.tagline }}</span>
        </div>
        <span class="rbq-badge">{{ t.brand.rbqBadge }}</span>
      </div>

      <div class="header-right">
        <nav class="nav-menu" aria-label="Primary">
          <button :class="{ active: activeTab === 'home' }" @click="emit('switch-tab', 'home')">
            {{ t.nav.home }}
          </button>
          <button :class="{ active: activeTab === 'projects' }" @click="emit('switch-tab', 'projects')">
            {{ t.nav.projects }}
          </button>
          <button :class="{ active: activeTab === 'estimates' }" @click="emit('switch-tab', 'estimates')">
            {{ t.nav.estimates }}
          </button>
        </nav>

        <div class="lang-toggle" role="group" aria-label="Language">
          <button :class="{ active: locale === 'fr' }" @click="emit('set-locale', 'fr')">FR</button>
          <button :class="{ active: locale === 'en' }" @click="emit('set-locale', 'en')">EN</button>
        </div>
      </div>
    </div>
  </header>
</template>
