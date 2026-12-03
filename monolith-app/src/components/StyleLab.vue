<script setup>
import { ref } from 'vue'
import { siteConfig } from '../config/siteConfig'

defineProps({
  theme: { type: String, required: true },
  layout: { type: String, required: true },
  bg: { type: String, required: true },
  font: { type: String, required: true },
  box: { type: String, required: true },
  mapPin: { type: String, required: true },
  mapLayout: { type: String, required: true },
  logo: { type: String, required: true },
  t: { type: Object, required: true },
})

const emit = defineEmits([
  'set-theme',
  'set-layout',
  'set-bg',
  'set-font',
  'set-box',
  'set-map-pin',
  'set-map-layout',
  'set-logo',
  'apply-preset',
])

const isOpen = ref(true)

const logoVariants = [
  { id: 'ribbon-m', label: '01 RIBBON' },
  { id: 'neg-slab', label: '02 CUTOUT' },
  { id: 'slash-m', label: '03 KINETIC' },
  { id: 'arch-m', label: '04 ARCH' },
  { id: 'wire-m', label: '05 WIRE' },
  { id: 'chevron-m', label: '06 CROWN' },
  { id: 'stencil-m', label: '07 STENCIL' },
  { id: 'beam-m', label: '08 I-BEAM' },
  { id: 'chrome-m', label: '09 CHROME' },
  { id: 'echo-m', label: '10 ECHO' },
]

const mapPins = [
  { id: 'cross', label: '01 CROSS X' },
  { id: 'diamond', label: '02 DIAMOND' },
  { id: 'triangle', label: '03 TRIANGLE' },
  { id: 'reticle', label: '04 TARGET' },
  { id: 'hex', label: '05 HEX PIN' },
]

const mapLayouts = [
  { id: 'split', label: '01 SPLIT DOCK' },
  { id: 'stage', label: '02 FULL STAGE' },
  { id: 'rail', label: '03 INDEX RAIL' },
  { id: 'top', label: '04 GALLERY TOP' },
]

const groups = {
  themes: {
    core: ['y3k', 'mri', 'uv', 'dark-brutal', 'cyber'],
    urban: ['street-asphalt', 'rust-foundry'],
    family: ['timber-hearth', 'montreal-stone'],
    studio: ['studio-swiss', 'studio-monograph', 'studio-sky'],
  },
  layouts: {
    core: ['monolith', 'editorial', 'bento', 'rail', 'blueprint'],
    urban: ['poster', 'factory'],
    family: ['craftsman', 'neighborhood'],
    studio: ['swiss-grid', 'monograph', 'modernist'],
  },
  bgs: {
    core: ['formwork', 'dither-concrete', 'terrazzo', 'fluted', 'cinder'],
    urban: ['diamond-plate', 'street-curb'],
    family: ['lime-plaster', 'cedar-slat'],
    studio: ['studio-columns', 'studio-ivory', 'studio-facets'],
  },
  fonts: {
    core: ['grotesk', 'condensed', 'syne', 'orbitron', 'mono'],
    urban: ['street', 'foundry'],
    family: ['heritage', 'neighbor'],
    studio: ['swiss-sans', 'editorial-clean', 'airy-modern'],
  },
  boxes: {
    core: ['slab', 'hairline', 'heavy', 'bracket', 'chamfer'],
    urban: ['street-tag', 'steel-plate'],
    family: ['cozy-card', 'timber-frame'],
    studio: ['studio-rule', 'studio-gallery', 'studio-cloud'],
  },
}

const applyRefPreset = (which) => {
  if (which === 1) {
    emit('apply-preset', {
      theme: 'studio-swiss',
      layout: 'swiss-grid',
      bg: 'studio-columns',
      font: 'swiss-sans',
      box: 'studio-rule',
    })
  } else if (which === 2) {
    emit('apply-preset', {
      theme: 'studio-monograph',
      layout: 'monograph',
      bg: 'studio-ivory',
      font: 'editorial-clean',
      box: 'studio-gallery',
    })
  } else {
    emit('apply-preset', {
      theme: 'studio-sky',
      layout: 'modernist',
      bg: 'studio-facets',
      font: 'airy-modern',
      box: 'studio-cloud',
    })
  }
}
</script>

