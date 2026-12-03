<script setup>
defineProps({
  copy: { type: Object, required: true },
})

const emit = defineEmits(['go-estimates'])
</script>

<template>
  <section class="arch-section services-section">
    <div class="section-header-row">
      <div>
        <h2 class="section-title">{{ copy.sectionTitle }}</h2>
        <p class="section-sub">{{ copy.subtitle }}</p>
      </div>
    </div>

    <div class="services-grid">
      <article v-for="item in copy.items" :key="item.num" class="service-card brutal-card">
        <div class="service-card-top">
          <span class="service-num">{{ item.num }}</span>
          <div class="service-tags">
            <span v-for="tag in item.tags" :key="tag" class="service-tag">{{ tag }}</span>
          </div>
        </div>
        <h3>{{ item.title }}</h3>
        <p>{{ item.desc }}</p>
        <button type="button" class="link-btn service-cta" @click="emit('go-estimates')">
          {{ copy.cta }}
        </button>
      </article>
    </div>
  </section>
</template>
