<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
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
// TOOLS MODULE: ROOF PITCH & RAFTER CALCULATOR
// ==========================================
const roofRun = ref(12) 
const roofPitchRise = ref(6) 
const roofOverhang = ref(12) 

const roofCalc = computed(() => {
  const run = Number(roofRun.value) || 0
  const pitch = Number(roofPitchRise.value) || 0
  const overhang = Number(roofOverhang.value) || 0

  if (run <= 0 || pitch <= 0) return null

  const totalRiseFt = run * (pitch / 12)
  const angleRad = Math.atan(pitch / 12)
  const angleDeg = angleRad * (180 / Math.PI)
  const multiplier = Math.sqrt(pitch * pitch + 144) / 12
  const commonRafterFt = run * multiplier
  const overhangFt = (overhang / 12) * multiplier
  const totalRafterLengthFt = commonRafterFt + overhangFt

  return {
    totalRiseFt,
    angleDeg,
    commonRafterFt,
    totalRafterLengthFt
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

// ==========================================
// 3D ISOMETRIC CANVAS RENDERING ENGINE
// ==========================================
const stairCanvas = ref(null)
const concreteCanvas = ref(null)
const roofCanvas = ref(null)

const renderStairs3D = () => {
  const canvas = stairCanvas.value
  if (!canvas || !stairCalc.value) return
  const ctx = canvas.getContext('2d')
  const width = canvas.width = canvas.parentElement.clientWidth || 600
  const height = canvas.height = 360

  ctx.clearRect(0, 0, width, height)

  const calc = stairCalc.value
  const scale = Math.min(width, height) / (Math.max(calc.totalRun, calc.height) * 1.6)
  const ox = width / 2 - (calc.totalRun * scale) / 2
  const oy = height / 2 + (calc.height * scale) / 2

  // Draw 3D Isometric Steps
  const stepWidth = Math.min(40, stairWidthInches.value * scale * 0.4)
  
  for (let i = 0; i < calc.treads; i++) {
    const rx = ox + (i * calc.run * scale)
    const ry = oy - (i * calc.actualRise * scale)
    
    // Top Tread Face
    ctx.fillStyle = 'rgba(255, 69, 0, 0.7)'
    ctx.beginPath()
    ctx.moveTo(rx, ry)
    ctx.lineTo(rx + (calc.run * scale), ry)
    ctx.lineTo(rx + (calc.run * scale) + stepWidth * 0.5, ry - stepWidth * 0.5)
    ctx.lineTo(rx + stepWidth * 0.5, ry - stepWidth * 0.5)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Riser Face
    ctx.fillStyle = 'rgba(230, 50, 0, 0.5)'
    ctx.beginPath()
    ctx.moveTo(rx, ry)
    ctx.lineTo(rx + stepWidth * 0.5, ry - stepWidth * 0.5)
    ctx.lineTo(rx + stepWidth * 0.5, ry - stepWidth * 0.5 + (calc.actualRise * scale))
    ctx.lineTo(rx, ry + (calc.actualRise * scale))
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
}

const renderConcrete3D = () => {
  const canvas = concreteCanvas.value
  if (!canvas || !concreteCalc.value) return
  const ctx = canvas.getContext('2d')
  const width = canvas.width = canvas.parentElement.clientWidth || 600
  const height = canvas.height = 360

  ctx.clearRect(0, 0, width, height)

  const l = Number(concLength.value) || 10
  const w = Number(concWidth.value) || 10
  const t = (Number(concThicknessInches.value) || 4) / 12

  const scale = Math.min(width, height) / (Math.max(l, w) * 2.2)
  const ox = width / 2
  const oy = height / 2 + 50

  const p1 = { x: ox - (w * scale * 0.7), y: oy - (l * scale * 0.35) }
  const p2 = { x: ox + (w * scale * 0.7), y: oy - (l * scale * 0.35) }
  const p3 = { x: ox + (w * scale * 0.7), y: oy + (l * scale * 0.35) }
  const p4 = { x: ox - (w * scale * 0.7), y: oy + (l * scale * 0.35) }
  const th = t * scale * 3 // exaggerated thickness for visual

  // Top slab face
  ctx.fillStyle = 'rgba(100, 116, 139, 0.7)'
  ctx.strokeStyle = '#334155'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(p1.x, p1.y - th)
  ctx.lineTo(p2.x, p2.y - th)
  ctx.lineTo(p3.x, p3.y - th)
  ctx.lineTo(p4.x, p4.y - th)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // Right side face
  ctx.fillStyle = 'rgba(71, 85, 105, 0.8)'
  ctx.beginPath()
  ctx.moveTo(p2.x, p2.y - th)
  ctx.lineTo(p3.x, p3.y - th)
  ctx.lineTo(p3.x, p3.y)
  ctx.lineTo(p2.x, p2.y)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // Front side face
  ctx.fillStyle = 'rgba(51, 65, 85, 0.9)'
  ctx.beginPath()
  ctx.moveTo(p3.x, p3.y - th)
  ctx.lineTo(p4.x, p4.y - th)
  ctx.lineTo(p4.x, p4.y)
  ctx.lineTo(p3.x, p3.y)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
}

const renderRoof3D = () => {
  const canvas = roofCanvas.value
  if (!canvas || !roofCalc.value) return
  const ctx = canvas.getContext('2d')
  const width = canvas.width = canvas.parentElement.clientWidth || 600
  const height = canvas.height = 360

  ctx.clearRect(0, 0, width, height)

  const run = Number(roofRun.value) || 12
  const rise = Number(roofCalc.value.totalRiseFt) || 6
  const scale = Math.min(width, height) / (run * 2.5)
  const ox = width / 2
  const oy = height / 2 + 40

  const span = run * scale * 1.5
  const roofHeight = rise * scale * 1.5
  const depth = span * 1.2

  // Left roof slope
  ctx.fillStyle = 'rgba(239, 68, 68, 0.6)'
  ctx.strokeStyle = '#991b1b'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(ox, oy - roofHeight)
  ctx.lineTo(ox - span / 2, oy)
  ctx.lineTo(ox - span / 2, oy + depth * 0.4)
  ctx.lineTo(ox, oy - roofHeight + depth * 0.4)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // Right roof slope
  ctx.fillStyle = 'rgba(220, 38, 38, 0.75)'
  ctx.beginPath()
  ctx.moveTo(ox, oy - roofHeight)
  ctx.lineTo(ox + span / 2, oy)
  ctx.lineTo(ox + span / 2, oy + depth * 0.4)
  ctx.lineTo(ox, oy - roofHeight + depth * 0.4)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // Gable front face
  ctx.fillStyle = 'rgba(185, 28, 28, 0.85)'
  ctx.beginPath()
  ctx.moveTo(ox, oy - roofHeight)
  ctx.lineTo(ox - span / 2, oy)
  ctx.lineTo(ox + span / 2, oy)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
}

watch([activeTool, stairCalc, concreteCalc, roofCalc], () => {
  nextTick(() => {
    if (activeTool.value === 'stairs') renderStairs3D()
    if (activeTool.value === 'concrete') renderConcrete3D()
    if (activeTool.value === 'roof') renderRoof3D()
  })
})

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
  if (tab === 'tools') {
    nextTick(() => {
      if (activeTool.value === 'stairs') renderStairs3D()
      if (activeTool.value === 'concrete') renderConcrete3D()
      if (activeTool.value === 'roof') renderRoof3D()
    })
  }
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
          <button :class="{ active: activeTab === 'tools' }" @click="switchTab('tools')">Tools</button>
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

            <!-- 3D ISOMETRIC CANVAS VIEWPORT -->
            <div class="svg-canvas-container" style="padding: 0; background: #0f172a;">
              <div class="view-indicator"><strong>3D Viewport:</strong> Stairs Isometric Model</div>
              <canvas ref="stairCanvas" style="width: 100%; height: 100%; display: block;"></canvas>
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
            <!-- 3D ISOMETRIC CANVAS VIEWPORT -->
            <div class="svg-canvas-container" style="padding: 0; background: #0f172a;">
              <div class="view-indicator"><strong>3D Viewport:</strong> Slab Prism Model</div>
              <canvas ref="concreteCanvas" style="width: 100%; height: 100%; display: block;"></canvas>
            </div>
          </div>
        </div>
      </div>

      <!-- ROOF TOOL WORKSPACE -->
      <div class="tools-workspace" v-if="activeTool === 'roof'">
        <div class="tool-header">
          <h3>Roof Pitch & Rafter Calculator</h3>
          <span class="code-ref">Ref: NBC Section 9.4</span>
        </div>

        <div class="stairs-tool-grid">
          <div class="tool-inputs-column">
            <div class="input-group">
              <label>Building Run / Half Span (ft)</label>
              <input type="number" v-model.number="roofRun" min="1" step="0.5" class="inch-input" />
            </div>

            <div class="input-group">
              <label>Roof Pitch (Rise per 12" Run)</label>
              <select v-model.number="roofPitchRise" class="fraction-select" style="width: 100%;">
                <option :value="3">3 / 12 (Low Slope)</option>
                <option :value="4">4 / 12 (Standard)</option>
                <option :value="5">5 / 12</option>
                <option :value="6">6 / 12 (Common)</option>
                <option :value="8">8 / 12 (Steep)</option>
                <option :value="10">10 / 12</option>
                <option :value="12">12 / 12 (45°)</option>
              </select>
            </div>

            <div class="input-group">
              <label>Overhang Length (in)</label>
              <input type="number" v-model.number="roofOverhang" min="0" max="36" step="1" class="inch-input" />
            </div>
          </div>

          <div class="tool-outputs-column" v-if="roofCalc">
            <div class="results-grid">
              <div class="result-box">
                <span class="res-label">Total Rise</span>
                <span class="res-value latex-highlight">{{ roofCalc.totalRiseFt.toFixed(2) }} ft ({{ formatFtIn(roofCalc.totalRiseFt) }})</span>
              </div>
              <div class="result-box">
                <span class="res-label">Roof Angle</span>
                <span class="res-value">{{ roofCalc.angleDeg.toFixed(1) }}°</span>
              </div>
              <div class="result-box">
                <span class="res-label">Common Rafter Length</span>
                <span class="res-value">{{ formatFtIn(roofCalc.commonRafterFt) }}</span>
              </div>
              <div class="result-box">
                <span class="res-label">Total Length (w/ Overhang)</span>
                <span class="res-value">{{ formatFtIn(roofCalc.totalRafterLengthFt) }}</span>
              </div>
            </div>
            <!-- 3D ISOMETRIC CANVAS VIEWPORT -->
            <div class="svg-canvas-container" style="padding: 0; background: #0f172a;">
              <div class="view-indicator"><strong>3D Viewport:</strong> Gable Roof Model</div>
              <canvas ref="roofCanvas" style="width: 100%; height: 100%; display: block;"></canvas>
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