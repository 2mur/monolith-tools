<script setup>
import { computed } from 'vue'

const props = defineProps({
  copy: { type: Object, required: true },
  projects: { type: Array, required: true },
  locale: { type: String, required: true },
})

const emit = defineEmits(['go-projects'])

const featuredList = computed(() => {
  return (props.projects || []).slice(0, 3).map((p, idx) => ({
    id: p.id || idx,
    index: String(idx + 1).padStart(2, '0'),
    title: props.locale === 'fr' ? p.title_fr || p.title || p.title_en : p.title_en || p.title || p.title_fr,
    desc:
      props.locale === 'fr'
        ? p.description_fr || p.description || p.description_en
        : p.description_en || p.description || p.description_fr,
    cover: Array.isArray(p.gallery) && p.gallery.length > 0 ? p.gallery[0] : null,
    coords: p.coordinates
      ? `${p.coordinates.lat.toFixed(3)}°N, ${Math.abs(p.coordinates.lng).toFixed(3)}°W`
      : props.copy.locationBadge,
  }))
})
</script>

<template>
  <section class="arch-section featured-section">
    <div class="section-header-row">
      <div>
        <h2 class="section-title">{{ copy.sectionTitle }}</h2>
        <p class="section-sub">{{ copy.subtitle }}</p>
      </div>
      <button type="button" class="btn-secondary" @click="emit('go-projects')">
        {{ copy.viewMapBtn }}
      </button>
    </div>

    <div class="featured-grid">
      <article v-for="proj in featuredList" :key="proj.id" class="featured-card brutal-card" @click="emit('go-projects')">
        <div class="featured-photo-wrap">
          <img v-if="proj.cover" :src="proj.cover" :alt="proj.title" loading="lazy" />
          <div v-else class="featured-photo-fallback">MONOLITH // {{ proj.index }}</div>
          <span class="featured-coord-tag">{{ proj.coords }}</span>
        </div>
        <div class="featured-body">
          <span class="timeline-step-index">PROJECT // {{ proj.index }}</span>
          <h3>{{ proj.title }}</h3>
          <p>{{ proj.desc }}</p>
          <span class="link-btn">{{ copy.inspectBtn }} →</span>
        </div>
      </article>
    </div>
  </section>
</template>
