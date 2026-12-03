<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  projects: { type: Array, required: true },
  visible: { type: Boolean, required: true },
  locale: { type: String, required: true },
  mapPin: { type: String, default: 'cross' }, // 'cross' | 'diamond' | 'triangle' | 'reticle' | 'hex'
  mapLayout: { type: String, default: 'split' }, // 'split' | 'stage' | 'rail' | 'top'
  t: { type: Object, required: true },
})

const emit = defineEmits(['go-contact'])

// =========================================================================
// EQUILATERAL TRIANGULAR LATTICE GENERATOR (viewBox 960 x 600)
// Every project snaps strictly to an unoccupied triangular grid vertex.
// =========================================================================
const VIEW_W = 960
const VIEW_H = 600
const STEP_X = 48
const STEP_Y = Math.round(STEP_X * (Math.sqrt(3) / 2) * 100) / 100 // 41.57

const triangularGrid = computed(() => {
  const vertices = []
  const edges = []
  const rows = Math.ceil(VIEW_H / STEP_Y) + 1
  const cols = Math.ceil(VIEW_W / STEP_X) + 1
  const gridMap = new Map()

  for (let r = 0; r <= rows; r++) {
    const offsetX = r % 2 === 1 ? STEP_X / 2 : 0
    for (let c = 0; c <= cols; c++) {
      const x = Math.round((c * STEP_X + offsetX) * 10) / 10
      const y = Math.round(r * STEP_Y * 10) / 10
      if (x >= -STEP_X && x <= VIEW_W + STEP_X && y >= -STEP_Y && y <= VIEW_H + STEP_Y) {
        const key = `${r},${c}`
        const v = { key, r, c, x, y }
        vertices.push(v)
        gridMap.set(key, v)
      }
    }
  }

  // Build crisp triangular edges (horizontal + 2 diagonal directions)
  vertices.forEach((v) => {
    const right = gridMap.get(`${v.r},${v.c + 1}`)
    if (right) edges.push({ id: `${v.key}-r`, x1: v.x, y1: v.y, x2: right.x, y2: right.y })

    const nextRow = v.r + 1
    if (v.r % 2 === 0) {
      const dl = gridMap.get(`${nextRow},${v.c - 1}`)
      const dr = gridMap.get(`${nextRow},${v.c}`)
      if (dl) edges.push({ id: `${v.key}-dl`, x1: v.x, y1: v.y, x2: dl.x, y2: dl.y })
      if (dr) edges.push({ id: `${v.key}-dr`, x1: v.x, y1: v.y, x2: dr.x, y2: dr.y })
    } else {
      const dl = gridMap.get(`${nextRow},${v.c}`)
      const dr = gridMap.get(`${nextRow},${v.c + 1}`)
      if (dl) edges.push({ id: `${v.key}-dl`, x1: v.x, y1: v.y, x2: dl.x, y2: dl.y })
      if (dr) edges.push({ id: `${v.key}-dr`, x1: v.x, y1: v.y, x2: dr.x, y2: dr.y })
    }
  })

  return { vertices, edges, gridMap }
})

// Project Montreal lat/lng cleanly onto Island SVG coordinates, then snap strictly to nearest free triangular vertex
const mappedProjects = computed(() => {
  const usedKeys = new Set()
  const verts = triangularGrid.value.vertices.filter(
    (v) => v.x >= 110 && v.x <= 850 && v.y >= 90 && v.y <= 510,
  )

  return (props.projects || []).map((p, idx) => {
    const lat = p.coordinates?.lat ?? 45.5017
    const lng = p.coordinates?.lng ?? -73.5673

    // Affine mapping of Greater Montreal lat/lng onto our stylized Island of Montreal SVG
    const rawX = 160 + ((lng - -73.92) / (-73.46 - -73.92)) * 660
    const rawY = 490 - ((lat - 45.4) / (45.67 - 45.4)) * 390

    // Sort vertices by Euclidean distance to projected point and pick closest unoccupied vertex
    let best = verts[0]
    let bestDist = Infinity
    for (const v of verts) {
      if (usedKeys.has(v.key)) continue
      const d = Math.hypot(v.x - rawX, v.y - rawY)
      if (d < bestDist) {
        bestDist = d
        best = v
      }
    }
    if (best) usedKeys.add(best.key)

    return {
      ...p,
      indexLabel: String(idx + 1).padStart(2, '0'),
      vertex: best || { x: 480, y: 300, r: 7, c: 10, key: `fb-${idx}` },
      galleryList: Array.isArray(p.gallery) ? p.gallery.filter(Boolean) : [],
      titleLocalized:
        props.locale === 'fr' ? p.title_fr || p.title || p.title_en : p.title_en || p.title || p.title_fr,
      descLocalized:
        props.locale === 'fr'
          ? p.description_fr || p.description || p.description_en
          : p.description_en || p.description || p.description_fr,
    }
  })
})

