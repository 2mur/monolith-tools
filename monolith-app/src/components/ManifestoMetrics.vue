<script setup>
defineProps({
  copy: { type: Object, required: true },
})
</script>

<template>
  <section class="arch-section manifesto-section">
    <div class="section-header-row">
      <h2 class="section-title">{{ copy.sectionTitle }}</h2>
    </div>

    <div class="manifesto-grid brutal-card">
      <div class="manifesto-lead-col">
        <p class="manifesto-lead">{{ copy.lead }}</p>
      </div>
      <div class="manifesto-body-cols">
        <p>{{ copy.col1 }}</p>
        <p>{{ copy.col2 }}</p>
      </div>
    </div>

    <div class="metrics-strip">
      <div v-for="(metric, idx) in copy.metrics" :key="idx" class="metric-card brutal-card">
        <span class="metric-sub">{{ metric.sub }}</span>
        <strong class="metric-value">{{ metric.value }}</strong>
        <span class="metric-label">{{ metric.label }}</span>
      </div>
    </div>
  </section>
</template>
