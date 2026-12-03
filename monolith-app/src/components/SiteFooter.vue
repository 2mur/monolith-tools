<script setup>
import { siteConfig } from '../config/siteConfig'
import MonolithLogo from './MonolithLogo.vue'

defineProps({
  logo: { type: String, default: 'obelisk' },
})
</script>

<template>
  <footer class="delta-footer">
    <div class="footer-content">
      <div class="footer-brand" style="display: flex; align-items: center; gap: 12px">
        <span class="footer-logo-invert">
          <MonolithLogo :variant="logo" :size="26" />
        </span>
        <span>{{ siteConfig.brandName }} © {{ siteConfig.year }}</span>
      </div>
      <div class="footer-contact-compact">
        <span>{{ siteConfig.contact.phone }}</span>
        <span class="separator">//</span>
        <span>{{ siteConfig.contact.email }}</span>
        <span class="separator">//</span>
        <span>RBQ: {{ siteConfig.contact.rbqLicense }}</span>
      </div>
    </div>
  </footer>
</template>