const activeProjectId = ref(null)
const hoveredProjectId = ref(null)
const activePhotoIdx = ref(0)
const isLightboxOpen = ref(false)

watch(
  mappedProjects,
  (list) => {
    if (list.length > 0 && !list.some((p) => p.id === activeProjectId.value)) {
      activeProjectId.value = list[0].id
      activePhotoIdx.value = 0
    }
  },
  { immediate: true },
)

const activeProject = computed(
  () => mappedProjects.value.find((p) => p.id === activeProjectId.value) || mappedProjects.value[0] || null,
)

const focusedProject = computed(
  () => mappedProjects.value.find((p) => p.id === hoveredProjectId.value) || activeProject.value,
)

// Highlight the 6 surrounding triangular grid triangles & edges of the focused project vertex
const focusedHighlight = computed(() => {
  if (!focusedProject.value?.vertex) return { edges: [], triangles: [] }
  const { x, y } = focusedProject.value.vertex
  const ring = [
    { x: x + STEP_X, y },
    { x: x + STEP_X / 2, y: y + STEP_Y },
    { x: x - STEP_X / 2, y: y + STEP_Y },
    { x: x - STEP_X, y },
    { x: x - STEP_X / 2, y: y - STEP_Y },
    { x: x + STEP_X / 2, y: y - STEP_Y },
  ]
  const edges = ring.map((pt, i) => ({ id: i, x1: x, y1: y, x2: pt.x, y2: pt.y }))
  const triangles = ring.map((pt, i) => {
    const next = ring[(i + 1) % 6]
    return { id: i, points: `${x},${y} ${pt.x},${pt.y} ${next.x},${next.y}` }
  })
  return { edges, triangles }
})

const selectProject = (proj, openModalInStage = false) => {
  activeProjectId.value = proj.id
  activePhotoIdx.value = 0
  if (openModalInStage && props.mapLayout === 'stage') {
    isLightboxOpen.value = true
  }
}

const nextPhoto = () => {
  const len = activeProject.value?.galleryList?.length || 0
  if (len <= 1) return
  activePhotoIdx.value = (activePhotoIdx.value + 1) % len
}

const prevPhoto = () => {
  const len = activeProject.value?.galleryList?.length || 0
  if (len <= 1) return
  activePhotoIdx.value = (activePhotoIdx.value - 1 + len) % len
}

const handleKeyDown = (e) => {
  if (!props.visible) return
  if (e.key === 'Escape' && isLightboxOpen.value) isLightboxOpen.value = false
  if (e.key === 'ArrowRight') nextPhoto()
  if (e.key === 'ArrowLeft') prevPhoto()
}

onMounted(() => window.addEventListener('keydown', handleKeyDown))
onUnmounted(() => window.removeEventListener('keydown', handleKeyDown))

const sectorLabels = [
  { name: 'LACHINE', x: 245, y: 458 },
  { name: 'WESTMOUNT', x: 430, y: 360 },
  { name: 'MONT-ROYAL', x: 478, y: 318 },
  { name: 'OUTREMONT', x: 486, y: 278 },
  { name: 'VILLE-MARIE', x: 556, y: 344 },
  { name: 'PLATEAU', x: 562, y: 286 },
  { name: 'ROSEMONT', x: 635, y: 235 },
  { name: 'LAVAL', x: 375, y: 152 },
  { name: 'RIVE-SUD', x: 742, y: 455 },
]
</script>

