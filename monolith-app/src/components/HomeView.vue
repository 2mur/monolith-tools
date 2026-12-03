<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import PolygonToolArt from './PolygonToolArt.vue'
import ManifestoMetrics from './ManifestoMetrics.vue'
import ServicesShowcase from './ServicesShowcase.vue'
import FeaturedBuilds from './FeaturedBuilds.vue'
import TestimonialsFaq from './TestimonialsFaq.vue'
import { sectionsCopy } from '../i18n/sectionsCopy'
import { submitPlanOrLead } from '../services/firebase'

const props = defineProps({
  t: { type: Object, required: true },
  locale: { type: String, required: true },
  projects: { type: Array, default: () => [] },
  attachedEstimate: { type: Object, default: null },
})

const sections = computed(() => sectionsCopy[props.locale] || sectionsCopy.fr)

const emit = defineEmits(['go-estimates', 'go-projects', 'clear-estimate'])

const activeTimeline = ref('new')
const timelineContainer = ref(null)
const scrollProgress = ref(0)
const activeNodes = ref([0])

const newBuildTools = ['excavator', 'trowel', 'hammer', 'tacker', 'square', 'foam-gun']
const renoTools = ['crowbar', 'jack-post', 'laser-level', 'saw-ibeam', 'core-drill', 'taping-knife']

const currentSteps = computed(() => {
  const texts = activeTimeline.value === 'new' ? props.t.timeline.newSteps : props.t.timeline.renoSteps
  const tools = activeTimeline.value === 'new' ? newBuildTools : renoTools
  return texts.map((step, i) => ({
    ...step,
    tool: tools[i],
    stepNum: String(i + 1).padStart(2, '0'),
  }))
})

