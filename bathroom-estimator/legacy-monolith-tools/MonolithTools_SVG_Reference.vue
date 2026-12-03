<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { initializeApp } from 'firebase/app'
import { getFirestore, collection, getDocs } from 'firebase/firestore'

import sitePrepImage from './assets/excavator.jpg'
import foundationImage from './assets/icf.jpg'
import framingImage from './assets/nailgun.jpg'
import planningImage from './assets/planning.jpg'
import wrap from './assets/wrap.jpg'
import insulation from './assets/insulation.jpg'
import windowconst from './assets/windows.jpg'

const firebaseConfig = {
  apiKey: "AIzaSyDBax3ufpVoSW9mbjgNx2S_zeGaQ8Uzrmk",
  authDomain: "monolith-4fa4b.firebaseapp.com",
  projectId: "monolith-4fa4b",
  storageBucket: "monolith-4fa4b.firebasestorage.app",
  messagingSenderId: "787698662499",
  appId: "1:787698662499:web:eb9588e4559b2a7c94cc56",
  measurementId: "G-BZKXCR0TSE"
};

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

const activeTab = ref('home') 
const activeTimeline = ref('new') 
const selectedProject = ref(null)
const loadedGallery = ref([]) 
let map = null

const projects = ref([
  {
    id: '1', 
    title: 'House Reconstruction - Westmount Surrey Gardens',
    description: 'House reconstruction, structural wood framing, and ICF house extension.',
    coordinates: { lat: 45.49152, lng: -73.614106 },
    gallery: [
      'https://firebasestorage.googleapis.com/v0/b/monolith-4fa4b.firebasestorage.app/o/projects%2Fwestmount-surrey-1.jpg?alt=media&token=bcb3a4b1-de07-4638-892a-5b976dd6b086',
    ]
  }
])

const estimateTasks = ref([
  { id: 'footing', name: 'Post-Excavation Prep & Footings', basePrice: 15, sqft: 1000, selected: false },
  { id: 'icf', name: 'ICF Foundation & Concrete Slabs', basePrice: 35, sqft: 1000, selected: false },
  { id: 'framing', name: 'Structural Framing (Wood / ICF)', basePrice: 25, sqft: 1000, selected: false },
  { id: 'drilling', name: 'Core Drilling & Utility Penetration', basePrice: 300, holes: 1, selected: false },
  { id: 'roof', name: 'Roof Structure & Decking', basePrice: 20, sqft: 1000, selected: false },
  { id: 'envelope', name: 'Building Envelope & Sheathing', basePrice: 12, sqft: 1000, selected: false },
  { id: 'exterior', name: 'Exterior Finishes (Windows/Doors/Shingles)', basePrice: 200, windows: 1, selected: false },
  { id: 'insulation', name: 'Interior Insulation & Vapor Barrier', basePrice: 8, sqft: 1000, selected: false },
  { id: 'drywall', name: 'Drywall Hanging', basePrice: 10, sqft: 1000, selected: false },
  { id: 'underpinning', name: 'Underpinning & Foundation (Renovation)', basePrice: 45, sqft: 1000, selected: false },
  { id: 'floors', name: 'Floor Leveling & Replacement (Renovation)', basePrice: 18, sqft: 1000, selected: false }
])

const totalEstimate = computed(() => {
  return estimateTasks.value.reduce((sum, task) => {
    if (task.selected) {
      if (task.id === 'drilling') return sum + (task.basePrice * task.holes)
      if (task.id === 'exterior') return sum + (task.basePrice * task.windows)
      return sum + (task.basePrice * (Number(task.sqft) || 0) * 1.15)
    }
    return sum
  }, 0)
})

const formatCurrency = (val) => new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(val)
const formatRate = (basePrice) => (basePrice * 1.15).toFixed(2)

// ==========================================
// TOOLS MODULE: STAIRS CALCULATOR
// ==========================================
const activeTool = ref('stairs') 
const mountType = ref('standard') 
const stairViewState = ref(0) 

const toggleStairView = () => {
  stairViewState.value = stairViewState.value === 0 ? 1 : 0
}

const heightWhole = ref(108) 
const heightSixteenth = ref(0)
const stairWidthInches = ref(36) 

const targetRiser = ref(7.0)
const targetRun = ref(10.0)
const treadThickness = ref(1.0)
const riserMaterialThickness = ref(0.75)
const nosingProjection = ref(1.0) 

const maxRunRestriction = ref(150) 
const headroomOpeningLength = ref(120) 

const floorThickness = ref(10) 
const headroomReq = ref(78)    

const toFraction = (decimalInches) => {
  if (isNaN(decimalInches)) return '0"'
  const whole = Math.floor(decimalInches)
  const remainder = decimalInches - whole
  const sixteenths = Math.round(remainder * 16)

  if (sixteenths === 0) return `${whole}"`
  if (sixteenths === 16) return `${whole + 1}"`

  let num = sixteenths
  let den = 16
  while (num % 2 === 0 && den % 2 === 0) {
    num /= 2
    den /= 2
  }
  if (whole === 0) return `${num}/${den}"`
  return `${whole} ${num}/${den}"`
}

const stairCalc = computed(() => {
  const height = Number(heightWhole.value) + (Number(heightSixteenth.value) / 16)
  if (height <= 0) return null

  let idealRisers = Math.round(height / (Number(targetRiser.value) || 7.0))
  let risers = Math.max(1, idealRisers)
  let actualRise = height / risers
  
  if (actualRise > 7.875) {
    risers = Math.ceil(height / 7.875)
    actualRise = height / risers
  }

  let run = Number(targetRun.value) || 10
  let treads = mountType.value === 'standard' ? risers - 1 : risers
  let totalRun = treads * run
  
  let stringerLength = Math.sqrt(Math.pow(height, 2) + Math.pow(totalRun, 2))
  let angleRad = Math.atan(actualRise / run)
  let angleDeg = angleRad * (180 / Math.PI)
  let stringerHeight = actualRise + run 

  let firstRise = actualRise - Number(treadThickness.value)
  let hyp = Math.sqrt(run * run + actualRise * actualRise)
  let throatDepth = 11.25 - (actualRise * run / hyp) - 1.5

  let minWidthInches = 860 / 25.4
  let stringerCount = stairWidthInches.value > 47 ? 4 : (stairWidthInches.value > 35 ? 3 : 2)
  let widthValid = stairWidthInches.value >= minWidthInches
  let runValid = totalRun <= Number(maxRunRestriction.value)
  let throatValid = throatDepth >= 3.5

  return { 
    risers, 
    actualRise, 
    firstRise,
    treads, 
    run, 
    totalRun, 
    stringerLength, 
    height, 
    angleDeg, 
    stringerHeight,
    stringerCount,
    widthValid,
    runValid,
    throatValid,
    throatDepth
  }
})