<template>
  <section
    v-show="visible"
    class="montreal-map-section"
    :class="`map-layout-${mapLayout}`"
    aria-label="Montreal projects map"
  >
    <!-- HEADER BAR -->
    <div class="map-header-strip">
      <div>
        <h2>{{ t.map.title }}</h2>
        <p>{{ t.map.subtitle }}</p>
      </div>
      <div class="map-header-meta">
        <span class="map-meta-pill">TRIANGULAR LATTICE // {{ mappedProjects.length }} VERTICES</span>
        <span class="map-meta-pill">PIN: {{ mapPin.toUpperCase() }}</span>
      </div>
    </div>

    <!-- MAIN MAP + SHOWCASE WORKSPACE (Adapts across 4 Lab Map Layouts) -->
    <div class="map-stage-grid">
      <!-- OPTIONAL LEFT INDEX RAIL (visible in `rail` layout) -->
      <aside v-if="mapLayout === 'rail'" class="map-index-rail brutal-card">
        <div class="map-rail-heading">
          {{ locale === 'fr' ? 'RÉPERTOIRE MONTRÉAL' : 'MONTREAL DIRECTORY' }}
        </div>
        <button
          v-for="proj in mappedProjects"
          :key="proj.id"
          type="button"
          class="map-index-item"
          :class="{ active: activeProject?.id === proj.id }"
          @click="selectProject(proj, false)"
          @mouseenter="hoveredProjectId = proj.id"
          @mouseleave="hoveredProjectId = null"
        >
          <span class="idx-code">{{ proj.indexLabel }}</span>
          <div class="idx-text">
            <strong>{{ proj.titleLocalized }}</strong>
            <span>VTX [{{ proj.vertex.c }},{{ proj.vertex.r }}] · {{ proj.galleryList.length }} IMG</span>
          </div>
        </button>
      </aside>

      <!-- SIMPLIFIED MONTREAL ISLAND SVG MAP ON TRIANGULAR GRID -->
      <div class="svg-map-shell brutal-card">
        <div class="svg-map-hud-top">
          <span>SECTOR // ÎLE DE MONTRÉAL</span>
          <span>45.5017° N // 73.5673° W</span>
        </div>

        <svg
          class="montreal-svg"
          :viewBox="`0 0 ${VIEW_W} ${VIEW_H}`"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Simplified triangular grid map of Montreal"
        >
          <!-- Water / St. Lawrence River Backdrop -->
          <rect width="960" height="600" fill="var(--bg-concrete-2)" opacity="0.65" />

          <!-- Subtle River Current Contours -->
          <path
            d="M 0 515 Q 250 492 500 445 T 960 325"
            fill="none"
            stroke="var(--accent-primary)"
            stroke-width="1"
            stroke-dasharray="6 8"
            opacity="0.25"
          />
          <path
            d="M 0 182 Q 260 148 520 112 T 960 55"
            fill="none"
            stroke="var(--accent-primary)"
            stroke-width="1"
            stroke-dasharray="6 8"
            opacity="0.22"
          />

          <!-- Simplified Laval / Île Jésus Silhouette (North) -->
          <polygon
            points="95,180 260,92 490,48 640,72 560,145 360,205 160,224"
            fill="var(--surface-solid)"
            stroke="var(--border-subtle)"
            stroke-width="1.2"
            opacity="0.45"
          />

          <!-- Simplified South Shore / Rive-Sud Silhouette (South-East) -->
          <polygon
            points="440,595 620,468 780,382 960,335 960,595"
            fill="var(--surface-solid)"
            stroke="var(--border-subtle)"
            stroke-width="1.2"
            opacity="0.45"
          />

          <!-- SIMPLIFIED FACETED ISLAND OF MONTREAL -->
          <polygon
            points="72,418 148,342 262,282 410,224 576,162 744,104 862,74 888,124 812,216 704,312 588,392 464,458 320,492 178,494 96,464"
            fill="var(--surface-solid)"
            stroke="var(--border-hard)"
            stroke-width="2"
          />

          <!-- Mount Royal Faceted Elevation Landmark -->
          <polygon
            points="432,334 480,294 524,318 498,358 446,356"
            fill="var(--accent-soft)"
            stroke="var(--accent-primary)"
            stroke-width="1"
            stroke-dasharray="3 3"
          />

          <!-- Bridge Crossings (Champlain, Victoria, Jacques-Cartier, Mercier) -->
          <g stroke="var(--border-hard)" stroke-width="1.4" stroke-dasharray="4 3" opacity="0.55">
            <line x1="255" y1="485" x2="292" y2="565" />
            <line x1="485" y1="444" x2="555" y2="516" />
            <line x1="598" y1="382" x2="672" y2="440" />
            <line x1="652" y1="342" x2="728" y2="404" />
          </g>

          <!-- EQUILATERAL TRIANGULAR LATTICE OVERLAY -->
          <g class="tri-lattice-edges" stroke="var(--grid-line)" stroke-width="0.9">
            <line
              v-for="e in triangularGrid.edges"
              :key="e.id"
              :x1="e.x1"
              :y1="e.y1"
              :x2="e.x2"
              :y2="e.y2"
            />
          </g>

          <!-- Subtle Vertex Dots on Triangular Lattice -->
          <g fill="var(--border-subtle)" opacity="0.48">
            <circle
              v-for="v in triangularGrid.vertices"
              :key="v.key"
              :cx="v.x"
              :cy="v.y"
              r="1.35"
            />
          </g>

          <!-- ILLUMINATED TRIANGULAR HEX-STAR AROUND ACTIVE/HOVERED PROJECT VERTEX -->
          <g v-if="focusedProject" class="vertex-highlight-zone">
            <polygon
              v-for="tri in focusedHighlight.triangles"
              :key="`tri-${tri.id}`"
              :points="tri.points"
              fill="var(--accent-primary)"
              :opacity="tri.id % 2 === 0 ? 0.14 : 0.08"
              stroke="var(--accent-primary)"
              stroke-width="0.8"
            />
            <line
              v-for="edge in focusedHighlight.edges"
              :key="`ed-${edge.id}`"
              :x1="edge.x1"
              :y1="edge.y1"
              :x2="edge.x2"
              :y2="edge.y2"
              stroke="var(--accent-primary)"
              stroke-width="1.5"
              opacity="0.7"
            />
          </g>

          <!-- Minimalist Montreal Neighborhood Sector Labels -->
          <g class="map-sector-labels">
            <text
              v-for="lbl in sectorLabels"
              :key="lbl.name"
              :x="lbl.x"
              :y="lbl.y"
              text-anchor="middle"
              fill="var(--text-secondary)"
              font-family="var(--font-mono)"
              font-size="9.5"
              font-weight="700"
              letter-spacing="1.4"
              opacity="0.72"
            >
              {{ lbl.name }}
            </text>
          </g>

          <!-- PROJECT VERTEX MARKERS (STRICTLY LOCKED TO TRIANGULAR GRID VERTICES) -->
          <g
            v-for="proj in mappedProjects"
            :key="proj.id"
            class="map-vertex-pin"
            :class="{ active: activeProject?.id === proj.id }"
            :transform="`translate(${proj.vertex.x}, ${proj.vertex.y})`"
            role="button"
            tabindex="0"
            :aria-label="proj.titleLocalized"
            @click="selectProject(proj, true)"
            @keydown.enter="selectProject(proj, true)"
            @mouseenter="hoveredProjectId = proj.id"
            @mouseleave="hoveredProjectId = null"
          >
            <!-- Invisible Hit Target -->
            <circle r="22" fill="transparent" />

            <!-- Active Pulse Ring -->
            <circle
              v-if="activeProject?.id === proj.id"
              r="18"
              fill="var(--accent-soft)"
              stroke="var(--accent-primary)"
              stroke-width="1.4"
              stroke-dasharray="4 3"
            />

            <!-- PIN STYLE 01: ARCHITECTURAL CROSS X -->
            <g v-if="mapPin === 'cross'">
              <line x1="-10" y1="-10" x2="10" y2="10" stroke="var(--border-hard)" stroke-width="5.5" />
              <line x1="10" y1="-10" x2="-10" y2="10" stroke="var(--border-hard)" stroke-width="5.5" />
              <line x1="-9" y1="-9" x2="9" y2="9" stroke="var(--accent-primary)" stroke-width="3" />
              <line x1="9" y1="-9" x2="-9" y2="9" stroke="var(--accent-primary)" stroke-width="3" />
              <circle r="2.2" fill="var(--text-on-accent)" />
            </g>

            <!-- PIN STYLE 02: SURVEY DIAMOND -->
            <g v-else-if="mapPin === 'diamond'">
              <polygon
                points="0,-13 13,0 0,13 -13,0"
                fill="var(--accent-primary)"
                stroke="var(--border-hard)"
                stroke-width="2"
              />
              <polygon points="0,-6 6,0 0,6 -6,0" fill="var(--text-on-accent)" />
            </g>

            <!-- PIN STYLE 03: GEODETIC SURVEY TRIANGLE -->
            <g v-else-if="mapPin === 'triangle'">
              <polygon
                points="0,13 -12,-9 12,-9"
                fill="var(--accent-primary)"
                stroke="var(--border-hard)"
                stroke-width="2"
              />
              <circle cy="-2" r="2.6" fill="var(--text-on-accent)" />
            </g>

            <!-- PIN STYLE 04: CAD TARGET RETICLE -->
            <g v-else-if="mapPin === 'reticle'">
              <circle r="10" fill="var(--surface-solid)" stroke="var(--accent-primary)" stroke-width="2.2" />
              <line x1="-15" y1="0" x2="-6" y2="0" stroke="var(--accent-primary)" stroke-width="2" />
              <line x1="6" y1="0" x2="15" y2="0" stroke="var(--accent-primary)" stroke-width="2" />
              <line x1="0" y1="-15" x2="0" y2="-6" stroke="var(--accent-primary)" stroke-width="2" />
              <line x1="0" y1="6" x2="0" y2="15" stroke="var(--accent-primary)" stroke-width="2" />
              <circle r="3" fill="var(--accent-secondary)" />
            </g>

            <!-- PIN STYLE 05: HEXAGONAL BENCHMARK W/ INDEX -->
            <g v-else>
              <polygon
                points="0,-14 12,-7 12,7 0,14 -12,7 -12,-7"
                fill="var(--accent-primary)"
                stroke="var(--border-hard)"
                stroke-width="2"
              />
              <text
                y="3.5"
                text-anchor="middle"
                fill="var(--text-on-accent)"
                font-family="var(--font-mono)"
                font-size="8.5"
                font-weight="800"
              >
                {{ proj.indexLabel }}
              </text>
            </g>

            <!-- Crisp Floating Vertex Callout Tag (staggered directions so nearby Westmount tags never collide) -->
            <g :transform="proj.indexLabel === '02' ? 'translate(-124, -14)' : proj.indexLabel === '03' ? 'translate(-124, 18)' : 'translate(16, -14)'">
              <rect
                x="0"
                y="-11"
                width="108"
                height="18"
                fill="var(--surface-solid)"
                stroke="var(--border-hard)"
                stroke-width="1.2"
              />
              <text
                x="6"
                y="1"
                fill="var(--text-primary)"
                font-family="var(--font-mono)"
                font-size="8"
                font-weight="800"
              >
                {{ proj.indexLabel }} // {{ proj.titleLocalized.slice(0, 12).toUpperCase() }}
              </text>
            </g>
          </g>
        </svg>

        <!-- Floating Bottom Project Selector Strip (especially useful in `stage` layout) -->
        <div class="map-bottom-pills">
          <button
            v-for="proj in mappedProjects"
            :key="proj.id"
            type="button"
            class="map-proj-pill"
            :class="{ active: activeProject?.id === proj.id }"
            @click="selectProject(proj, true)"
          >
            <span>{{ proj.indexLabel }}</span>
            <span>{{ proj.titleLocalized }}</span>
          </button>
        </div>
      </div>

      <!-- CINEMATIC PROJECT PHOTO SHOWCASE PANEL (shown inline in `split`, `rail`, `top` layouts) -->
      <aside v-if="mapLayout !== 'stage' && activeProject" class="project-showcase-panel brutal-card">
        <div class="showcase-hero-stage">
          <img
            v-if="activeProject.galleryList[activePhotoIdx]"
            :src="activeProject.galleryList[activePhotoIdx]"
            :alt="activeProject.titleLocalized"
            class="showcase-hero-img"
            @click="isLightboxOpen = true"
          />
          <div v-else class="featured-photo-fallback">NO PHOTO AVAILABLE</div>

          <div class="showcase-stage-controls">
            <span class="showcase-counter">
              {{ String(activePhotoIdx + 1).padStart(2, '0') }} /
              {{ String(Math.max(1, activeProject.galleryList.length)).padStart(2, '0') }}
            </span>
            <div class="showcase-nav-btns">
              <button
                v-if="activeProject.galleryList.length > 1"
                type="button"
                class="stage-ctrl-btn"
                @click="prevPhoto"
              >
                ←
              </button>
              <button
                v-if="activeProject.galleryList.length > 1"
                type="button"
                class="stage-ctrl-btn"
                @click="nextPhoto"
              >
                →
              </button>
              <button type="button" class="stage-ctrl-btn" @click="isLightboxOpen = true">
                [ ⤢ ]
              </button>
            </div>
          </div>
        </div>

        <!-- Thumbnail Filmstrip -->
        <div v-if="activeProject.galleryList.length > 1" class="showcase-filmstrip">
          <button
            v-for="(url, i) in activeProject.galleryList"
            :key="i"
            type="button"
            class="filmstrip-thumb"
            :class="{ active: activePhotoIdx === i }"
            @click="activePhotoIdx = i"
          >
            <img :src="url" :alt="`${activeProject.titleLocalized} ${i + 1}`" />
          </button>
        </div>

        <!-- Project Dossier Copy -->
        <div class="showcase-dossier">
          <div class="showcase-meta-line">
            <span>PROJECT // {{ activeProject.indexLabel }}</span>
            <span>VERTEX [{{ activeProject.vertex.c }}, {{ activeProject.vertex.r }}]</span>
          </div>
          <h3>{{ activeProject.titleLocalized }}</h3>
          <p>{{ activeProject.descLocalized }}</p>
          <button type="button" class="btn-primary" @click="emit('go-contact')">
            {{ locale === 'fr' ? 'Demander un projet similaire →' : 'Request Similar Build →' }}
          </button>
        </div>
      </aside>
    </div>

    <!-- CINEMATIC FULLSCREEN FILMSTRIP LIGHTBOX MODAL -->
    <div v-if="isLightboxOpen && activeProject" class="modal-backdrop" @click.self="isLightboxOpen = false">
      <div class="modal-fullscreen-content lightbox-modal">
        <div class="modal-header">
          <div>
            <h2 class="modal-title">{{ activeProject.titleLocalized }}</h2>
            <p class="modal-desc">{{ activeProject.descLocalized }}</p>
          </div>
          <button class="close-btn" @click="isLightboxOpen = false">
            {{ t.map.close }} [ESC]
          </button>
        </div>

        <div class="lightbox-stage">
          <button
            v-if="activeProject.galleryList.length > 1"
            type="button"
            class="lightbox-arrow left"
            @click="prevPhoto"
          >
            ←
          </button>
          <img
            v-if="activeProject.galleryList[activePhotoIdx]"
            :src="activeProject.galleryList[activePhotoIdx]"
            :alt="activeProject.titleLocalized"
            class="lightbox-main-img"
          />
          <button
            v-if="activeProject.galleryList.length > 1"
            type="button"
            class="lightbox-arrow right"
            @click="nextPhoto"
          >
            →
          </button>
        </div>

        <div v-if="activeProject.galleryList.length > 1" class="showcase-filmstrip lightbox-strip">
          <button
            v-for="(url, i) in activeProject.galleryList"
            :key="i"
            type="button"
            class="filmstrip-thumb"
            :class="{ active: activePhotoIdx === i }"
            @click="activePhotoIdx = i"
          >
            <img :src="url" :alt="`${activeProject.titleLocalized} ${i + 1}`" />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