const handleScroll = () => {
  if (!timelineContainer.value) return
  const rect = timelineContainer.value.getBoundingClientRect()
  const triggerPoint = window.innerHeight * 0.58
  const progress = ((triggerPoint - rect.top) / Math.max(1, rect.height)) * 100
  scrollProgress.value = Math.max(0, Math.min(100, progress))

  const nodes = timelineContainer.value.querySelectorAll('.timeline-row')
  const active = []
  nodes.forEach((node, index) => {
    const nodeRect = node.getBoundingClientRect()
    const nodeCenter = nodeRect.top + nodeRect.height / 2
    if (nodeCenter <= triggerPoint) {
      active.push(index)
    }
  })
  activeNodes.value = active
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  setTimeout(handleScroll, 80)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

// Contact Form State
const form = ref({
  name: '',
  email: '',
  location: '',
  projectType: '',
  message: '',
})
const isSubmitting = ref(false)
const submitStatus = ref(null)

const handleContactSubmit = async () => {
  isSubmitting.value = true
  submitStatus.value = null
  try {
    await submitPlanOrLead({
      name: form.value.name,
      email: form.value.email,
      location: form.value.location,
      projectType: form.value.projectType,
      message: form.value.message,
      estimateSummary: props.attachedEstimate,
      locale: props.locale,
    })
    submitStatus.value = 'success'
    form.value = { name: '', email: '', location: '', projectType: '', message: '' }
    emit('clear-estimate')
  } catch (err) {
    console.error(err)
    submitStatus.value = 'error'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <main class="page-content">
    <!-- HERO SLAB -->
    <section class="hero-slab">
      <div class="hero-top-grid">
        <div class="hero-main-col">
          <div class="eyebrow-tag">
            <span class="eyebrow-dot"></span>
            <span>{{ t.hero.eyebrow }}</span>
          </div>
          <h1>{{ t.hero.title }}</h1>
        </div>

        <div class="hero-side-col">
          <p class="hero-subtitle">{{ t.hero.subtitle }}</p>
          <div class="hero-actions">
            <button class="btn-primary" @click="emit('go-estimates')">
              {{ t.hero.ctaEstimate }}
            </button>
            <button class="btn-secondary" @click="emit('go-projects')">
              {{ t.hero.ctaMap }}
            </button>
          </div>
        </div>
      </div>

      <div class="trust-bar">
        <div class="trust-cell">
          <span class="trust-label">{{ t.hero.trust.rbqLabel }}</span>
          <span class="trust-value">{{ t.hero.trust.rbqValue }}</span>
        </div>
        <div class="trust-cell">
          <span class="trust-label">{{ t.hero.trust.areaLabel }}</span>
          <span class="trust-value">{{ t.hero.trust.areaValue }}</span>
        </div>
        <div class="trust-cell">
          <span class="trust-label">{{ t.hero.trust.specLabel }}</span>
          <span class="trust-value">{{ t.hero.trust.specValue }}</span>
        </div>
      </div>
    </section>

    <!-- 01. STUDIO MANIFESTO & ARCHITECTURAL METRICS -->
    <ManifestoMetrics :copy="sections.manifesto" />

    <!-- 02. CORE CAPABILITIES / SERVICES SHOWCASE -->
    <ServicesShowcase :copy="sections.services" @go-estimates="emit('go-estimates')" />

    <!-- 03. FEATURED MONTREAL BUILDS -->
    <FeaturedBuilds
      :copy="sections.featured"
      :projects="projects"
      :locale="locale"
      @go-projects="emit('go-projects')"
    />

    <!-- 04. CONSTRUCTION TIMELINE (ALL 12 PHASES USE LOW-POLY TRIANGLE SVG TOOLS) -->
    <section class="timeline-section">
      <div class="section-header-row">
        <h2 class="section-title">{{ t.timeline.sectionTitle }}</h2>
        <div class="timeline-tabs">
          <button :class="{ active: activeTimeline === 'new' }" @click="activeTimeline = 'new'">
            {{ t.timeline.newHouse }}
          </button>
          <button :class="{ active: activeTimeline === 'renovation' }" @click="activeTimeline = 'renovation'">
            {{ t.timeline.oldHouse }}
          </button>
        </div>
      </div>

      <div class="vertical-timeline" ref="timelineContainer">
        <div class="timeline-line-bg"></div>
        <div class="timeline-line-fill" :style="{ height: scrollProgress + '%' }"></div>

        <div
          v-for="(item, index) in currentSteps"
          :key="`${activeTimeline}-${index}`"
          class="timeline-row"
          :class="[{ 'is-active': activeNodes.includes(index) }, index % 2 === 0 ? 'is-even' : 'is-odd']"
        >
          <div class="timeline-details">
            <div class="timeline-step-index">PHASE // {{ item.stepNum }}</div>
            <h3>{{ item.title }}</h3>
            <p>{{ item.desc }}</p>
          </div>

          <div class="timeline-marker">
            <div class="circle-node">{{ item.stepNum }}</div>
          </div>

          <div class="timeline-media">
            <PolygonToolArt :tool="item.tool" :step-num="item.stepNum" :caption="item.title" />
          </div>
        </div>
      </div>
    </section>

    <!-- 05 & 06. ARCHITECTURAL STATEMENT, TESTIMONIALS & FAQ ACCORDION -->
    <TestimonialsFaq
      :statement="sections.statement"
      :faq="sections.faq"
      @go-estimates="emit('go-estimates')"
    />

    <!-- 07. CONTACT / EVALUATION FORM -->
    <section id="contact" class="form-section">
      <div class="section-header-row">
        <h2 class="section-title">{{ t.contact.sectionTitle }}</h2>
      </div>

      <div v-if="attachedEstimate" class="attached-estimate-bar">
        <div>
          <strong>{{ t.contact.attachedBanner }}</strong>
          {{ attachedEstimate.sqft.toLocaleString() }} sqft · {{ attachedEstimate.floors }}F ·
          {{ attachedEstimate.basementLabel }} · {{ attachedEstimate.rangeFormatted }}
        </div>
        <button type="button" @click="emit('clear-estimate')">
          {{ t.contact.clearAttached }}
        </button>
      </div>

      <form @submit.prevent="handleContactSubmit">
        <div class="form-grid">
          <div class="input-group">
            <label for="contact-name">{{ t.contact.nameLabel }}</label>
            <input id="contact-name" v-model="form.name" type="text" class="brutal-input" required />
          </div>
          <div class="input-group">
            <label for="contact-email">{{ t.contact.emailLabel }}</label>
            <input id="contact-email" v-model="form.email" type="email" class="brutal-input" required />
          </div>
          <div class="input-group">
            <label for="contact-location">{{ t.contact.locationLabel }}</label>
            <input
              id="contact-location"
              v-model="form.location"
              type="text"
              class="brutal-input"
              :placeholder="t.contact.locationPlaceholder"
              required
            />
          </div>
          <div class="input-group">
            <label for="contact-type">{{ t.contact.typeLabel }}</label>
            <select id="contact-type" v-model="form.projectType" class="brutal-select" required>
              <option value="" disabled>{{ t.contact.typePlaceholder }}</option>
              <option value="new-foundation">{{ t.contact.types.newFoundation }}</option>
              <option value="new-framing">{{ t.contact.types.newFraming }}</option>
              <option value="renovation-underpinning">{{ t.contact.types.renoUnderpinning }}</option>
              <option value="renovation-structural">{{ t.contact.types.renoStructural }}</option>
              <option value="full-scope">{{ t.contact.types.fullScope }}</option>
            </select>
          </div>
        </div>

        <div class="input-group" style="margin-bottom: 24px">
          <label for="contact-message">{{ t.contact.messageLabel }}</label>
          <textarea
            id="contact-message"
            v-model="form.message"
            rows="4"
            class="brutal-textarea"
            :placeholder="t.contact.messagePlaceholder"
            required
          ></textarea>
        </div>

        <button type="submit" class="btn-primary" :disabled="isSubmitting">
          {{ isSubmitting ? t.contact.sendingBtn : t.contact.submitBtn }}
        </button>

        <div v-if="submitStatus === 'success'" class="status-box">
          <h4>{{ t.contact.successTitle }}</h4>
          <p>{{ t.contact.successDesc }}</p>
        </div>
        <div v-else-if="submitStatus === 'error'" class="status-box error">
          <p>{{ t.contact.errorDesc }}</p>
        </div>
      </form>
    </section>
  </main>
</template>