const stairSvgPath = computed(() => {
  if (!stairCalc.value) return ''
  const { risers, actualRise, firstRise, treads, run, totalRun, height } = stairCalc.value
  
  let d = `M 0 ${height}` 
  let curY = height
  let curX = 0

  curY -= firstRise
  d += ` L ${curX} ${curY}`

  for (let i = 0; i < treads; i++) {
    curX += run
    d += ` L ${curX} ${curY}`
    curY -= actualRise
    d += ` L ${curX} ${curY}`
  }

  const hyp = Math.sqrt(run * run + actualRise * actualRise)
  const dx = 11.25 * (actualRise / hyp)
  const dy = 11.25 * (run / hyp)
  
  const bottomEdgeY_at_totalRun = height - firstRise + dy - (actualRise / run) * (totalRun - dx)
  d += ` L ${totalRun} ${bottomEdgeY_at_totalRun}`

  const x_bottom = -run + dy * (run / actualRise) + dx
  d += ` L ${Math.max(0, x_bottom)} ${height}`
  d += ` Z`
  
  return d
})

const boardPolygon = computed(() => {
  if (!stairCalc.value) return ''
  const { actualRise, run, totalRun, height } = stairCalc.value
  
  const hyp = Math.sqrt(run * run + actualRise * actualRise)
  const dx = 11.25 * (actualRise / hyp)
  const dy = 11.25 * (run / hyp)
  
  const pad = run 
  const startX = -pad
  const startY = (-actualRise / run) * startX + (height - actualRise)
  
  const endX = totalRun + (pad * 0.5)
  const endY = (-actualRise / run) * endX + (height - actualRise)
  
  return `${startX},${startY} ${endX},${endY} ${endX + dx},${endY + dy} ${startX + dx},${startY + dy}`
})

const stairSvgViewBox = computed(() => {
  if (!stairCalc.value) return '0 0 100 100'
  const padX = stairCalc.value.totalRun * 0.35 + 20
  const padY = stairCalc.value.height * 0.35 + 20
  return `-${padX * 0.4} -${padY * 0.5} ${stairCalc.value.totalRun + padX} ${stairCalc.value.height + padY}`
})

const dynamicStroke = computed(() => Math.max(0.5, (stairCalc.value?.height || 100) * 0.005))
const dynamicFontSize = computed(() => Math.max(3, (stairCalc.value?.height || 100) * 0.035))

const boardTextCenterY = computed(() => {
  if (!stairCalc.value) return 0
  const { actualRise, run, totalRun, height } = stairCalc.value
  const topEdgeY = height - actualRise - (totalRun / 2) * (actualRise / run)
  const hyp = Math.sqrt(run * run + actualRise * actualRise)
  return topEdgeY + (11.25 * (run / hyp)) / 2
})

// ==========================================
// TOOLS MODULE: CONCRETE VOLUME ESTIMATOR
// ==========================================
const concLength = ref(20) 
const concWidth = ref(15)  
const concThicknessInches = ref(4) 
const concWastePercent = ref(7) 

const concreteCalc = computed(() => {
  const l = Number(concLength.value) || 0
  const w = Number(concWidth.value) || 0
  const t = Number(concThicknessInches.value) || 0
  const waste = Number(concWastePercent.value) || 0

  if (l <= 0 || w <= 0 || t <= 0) return null

  const cubicFeet = l * w * (t / 12)
  const cubicFeetWithWaste = cubicFeet * (1 + waste / 100)
  const cubicYards = cubicFeetWithWaste / 27
  const bags80lb = Math.ceil(cubicFeetWithWaste / 0.60)
  const bags60lb = Math.ceil(cubicFeetWithWaste / 0.45)

  return {
    cubicFeet: cubicFeetWithWaste,
    cubicYards,
    bags80lb,
    bags60lb
  }
})

// ==========================================
// TOOLS MODULE: ROOF PITCH & RAFTER CALCULATOR (MYCARPENTRY STYLE)
// ==========================================
const roofMode = ref('pitch') 
const roofInputRise = ref(72) 
const roofInputRun = ref(12)  
const roofInputPitch = ref(6) 
const roofOverhang = ref(12)  
const hoveredRoofPart = ref(null)

const roofCalc = computed(() => {
  let riseInches = Number(roofInputRise.value) || 0
  let runFt = Number(roofInputRun.value) || 12
  let pitchX = Number(roofInputPitch.value) || 6
  let overhangInches = Number(roofOverhang.value) || 0

  let pitchRatio = 6
  let totalRiseInches = 0
  let commonRafterInches = 0
  let angleDeg = 0
  let slopePercent = 0

  if (roofMode.value === 'pitch') {
    const runInches = runFt * 12
    if (runInches > 0) {
      pitchRatio = (riseInches / runInches) * 12
      totalRiseInches = riseInches
      const hypInches = Math.sqrt(runInches * runInches + riseInches * riseInches)
      commonRafterInches = hypInches
      const rad = Math.atan(riseInches / runInches)
      angleDeg = rad * (180 / Math.PI)
      slopePercent = (riseInches / runInches) * 100
    }
  } else if (roofMode.value === 'rise') {
    const runInches = runFt * 12
    totalRiseInches = runInches * (pitchX / 12)
    pitchRatio = pitchX
    const hypInches = Math.sqrt(runInches * runInches + totalRiseInches * totalRiseInches)
    commonRafterInches = hypInches
    const rad = Math.atan(pitchX / 12)
    angleDeg = rad * (180 / Math.PI)
    slopePercent = (pitchX / 12) * 100
  } else if (roofMode.value === 'run') {
    totalRiseInches = riseInches
    pitchRatio = pitchX
    if (pitchX > 0) {
      const runInches = riseInches / (pitchX / 12)
      runFt = runInches / 12
      const hypInches = Math.sqrt(runInches * runInches + riseInches * riseInches)
      commonRafterInches = hypInches
      const rad = Math.atan(pitchX / 12)
      angleDeg = rad * (180 / Math.PI)
      slopePercent = (pitchX / 12) * 100
    }
  }

  const slopeMultiplier = Math.sqrt(pitchRatio * pitchRatio + 144) / 12
  const overhangSlopeInches = overhangInches * slopeMultiplier
  const totalRafterLengthInches = commonRafterInches + overhangSlopeInches

  return {
    pitchRatio: pitchRatio.toFixed(2),
    pitchDisplay: `${Math.round(pitchRatio)}:12`,
    totalRiseInches,
    totalRiseFt: totalRiseInches / 12,
    runFt,
    commonRafterInches,
    totalRafterLengthInches,
    angleDeg,
    slopePercent,
    plumbAngle: (90 - angleDeg).toFixed(1),
    seatAngle: angleDeg.toFixed(1)
  }
})