<template>
  <aside v-if="siteConfig.enableStyleLab" class="lab-dock" :class="{ collapsed: !isOpen }" aria-label="Design Lab">
    <button
      type="button"
      class="lab-collapse-btn"
      :aria-expanded="isOpen"
      @click="isOpen = !isOpen"
    >
      {{ isOpen ? '×' : t.styleLab.collapse }}
    </button>

    <div v-if="isOpen" class="lab-matrix">
      <!-- 4-COLUMN HEADERS (WITH 1-CLICK REF PRESETS IN COL 4) -->
      <div class="lab-matrix-header">
        <div class="lab-row-label">AXIS</div>
        <div class="lab-col-head col-core">X-CORE // BRUTALIST</div>
        <div class="lab-col-head col-urban">URBAN // STREET</div>
        <div class="lab-col-head col-family">HOMEY // FAMILY</div>
        <div class="lab-col-head col-studio">
          <span>ARCH // REFS:</span>
          <button type="button" class="ref-preset-btn" @click="applyRefPreset(1)">REF 1</button>
          <button type="button" class="ref-preset-btn" @click="applyRefPreset(2)">REF 2</button>
          <button type="button" class="ref-preset-btn" @click="applyRefPreset(3)">REF 3</button>
        </div>
      </div>

      <!-- ROW 1: STYLE -->
      <div class="lab-matrix-row" role="group" aria-label="Style themes">
        <div class="lab-row-label">{{ t.styleLab.label }}</div>
        <div class="lab-col-cell col-core">
          <button v-for="key in groups.themes.core" :key="key" type="button" :class="{ active: theme === key }" @click="emit('set-theme', key)">
            {{ t.styleLab.themes[key] }}
          </button>
        </div>
        <div class="lab-col-cell col-urban">
          <button v-for="key in groups.themes.urban" :key="key" type="button" :class="{ active: theme === key }" @click="emit('set-theme', key)">
            {{ t.styleLab.themes[key] }}
          </button>
        </div>
        <div class="lab-col-cell col-family">
          <button v-for="key in groups.themes.family" :key="key" type="button" :class="{ active: theme === key }" @click="emit('set-theme', key)">
            {{ t.styleLab.themes[key] }}
          </button>
        </div>
        <div class="lab-col-cell col-studio">
          <button v-for="key in groups.themes.studio" :key="key" type="button" :class="{ active: theme === key }" @click="emit('set-theme', key)">
            {{ t.styleLab.themes[key] }}
          </button>
        </div>
      </div>

      <!-- ROW 2: LAYOUT -->
      <div class="lab-matrix-row" role="group" aria-label="Layout compositions">
        <div class="lab-row-label">{{ t.styleLab.layoutLabel }}</div>
        <div class="lab-col-cell col-core">
          <button v-for="key in groups.layouts.core" :key="key" type="button" :class="{ active: layout === key }" @click="emit('set-layout', key)">
            {{ t.styleLab.layouts[key] }}
          </button>
        </div>
        <div class="lab-col-cell col-urban">
          <button v-for="key in groups.layouts.urban" :key="key" type="button" :class="{ active: layout === key }" @click="emit('set-layout', key)">
            {{ t.styleLab.layouts[key] }}
          </button>
        </div>
        <div class="lab-col-cell col-family">
          <button v-for="key in groups.layouts.family" :key="key" type="button" :class="{ active: layout === key }" @click="emit('set-layout', key)">
            {{ t.styleLab.layouts[key] }}
          </button>
        </div>
        <div class="lab-col-cell col-studio">
          <button v-for="key in groups.layouts.studio" :key="key" type="button" :class="{ active: layout === key }" @click="emit('set-layout', key)">
            {{ t.styleLab.layouts[key] }}
          </button>
        </div>
      </div>

      <!-- ROW 3: BG FX -->
      <div class="lab-matrix-row" role="group" aria-label="Background patterns">
        <div class="lab-row-label">{{ t.styleLab.bgLabel }}</div>
        <div class="lab-col-cell col-core">
          <button v-for="key in groups.bgs.core" :key="key" type="button" :class="{ active: bg === key }" @click="emit('set-bg', key)">
            {{ t.styleLab.bgs[key] }}
          </button>
        </div>
        <div class="lab-col-cell col-urban">
          <button v-for="key in groups.bgs.urban" :key="key" type="button" :class="{ active: bg === key }" @click="emit('set-bg', key)">
            {{ t.styleLab.bgs[key] }}
          </button>
        </div>
        <div class="lab-col-cell col-family">
          <button v-for="key in groups.bgs.family" :key="key" type="button" :class="{ active: bg === key }" @click="emit('set-bg', key)">
            {{ t.styleLab.bgs[key] }}
          </button>
        </div>
        <div class="lab-col-cell col-studio">
          <button v-for="key in groups.bgs.studio" :key="key" type="button" :class="{ active: bg === key }" @click="emit('set-bg', key)">
            {{ t.styleLab.bgs[key] }}
          </button>
        </div>
      </div>

      <!-- ROW 4: FONTS -->
      <div class="lab-matrix-row" role="group" aria-label="Font pairings">
        <div class="lab-row-label">{{ t.styleLab.fontLabel }}</div>
        <div class="lab-col-cell col-core">
          <button v-for="key in groups.fonts.core" :key="key" type="button" :class="{ active: font === key }" @click="emit('set-font', key)">
            {{ t.styleLab.fonts[key] }}
          </button>
        </div>
        <div class="lab-col-cell col-urban">
          <button v-for="key in groups.fonts.urban" :key="key" type="button" :class="{ active: font === key }" @click="emit('set-font', key)">
            {{ t.styleLab.fonts[key] }}
          </button>
        </div>
        <div class="lab-col-cell col-family">
          <button v-for="key in groups.fonts.family" :key="key" type="button" :class="{ active: font === key }" @click="emit('set-font', key)">
            {{ t.styleLab.fonts[key] }}
          </button>
        </div>
        <div class="lab-col-cell col-studio">
          <button v-for="key in groups.fonts.studio" :key="key" type="button" :class="{ active: font === key }" @click="emit('set-font', key)">
            {{ t.styleLab.fonts[key] }}
          </button>
        </div>
      </div>

      <!-- ROW 5: BOXES -->
      <div class="lab-matrix-row" role="group" aria-label="Box styles">
        <div class="lab-row-label">{{ t.styleLab.boxLabel }}</div>
        <div class="lab-col-cell col-core">
          <button v-for="key in groups.boxes.core" :key="key" type="button" :class="{ active: box === key }" @click="emit('set-box', key)">
            {{ t.styleLab.boxes[key] }}
          </button>
        </div>
        <div class="lab-col-cell col-urban">
          <button v-for="key in groups.boxes.urban" :key="key" type="button" :class="{ active: box === key }" @click="emit('set-box', key)">
            {{ t.styleLab.boxes[key] }}
          </button>
        </div>
        <div class="lab-col-cell col-family">
          <button v-for="key in groups.boxes.family" :key="key" type="button" :class="{ active: box === key }" @click="emit('set-box', key)">
            {{ t.styleLab.boxes[key] }}
          </button>
        </div>
        <div class="lab-col-cell col-studio">
          <button v-for="key in groups.boxes.studio" :key="key" type="button" :class="{ active: box === key }" @click="emit('set-box', key)">
            {{ t.styleLab.boxes[key] }}
          </button>
        </div>
      </div>

      <!-- DEDICATED MAP LAB SECTION (VERTEX PIN ICONS & MAP LAYOUTS) -->
      <div class="lab-map-section">
        <div class="lab-map-row" role="group" aria-label="Map pin icons">
          <div class="lab-row-label">MAP PIN</div>
          <div class="lab-map-buttons">
            <button
              v-for="pin in mapPins"
              :key="pin.id"
              type="button"
              :class="{ active: mapPin === pin.id }"
              @click="emit('set-map-pin', pin.id)"
            >
              {{ pin.label }}
            </button>
          </div>
          <div class="lab-row-label lab-map-sublabel">MAP VIEW</div>
          <div class="lab-map-buttons">
            <button
              v-for="ml in mapLayouts"
              :key="ml.id"
              type="button"
              :class="{ active: mapLayout === ml.id }"
              @click="emit('set-map-layout', ml.id)"
            >
              {{ ml.label }}
            </button>
          </div>
        </div>
      </div>

      <!-- DEDICATED LOGO LAB ROW (10 SVG MONOLITH VARIANTS) -->
      <div class="lab-logo-section">
        <div class="lab-map-row" role="group" aria-label="Logo variants">
          <div class="lab-row-label">LOGO</div>
          <div class="lab-map-buttons">
            <button
              v-for="lg in logoVariants"
              :key="lg.id"
              type="button"
              :class="{ active: logo === lg.id }"
              @click="emit('set-logo', lg.id)"
            >
              {{ lg.label }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>
