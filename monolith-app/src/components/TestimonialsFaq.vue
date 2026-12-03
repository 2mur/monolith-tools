<script setup>
import { ref } from 'vue'

defineProps({
  statement: { type: Object, required: true },
  faq: { type: Object, required: true },
})

const emit = defineEmits(['go-estimates'])

const openIndex = ref(0)
const toggleFaq = (idx) => {
  openIndex.value = openIndex.value === idx ? -1 : idx
}
</script>

<template>
  <!-- OVERSIZED ARCHITECTURAL STATEMENT BANNER -->
  <section class="statement-band brutal-card">
    <p class="statement-text">{{ statement.banner }}</p>
  </section>

  <!-- INTERACTIVE FAQ ACCORDION -->
  <section class="arch-section faq-section">
    <div class="faq-layout">
      <div class="faq-intro-col">
        <h2 class="section-title" style="margin-bottom: 14px">{{ faq.sectionTitle }}</h2>
        <p class="section-sub" style="margin-bottom: 24px">{{ faq.intro }}</p>
        <button type="button" class="btn-secondary" @click="emit('go-estimates')">
          {{ faq.ctaBtn }}
        </button>
      </div>

      <div class="faq-list">
        <div
          v-for="(entry, idx) in faq.items"
          :key="idx"
          class="faq-item brutal-card"
          :class="{ open: openIndex === idx }"
        >
          <button
            type="button"
            class="faq-trigger"
            :aria-expanded="openIndex === idx"
            @click="toggleFaq(idx)"
          >
            <span class="faq-num">{{ String(idx + 1).padStart(2, '0') }}</span>
            <span class="faq-question">{{ entry.q }}</span>
            <span class="faq-icon">{{ openIndex === idx ? '−' : '+' }}</span>
          </button>
          <div v-if="openIndex === idx" class="faq-answer">
            <p>{{ entry.a }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