const formatFtIn = (ftDecimal) => {
  if (isNaN(ftDecimal) || ftDecimal <= 0) return '0"'
  const feet = Math.floor(ftDecimal)
  const remainingInches = (ftDecimal - feet) * 12
  const wholeInches = Math.floor(remainingInches)
  const sixteenths = Math.round((remainingInches - wholeInches) * 16)
  
  if (feet === 0) return `${wholeInches} ${sixteenths > 0 ? sixteenths + '/16' : ''}"`
  return `${feet}' ${wholeInches}"`
}

const formatInchesToDetailed = (totalInches) => {
  if (isNaN(totalInches) || totalInches <= 0) return '0"'
  const ft = Math.floor(totalInches / 12)
  const inches = Math.floor(totalInches % 12)
  const remainder = totalInches - Math.floor(totalInches)
  const sixteenths = Math.round(remainder * 16)
  if (ft === 0) return `${inches} ${sixteenths > 0 ? sixteenths + '/16' : ''}"`
  return `${ft}' ${inches} ${sixteenths > 0 ? sixteenths + '/16' : ''}"`
}

const newBuildSteps = [
  { title: 'Post-Excavation Prep', desc: 'Footings, French drains, exterior wall waterproofing membranes, and crushed stone backfill.', image: sitePrepImage },
  { title: 'ICF Foundation & Slabs', desc: 'Building ICF walls, rigid insulation, radon barriers, and garage/house slab pours.', image: foundationImage },
  { title: 'Structural Framing', desc: 'Floor joist systems, subfloors, and framing exterior/interior walls.', image: framingImage },
  { title: 'Waterproofing Envelope', desc: 'Exterior sheathing and weather barrier (house wrap/Tyvek) application.', image: wrap },
  { title: 'Windows and Doors', desc: 'Installing exterior doors, windows, roofing shingles, soffits, and fascia.', image: windowconst },
  { title: 'Interior Insulation', desc: 'Wall and ceiling thermal insulation (batt/spray foam) and interior polyethylene vapor barriers.', image: insulation },
]

const renovationSteps = [
  { title: 'Structural Assessment & Demo', desc: 'Shoring up existing structures and executing controlled demolition.', image: planningImage },
  { title: 'Underpinning & Foundation', desc: 'Lowering basement slabs, underpinning existing footings, and repairing concrete.', image: foundationImage },
  { title: 'Floor Leveling & Replacement', desc: 'Replacing rotten joists, subfloor reinforcement, and pouring self-leveling concrete.', image: './assets/floor-leveling.jpg' },
  { title: 'Structural Reframing', desc: 'Installing flush steel I-beams or LVL headers to create open-concept living spaces.', image: framingImage },
  { title: 'Mechanical Core Updates', desc: 'New core drilling for modernized HVAC, plumbing stacks, and electrical main lines before closing walls.', image: './assets/coredrill.jpg' },
  { title: 'Insulation & Drywall', desc: 'Bringing old wall assemblies up to modern energy codes and hanging new drywall boards.', image: insulation }
]

const timelineContainer = ref(null)
const scrollProgress = ref(0)
const activeNodes = ref([])

const handleScroll = () => {
  if (!timelineContainer.value || activeTab.value !== 'home') return
  const rect = timelineContainer.value.getBoundingClientRect()
  const triggerPoint = window.innerHeight / 2
  
  let progress = ((triggerPoint - rect.top) / rect.height) * 100
  scrollProgress.value = Math.max(0, Math.min(100, progress))

  const nodes = timelineContainer.value.querySelectorAll('.timeline-row')
  nodes.forEach((node, index) => {
    const nodeCenter = node.getBoundingClientRect().top + (node.getBoundingClientRect().height / 2)
    if (nodeCenter <= triggerPoint && !activeNodes.value.includes(index)) {
      activeNodes.value.push(index)
    } else if (nodeCenter > triggerPoint && activeNodes.value.includes(index)) {
      activeNodes.value = activeNodes.value.filter(i => i !== index)
    }
  })
}

const glowingOrbIcon = L.divIcon({ className: 'custom-map-pin', html: `<div class="glowing-orb"></div>`, iconSize: [20, 20], iconAnchor: [10, 10] })

const fetchProjects = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'projects'))
    const fetched = []
    querySnapshot.forEach((doc) => fetched.push({ id: doc.id, ...doc.data() }))
    if (fetched.length > 0) {
      projects.value = fetched
      if (map) renderMarkers()
    }
  } catch (e) {
    console.warn("Using fallback Montreal map data.", e)
  }
}

const openProjectModal = (p) => {
  selectedProject.value = p
  loadedGallery.value = [] 
  p.gallery.forEach((url, i) => {
    const img = new Image()
    img.onload = () => {
      loadedGallery.value.push({ id: i, url: url, orientation: img.naturalHeight > img.naturalWidth ? 'portrait' : 'landscape' })
      loadedGallery.value.sort((a, b) => a.id - b.id)
    }
    img.src = url
  })
}

const renderMarkers = () => {
  projects.value.forEach((p) => {
    if (p.coordinates?.lat && p.coordinates?.lng) {
      const marker = L.marker([p.coordinates.lat, p.coordinates.lng], { icon: glowingOrbIcon }).addTo(map)
      marker.on('click', () => openProjectModal(p))
    }
  })
}

const initMap = () => {
  if (map) return
  map = L.map('montreal-map', {
    maxBounds: L.latLngBounds([45.35, -74.05], [45.75, -73.40]), maxBoundsViscosity: 1.0, minZoom: 10,
  }).setView([45.5017, -73.5673], 11)
  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { maxZoom: 19 }).addTo(map)
  renderMarkers()
}

const switchTab = (tab) => {
  activeTab.value = tab
  if (tab === 'projects') setTimeout(() => { initMap(); if (map) map.invalidateSize() }, 100)
}

const closeProject = () => { selectedProject.value = null; loadedGallery.value = [] }
const handleKeyDown = (e) => { if (e.key === 'Escape' && selectedProject.value) closeProject() }

onMounted(() => {
  fetchProjects()
  window.addEventListener('scroll', handleScroll)
  window.addEventListener('keydown', handleKeyDown)
})
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('keydown', handleKeyDown)
})
</script>

<template>
  <div class="site-wrapper">
    <header class="main-header">
      <div class="header-container">
        <div class="brand">
          <span class="brand-title">MONOLITH CONSTRUCTIONS</span>
          <span class="rbq-badge">RBQ Verified</span>
        </div>
        <nav class="nav-menu">
          <button :class="{ active: activeTab === 'home' }" @click="switchTab('home')">Home Page</button>
          <button :class="{ active: activeTab === 'projects' }" @click="switchTab('projects')">Projects Map</button>
          <button :class="{ active: activeTab === 'estimates' }" @click="switchTab('estimates')">Estimates</button>
        </nav>
      </div>
    </header>

    <!-- HOME PAGE -->
    <main v-if="activeTab === 'home'" class="page-content">
      <section class="hero-summary">
        <h1>Rough Framing & ICF Specialists</h1>
        <p>From post-excavation footings to complete structural envelope sealing. Specialized in Insulated Concrete Forms (ICF) and wooden framing.</p>
      </section>

      <section class="timeline-section">
        <h2 class="section-title">01. Construction Timeline Scope</h2>
        
        <div class="timeline-tabs">
          <button :class="{ active: activeTimeline === 'new' }" @click="activeTimeline = 'new'">New House</button>
          <button :class="{ active: activeTimeline === 'renovation' }" @click="activeTimeline = 'renovation'">Old House</button>
        </div>

        <div class="vertical-timeline" ref="timelineContainer">
          <div class="timeline-line-bg"></div>
          <div class="timeline-line-fill" :style="{ height: scrollProgress + '%' }"></div>
          
          <div 
            v-for="(item, index) in (activeTimeline === 'new' ? newBuildSteps : renovationSteps)" 
            :key="index" 
            class="timeline-row"
            :class="[{ 'is-active': activeNodes.includes(index) }, index % 2 === 0 ? 'row-even' : 'row-odd']"
          >
            <div class="timeline-left">
              <div v-if="index % 2 === 0" class="timeline-details timeline-card">
                <h3>{{ item.title }}</h3>
                <p>{{ item.desc }}</p>
              </div>
              <div v-else class="timeline-image-wrapper">
                <img :src="item.image" alt="Process representation" />
              </div>
            </div>

            <div class="timeline-marker">
              <div class="circle-node"></div>
            </div>

            <div class="timeline-right">
              <div v-if="index % 2 === 0" class="timeline-image-wrapper">
                <img :src="item.image" alt="Process representation" />
              </div>
              <div v-else class="timeline-details timeline-card">
                <h3>{{ item.title }}</h3>
                <p>{{ item.desc }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" class="form-section">
        <h2 class="section-title">02. Request Project Evaluation</h2>
        <form action="https://formspree.io/f/xaqvbnyg" method="POST" class="blueprint-form">
          <div class="form-grid">
            <div class="input-group">
              <label>Client Name</label>
              <input type="text" name="name" required />
            </div>
            <div class="input-group">
              <label>Email Address</label>
              <input type="email" name="email" required />
            </div>
            <div class="input-group">
              <label>Project Location</label>
              <input type="text" name="location" placeholder="e.g., Montreal, QC" required />
            </div>
            <div class="input-group">
              <label>Project Type</label>
              <select name="type" required>
                <option value="" disabled selected>Select Scope...</option>
                <option value="new-foundation">New Build: Foundation / Slabs</option>
                <option value="new-framing">New Build: Framing & Envelope</option>
                <option value="renovation-underpinning">Reno: Underpinning & Floors</option>
                <option value="renovation-structural">Reno: Structural Mods</option>
                <option value="full-scope">Full Scope Post-Excavation</option>
              </select>
            </div>
          </div>
          <div class="input-group mt-4">
            <label>Scope of Work</label>
            <textarea name="message" rows="4" placeholder="Detail structural requirements, square footage..." required></textarea>
          </div>
          <button type="submit" class="submit-btn">TRANSMIT INQUIRY</button>
        </form>
      </section>
    </main>

    <!-- ESTIMATES TAB -->
    <main v-if="activeTab === 'estimates'" class="page-content estimates-page">
      <section class="hero-summary">
        <h1>Project Cost Estimator</h1>
        <p>Select required scopes and input square footage to generate an itemized baseline breakdown (market average adjusted with a 15% margin).</p>
      </section>

      <div class="estimator-stack">
        <div v-for="task in estimateTasks" :key="task.id" class="estimate-row-item" :class="{ 'selected': task.selected }">
          <div class="estimate-row-main">
            <label class="checkbox-container">
              <input type="checkbox" v-model="task.selected" />
              <span class="checkmark"></span>
              <span class="task-name">{{ task.name }}</span>
            </label>
            <div v-if="task.selected" class="estimate-inputs">
              <input type="number" v-model.number="task.sqft" min="100" step="50" class="sqft-input" />
              <span class="unit-label">sqft</span>
            </div>
          </div>
          <div v-if="task.selected" class="estimate-breakdown">
            <span>{{ task.sqft || 0 }} sqft @ ${{ formatRate(task.basePrice) }} per sqft (incl. 15% margin)</span>
            <strong>{{ formatCurrency(task.basePrice * (task.sqft || 0) * 1.15) }}</strong>
          </div>
        </div>

        <div class="estimate-row-item grand-total-row">
          <div class="estimate-row-main">
            <span class="task-name grand-total-title">Grand Total Estimate</span>
            <span class="footer-total-price">{{ formatCurrency(totalEstimate) }}</span>
          </div>
        </div>
      </div>
    </main>

    <!-- TOOLS TAB -->
    <main v-if="activeTab === 'tools'" class="page-content tools-page">
      <!-- Horizontal Tool Selection Bar at Top -->
      <div class="tools-header-tabs">
        <button :class="{ active: activeTool === 'stairs' }" @click="activeTool = 'stairs'">Stairs Stringer</button>
        <button :class="{ active: activeTool === 'concrete' }" @click="activeTool = 'concrete'">Concrete Volume</button>
        <button :class="{ active: activeTool === 'roof' }" @click="activeTool = 'roof'">Roof Pitch</button>
      </div>

      <!-- STAIRS TOOL WORKSPACE -->
      <div class="tools-workspace" v-if="activeTool === 'stairs'">
        <div class="tool-header">
          <h3>Stringer Cut Visualizer & Diagram Specs</h3>
          <span class="code-ref">Ref: RBQ / NBC Section 9.8</span>
        </div>

        <div class="stairs-tool-grid">
          <div class="tool-inputs-column">
            <div class="input-group">
              <label>Mounting Config</label>
              <div class="mount-toggle-group">
                <button :class="{ active: mountType === 'standard' }" @click="mountType = 'standard'">Standard</button>
                <button :class="{ active: mountType === 'flush' }" @click="mountType = 'flush'">Flush</button>
              </div>
            </div>

            <div class="input-group">
              <label>Total Rise (Inches & 1/16th)</label>
              <div class="inch-fraction-inputs">
                <input type="number" v-model.number="heightWhole" min="1" step="1" class="inch-input" placeholder="Inches" />
                <span class="separator-inch">&</span>
                <select v-model.number="heightSixteenth" class="fraction-select">
                  <option v-for="n in 17" :value="n-1">{{ n-1 === 0 ? '0/16' : `${n-1}/16` }}</option>
                </select>
              </div>
            </div>

            <div class="input-group">
              <label>Stair Width (in) [Min 34"]</label>
              <input type="number" v-model.number="stairWidthInches" min="24" step="1" class="inch-input" />
            </div>

            <div class="input-group">
              <label>Target Riser (in)</label>
              <input type="number" v-model.number="targetRiser" min="5" max="7.875" step="0.125" class="inch-input" />
            </div>

            <div class="input-group">
              <label>Target Tread Run (in)</label>
              <input type="number" v-model.number="targetRun" min="8" max="14" step="0.5" class="inch-input" />
            </div>

            <div class="input-group">
              <label>Tread Thickness (in)</label>
              <input type="number" v-model.number="treadThickness" min="0.5" max="3" step="0.25" class="inch-input" />
            </div>

            <div class="input-group">
              <label>Nosing Projection (in)</label>
              <input type="number" v-model.number="nosingProjection" min="0" max="2" step="0.25" class="inch-input" />
            </div>

            <div class="input-group">
              <label>Max Run Constraint (in)</label>
              <input type="number" v-model.number="maxRunRestriction" min="50" max="300" step="5" class="inch-input" />
            </div>

            <div v-if="stairCalc" class="compliance-alerts">
              <div class="alert-badge" :class="stairWidthInches >= 33.86 ? 'success' : 'error'">
                Width: {{ stairWidthInches }}" ({{ stairWidthInches >= 33.86 ? 'Compliant >= 34"' : 'Too Narrow!' }})
              </div>
              <div class="alert-badge" :class="stairCalc.runValid ? 'success' : 'error'">
                Run: {{ toFraction(stairCalc.totalRun) }} ({{ stairCalc.runValid ? 'Within Limit' : 'Exceeds Limit!' }})
              </div>
              <div class="alert-badge" :class="stairCalc.throatValid ? 'success' : 'error'">
                Throat: {{ stairCalc.throatDepth.toFixed(1) }}" ({{ stairCalc.throatValid ? 'Safe' : 'Too Thin (<3.5")' }})
              </div>
              <div class="alert-badge info">
                Stringers: {{ stairCalc.stringerCount }}
              </div>
            </div>
          </div>

          <div class="tool-outputs-column">
            <div class="results-grid" v-if="stairCalc">
              <div class="result-box">
                <span class="res-label">Total Rise</span>
                <span class="res-value latex-highlight">{{ toFraction(stairCalc.height) }}</span>
              </div>
              <div class="result-box">
                <span class="res-label">Total Run</span>
                <span class="res-value">{{ toFraction(stairCalc.totalRun) }}</span>
              </div>
              <div class="result-box">
                <span class="res-label">
                  Unit Rise / Run
                  <span class="info-tooltip">
                    ?
                    <span class="tooltip-text">
                      <strong>Code Limits (NBC / RBQ):</strong><br>
                      • Riser bounds: 5 to 7 7/8"<br>
                      • Run bounds: 9 1/4" to 14"<br>
                      • First riser adjusted for tread thickness.<br>
                      • Max Rise/Run variance within 1/4" between steps.
                    </span>
                  </span>
                </span>
                <span class="res-value">{{ toFraction(stairCalc.actualRise) }} / {{ toFraction(stairCalc.run) }}</span>
              </div>
              <div class="result-box">
                <span class="res-label">Stringer Length</span>
                <span class="res-value">{{ toFraction(stairCalc.stringerLength) }}</span>
              </div>
              <div class="result-box">
                <span class="res-label">Angle / Pitch</span>
                <span class="res-value">{{ stairCalc.angleDeg.toFixed(1) }}°</span>
              </div>
            </div>

            <div class="svg-canvas-container interactive" v-if="stairCalc" @click="toggleStairView">
              <div class="view-indicator">
                <strong>{{ stairViewState === 0 ? 'Assembly Side View:' : 'Cutout Guide:' }}</strong> 
                {{ stairViewState === 0 ? 'Click to show 2x12 Overlay' : 'Click to hide Layout & Dimensions' }}
              </div>
              
              <svg class="stair-blueprint" width="100%" height="100%" :viewBox="stairSvgViewBox" preserveAspectRatio="xMidYMid meet">
                <g class="structural-context">
                  <rect :x="stairCalc.totalRun" y="0" width="25" :height="stairCalc.height + floorThickness" fill="rgba(148, 163, 184, 0.4)" />
                  <rect :x="-(stairCalc.totalRun * 0.3)" :y="stairCalc.height" :width="stairCalc.totalRun * 1.5 + 10" height="12" fill="rgba(148, 163, 184, 0.4)" />
                </g>

                <g v-if="stairViewState === 0">
                  <path class="dim-line" :stroke-width="dynamicStroke" :d="`M -15 0 L -15 ${stairCalc.height}`" />
                  <path class="dim-tick" :stroke-width="dynamicStroke" d="M -20 0 L -10 0" />
                  <path class="dim-tick" :stroke-width="dynamicStroke" :d="`M -20 ${stairCalc.height} L -10 ${stairCalc.height}`" />
                  <text class="dim-text" :font-size="dynamicFontSize" x="-23" :y="stairCalc.height / 2" text-anchor="middle" :transform="`rotate(-90, -23, ${stairCalc.height/2})`">
                    total rise: {{ toFraction(stairCalc.height) }}
                  </text>

                  <path class="dim-line" :stroke-width="dynamicStroke" :d="`M 0 ${stairCalc.height + 25} L ${stairCalc.totalRun} ${stairCalc.height + 25}`" />
                  <path class="dim-tick" :stroke-width="dynamicStroke" :d="`M 0 ${stairCalc.height + 15} L 0 ${stairCalc.height + 35}`" />
                  <path class="dim-tick" :stroke-width="dynamicStroke" :d="`M ${stairCalc.totalRun} ${stairCalc.height + 15} L ${stairCalc.totalRun} ${stairCalc.height + 35}`" />
                  <text class="dim-text" :font-size="dynamicFontSize" :x="stairCalc.totalRun / 2" :y="stairCalc.height + 35 + dynamicFontSize" text-anchor="middle">
                    total run: {{ toFraction(stairCalc.totalRun) }}
                  </text>
                </g>

                <g v-if="stairViewState === 1">
                  <polygon :points="boardPolygon" fill="rgba(245, 222, 179, 0.45)" stroke="#111827" :stroke-width="dynamicStroke * 0.5" stroke-dasharray="2, 2" />
                  
                  <g :transform="`rotate(${-stairCalc.angleDeg}, ${stairCalc.totalRun / 2}, ${boardTextCenterY})`">
                     <text class="dim-text" fill="#4b5563" :font-size="dynamicFontSize * 1.2" :x="stairCalc.totalRun / 2" :y="boardTextCenterY" text-anchor="middle">
                       Requires 2x12 - Min Length: {{ toFraction(stairCalc.stringerLength + 10) }}
                     </text>
                  </g>

                  <path class="dim-line" :stroke-width="dynamicStroke * 0.5" :d="`M 0 ${stairCalc.height - stairCalc.actualRise - 4} L ${stairCalc.run} ${stairCalc.height - stairCalc.actualRise - 4}`" />
                  <text class="dim-detail" :font-size="dynamicFontSize * 0.8" :x="stairCalc.run / 2" :y="stairCalc.height - stairCalc.actualRise - (dynamicFontSize * 0.4)" text-anchor="middle">
                    {{ toFraction(stairCalc.run) }} run
                  </text>

                  <path class="dim-line" :stroke-width="dynamicStroke * 0.5" :d="`M -4 ${stairCalc.height} L -4 ${stairCalc.height - stairCalc.actualRise}`" />
                  <text class="dim-detail" :font-size="dynamicFontSize * 0.8" x="-6" :y="stairCalc.height - (stairCalc.actualRise / 2)" text-anchor="end">
                    {{ toFraction(stairCalc.actualRise) }} rise
                  </text>
                </g>

                <path class="stair-path-fill" :d="stairSvgPath" fill="rgba(255, 69, 0, 0.1)" stroke="#FF4500" :stroke-width="dynamicStroke * 1.5" stroke-linejoin="round" />

                <g v-if="stairViewState === 0" class="treads">
                  <template v-for="i in stairCalc.treads">
                    <rect :x="(i - 1) * stairCalc.run - 0.5" :y="stairCalc.height - (i * stairCalc.actualRise) - 1" :width="stairCalc.run + 1" :height="dynamicStroke * 1.5" fill="#FF4500" />
                  </template>
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- CONCRETE TOOL WORKSPACE -->
      <div class="tools-workspace" v-if="activeTool === 'concrete'">
        <div class="tool-header">
          <h3>Concrete Volume Estimator</h3>
          <span class="code-ref">Ref: Slabs, Footings & Pours</span>
        </div>

        <div class="stairs-tool-grid">
          <div class="tool-inputs-column">
            <div class="input-group">
              <label>Slab Length (ft)</label>
              <input type="number" v-model.number="concLength" min="1" step="1" class="inch-input" />
            </div>

            <div class="input-group">
              <label>Slab Width (ft)</label>
              <input type="number" v-model.number="concWidth" min="1" step="1" class="inch-input" />
            </div>

            <div class="input-group">
              <label>Thickness (Inches)</label>
              <input type="number" v-model.number="concThicknessInches" min="1" max="36" step="0.5" class="inch-input" />
            </div>

            <div class="input-group">
              <label>Waste Factor (%)</label>
              <input type="number" v-model.number="concWastePercent" min="0" max="25" step="1" class="inch-input" />
            </div>
          </div>

          <div class="tool-outputs-column" v-if="concreteCalc">
            <div class="results-grid">
              <div class="result-box">
                <span class="res-label">Cubic Yards (Ready-Mix)</span>
                <span class="res-value latex-highlight">{{ concreteCalc.cubicYards.toFixed(2) }} yd³</span>
              </div>
              <div class="result-box">
                <span class="res-label">Total Volume</span>
                <span class="res-value">{{ concreteCalc.cubicFeet.toFixed(1) }} ft³</span>
              </div>
              <div class="result-box">
                <span class="res-label">80 lb Bags Needed</span>
                <span class="res-value">{{ concreteCalc.bags80lb }} bags</span>
              </div>
              <div class="result-box">
                <span class="res-label">60 lb Bags Needed</span>
                <span class="res-value">{{ concreteCalc.bags60lb }} bags</span>
              </div>
            </div>

            <div class="svg-canvas-container">
              <div class="view-indicator"><strong>Isometric Blueprint:</strong> Slab Volumetric Schematic</div>
              <svg width="100%" height="100%" viewBox="-50 -50 400 300" preserveAspectRatio="xMidYMid meet">
                <line x1="-50" y1="50" x2="350" y2="50" stroke="rgba(14, 165, 233, 0.15)" stroke-dasharray="3,3" />
                <line x1="100" y1="-50" x2="100" y2="250" stroke="rgba(14, 165, 233, 0.15)" stroke-dasharray="3,3" />

                <g transform="translate(100, 80)">
                  <polygon points="0,-40 120,20 0,80 -120,20" fill="rgba(14, 165, 233, 0.15)" stroke="#0ea5e9" stroke-width="1.5" />
                  <polygon points="120,20 0,80 0,110 120,50" fill="rgba(14, 165, 233, 0.25)" stroke="#0ea5e9" stroke-width="1.5" />
                  <polygon points="-120,20 0,80 0,110 -120,50" fill="rgba(14, 165, 233, 0.35)" stroke="#0ea5e9" stroke-width="1.5" />

                  <text x="60" y="-15" fill="#0ea5e9" font-size="11" font-weight="900" text-anchor="middle">Width: {{ concWidth }} ft</text>
                  <text x="-70" y="55" fill="#0ea5e9" font-size="11" font-weight="900" text-anchor="middle">Length: {{ concLength }} ft</text>
                  <text x="75" y="90" fill="#FF4500" font-size="11" font-weight="900">Thickness: {{ concThicknessInches }}"</text>
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- ROOF TOOL WORKSPACE -->
      <div class="tools-workspace" v-if="activeTool === 'roof'">
        <div class="tool-header">
          <h3>Roof Pitch & Common Rafter Calculator</h3>
          <span class="code-ref">Ref: NBC Section 9.4 / MyCarpentry Engine</span>
        </div>

        <div class="stairs-tool-grid">
          <div class="tool-inputs-column">
            <div class="input-group">
              <label>Calculation Scenario Mode</label>
              <div class="mount-toggle-group">
                <button :class="{ active: roofMode === 'pitch' }" @click="roofMode = 'pitch'">Pitch (X:12)</button>
                <button :class="{ active: roofMode === 'rise' }" @click="roofMode = 'rise'">Rise (M)</button>
                <button :class="{ active: roofMode === 'run' }" @click="roofMode = 'run'">Run (R)</button>
              </div>
            </div>

            <div class="input-group" v-if="roofMode === 'pitch' || roofMode === 'run'">
              <label>Total Rise (Inches)</label>
              <input type="number" v-model.number="roofInputRise" min="1" step="1" class="inch-input" />
            </div>

            <div class="input-group" v-if="roofMode === 'pitch' || roofMode === 'rise'">
              <label>Building Run / Half Span (ft)</label>
              <input type="number" v-model.number="roofInputRun" min="1" step="0.5" class="inch-input" />
            </div>

            <div class="input-group" v-if="roofMode === 'rise' || roofMode === 'run'">
              <label>Roof Pitch Ratio (X in 12)</label>
              <input type="number" v-model.number="roofInputPitch" min="1" max="24" step="1" class="inch-input" />
            </div>

            <div class="input-group">
              <label>Overhang Length (in)</label>
              <input type="number" v-model.number="roofOverhang" min="0" max="36" step="1" class="inch-input" />
            </div>

            <!-- HUD Inspector Box -->
            <div class="compliance-alerts" style="margin-top: 15px; background: rgba(14, 165, 233, 0.1); border: 1px solid #0ea5e9; padding: 12px; border-radius: 6px;">
              <h4 style="margin: 0 0 6px 0; color: #0ea5e9; font-size: 0.95rem; text-transform: uppercase;">🔍 Blueprint HUD Inspector</h4>
              <p style="margin: 0; font-size: 0.85rem; color: var(--text-color); line-height: 1.4;" v-if="!hoveredRoofPart">
                Hover over any structural component in the symmetrical side-view diagram to inspect exact angles, dimensions, and cuts.
              </p>
              <div v-else style="font-size: 0.85rem; color: var(--text-color); line-height: 1.4;">
                <strong style="color: #FF4500; text-transform: uppercase;">{{ hoveredRoofPart.name }}</strong><br>
                <span>• Description: {{ hoveredRoofPart.desc }}</span><br>
                <span>• Length / Size: <strong>{{ hoveredRoofPart.size }}</strong></span><br>
                <span>• Cutting Angle: <strong>{{ hoveredRoofPart.angle }}</strong></span>
              </div>
            </div>
          </div>

          <div class="tool-outputs-column" v-if="roofCalc">
            <div class="results-grid">
              <div class="result-box">
                <span class="res-label">Calculated Pitch</span>
                <span class="res-value latex-highlight">{{ roofCalc.pitchDisplay }}</span>
              </div>
              <div class="result-box">
                <span class="res-label">Roof Angle</span>
                <span class="res-value">{{ roofCalc.angleDeg.toFixed(1) }}°</span>
              </div>
              <div class="result-box">
                <span class="res-label">Slope Percentage</span>
                <span class="res-value">{{ roofCalc.slopePercent.toFixed(1) }}%</span>
              </div>
              <div class="result-box">
                <span class="res-label">Total Rise</span>
                <span class="res-value">{{ formatInchesToDetailed(roofCalc.totalRiseInches) }}</span>
              </div>
              <div class="result-box">
                <span class="res-label">Common Rafter Length</span>
                <span class="res-value">{{ formatInchesToDetailed(roofCalc.commonRafterInches) }}</span>
              </div>
              <div class="result-box">
                <span class="res-label">Total w/ Overhang</span>
                <span class="res-value">{{ formatInchesToDetailed(roofCalc.totalRafterLengthInches) }}</span>
              </div>
            </div>

            <!-- SYMMETRICAL SIDE-VIEW STRUCTURAL CROSS-SECTION ROOF BLUEPRINT -->
            <div class="svg-canvas-container" style="position: relative;">
              <div class="view-indicator"><strong>Blueprint Schematic:</strong> Symmetrical Cross-Section</div>
              
              <svg width="100%" height="100%" viewBox="0 0 240 180" preserveAspectRatio="xMidYMid meet">
                <line x1="0" y1="140" x2="240" y2="140" stroke="rgba(14, 165, 233, 0.2)" stroke-dasharray="2,2" />
                <line x1="120" y1="0" x2="120" y2="180" stroke="rgba(14, 165, 233, 0.2)" stroke-dasharray="2,2" />

                <!-- Left Wall -->
                <rect x="50" y="90" width="16" height="50" fill="#4b5563" stroke="#111" stroke-width="1" />
                <!-- Right Wall -->
                <rect x="174" y="90" width="16" height="50" fill="#4b5563" stroke="#111" stroke-width="1" />

                <!-- Wall Plates (Hoverable) -->
                <g class="blueprint-part" @mouseenter="hoveredRoofPart = { name: 'Wall Plate', desc: 'Spars bolted to top of exterior bearing walls', size: '2x6 nominal (1.5 x 5.5 in)', angle: '0° (Horizontal flat)' }" @mouseleave="hoveredRoofPart = null" style="cursor: pointer;">
                  <rect x="44" y="82" width="28" height="10" fill="#fbbf24" stroke="#111" stroke-width="1" />
                  <rect x="168" y="82" width="28" height="10" fill="#fbbf24" stroke="#111" stroke-width="1" />
                  <text x="58" y="89" fill="#111" font-size="7" font-weight="bold" text-anchor="middle">Plate</text>
                  <text x="182" y="89" fill="#111" font-size="7" font-weight="bold" text-anchor="middle">Plate</text>
                </g>

                <!-- Ceiling Joist (Hoverable) -->
                <g class="blueprint-part" @mouseenter="hoveredRoofPart = { name: 'Ceiling Joist (Tie Beam)', desc: 'Spans across walls to tie exterior walls and prevent roof spread', size: formatFtIn(roofCalc.runFt * 2) + ' total span', angle: '0° horizontal tie' }" @mouseleave="hoveredRoofPart = null" style="cursor: pointer;">
                  <rect x="58" y="84" width="124" height="10" fill="#fbbf24" stroke="#111" stroke-width="1" />
                  <text x="120" y="91" fill="#111" font-size="8" font-weight="bold" text-anchor="middle">Ceiling Joist</text>
                </g>

                <!-- Ridge Board (Hoverable) -->
                <g class="blueprint-part" @mouseenter="hoveredRoofPart = { name: 'Ridge Board', desc: 'Vertical board at apex where opposing rafters are nailed', size: '2x8 lumber (7.25 in depth)', angle: '90° vertical plumb' }" @mouseleave="hoveredRoofPart = null" style="cursor: pointer;">
                  <rect x="116" y="10" width="8" height="30" fill="#fef08a" stroke="#111" stroke-width="1" />
                  <text x="135" y="22" fill="#0ea5e9" font-size="7" font-weight="bold">Ridge Board</text>
                </g>

                <!-- Rafters (Hoverable) -->
                <g class="blueprint-part" @mouseenter="hoveredRoofPart = { name: 'Common Rafter', desc: 'Main inclined framing members supporting roof decking', size: formatInchesToDetailed(roofCalc.commonRafterInches) + ' length', angle: 'Plumb: ' + roofCalc.plumbAngle + '° | Seat: ' + roofCalc.seatAngle + '°' }" @mouseleave="hoveredRoofPart = null" style="cursor: pointer;">
                  <!-- Left Symmetrical Rafter -->
                  <polygon points="116,12 44,82 32,70 116,0" fill="#facc15" stroke="#111" stroke-width="1" />
                  <!-- Right Symmetrical Rafter -->
                  <polygon points="124,12 196,82 208,70 124,0" fill="#facc15" stroke="#111" stroke-width="1" />
                  <text x="70" y="42" fill="#111" font-size="8" font-weight="bold" transform="rotate(-26, 70, 42)">Rafter</text>
                  <text x="170" y="42" fill="#111" font-size="8" font-weight="bold" transform="rotate(26, 170, 42)">Rafter</text>
                </g>

                <!-- Purlins (Hoverable) -->
                <g class="blueprint-part" @mouseenter="hoveredRoofPart = { name: 'Purlin', desc: 'Horizontal longitudinal member supporting mid-span of long rafters', size: '2x4 or 2x6 lumber', angle: 'Parallel to ridge' }" @mouseleave="hoveredRoofPart = null" style="cursor: pointer;">
                  <rect x="76" y="46" width="10" height="10" fill="#fff" stroke="#111" stroke-width="1" transform="rotate(45, 81, 51)" />
                  <rect x="154" y="46" width="10" height="10" fill="#fff" stroke="#111" stroke-width="1" transform="rotate(45, 159, 51)" />
                  <text x="91" y="52" fill="#0ea5e9" font-size="7" font-weight="bold">Purlin</text>
                  <text x="133" y="52" fill="#0ea5e9" font-size="7" font-weight="bold">Purlin</text>
                </g>

                <!-- Battens (Hoverable) -->
                <g class="blueprint-part" @mouseenter="hoveredRoofPart = { name: 'Battens / Roof Laths', desc: 'Horizontal strips nailed to rafters to support shingles or tiles', size: '1x3 or 2x2 lumber spaced per tile spec', angle: 'Horizontal on slope' }" @mouseleave="hoveredRoofPart = null" style="cursor: pointer;">
                  <rect x="48" y="62" width="6" height="5" fill="#fff" stroke="#111" stroke-width="0.7" />
                  <rect x="63" y="48" width="6" height="5" fill="#fff" stroke="#111" stroke-width="0.7" />
                  <rect x="78" y="34" width="6" height="5" fill="#fff" stroke="#111" stroke-width="0.7" />
                  <rect x="93" y="20" width="6" height="5" fill="#fff" stroke="#111" stroke-width="0.7" />

                  <rect x="186" y="62" width="6" height="5" fill="#fff" stroke="#111" stroke-width="0.7" />
                  <rect x="171" y="48" width="6" height="5" fill="#fff" stroke="#111" stroke-width="0.7" />
                  <rect x="156" y="34" width="6" height="5" fill="#fff" stroke="#111" stroke-width="0.7" />
                  <rect x="141" y="20" width="6" height="5" fill="#fff" stroke="#111" stroke-width="0.7" />
                  <text x="20" y="30" fill="#0ea5e9" font-size="7" font-weight="bold">Battens</text>
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- PROJECTS MAP -->
    <main v-show="activeTab === 'projects'" class="map-page-wrapper">
      <div class="map-header-strip">
        <h2>Montreal Project Locations</h2>
        <p>Click on any icon to explore project details.</p>
      </div>
      <div id="montreal-map"></div>
    </main>

    <!-- FOOTER -->
    <footer v-if="activeTab !== 'projects'" class="delta-footer">
      <div class="footer-content">
        <div class="brand">
          <span class="brand-title" style="color: #fff;">MONOLITH CONSTRUCTIONS © 2026</span>
        </div>
        <div class="footer-contact-compact">
          <span>(514) yyy-yyyy</span>
          <span class="separator">//</span>
          <span>operations@monolith.com</span>
          <span class="separator">//</span>
          <span>RBQ: xxxx-xxxx-xx</span>
        </div>
      </div>
    </footer>

    <!-- FULLSCREEN DENSE MASONRY MODAL -->
    <div v-if="selectedProject" class="modal-backdrop" @click.self="closeProject">
      <div class="modal-fullscreen-content">
        <div class="modal-header">
          <div>
            <h2 class="modal-title">{{ selectedProject.title }}</h2>
            <p class="modal-desc">{{ selectedProject.description }}</p>
          </div>
          <button class="close-btn" @click="closeProject">
            <span>CLOSE</span> [ESC]
          </button>
        </div>
        
        <div class="modal-gallery-grid">
          <div 
            v-for="img in loadedGallery" 
            :key="img.id" 
            class="gallery-item"
            :class="img.orientation"
          >
            <img :src="img.url" alt="Project detail view" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>