<script setup>
import { ref, computed } from 'vue'
import { siteConfig } from '../config/siteConfig'
import { submitPlanOrLead } from '../services/firebase'

const props = defineProps({
  t: { type: Object, required: true },
  locale: { type: String, required: true },
})

const emit = defineEmits(['attach-estimate'])

const activeMode = ref('quick') // 'quick' | 'plan'

// Core Client Inputs (calibrated to 275 Lachine engineering sheet)
const sqft = ref(2400)
const floors = ref(2)
const basement = ref('standard') // 'none' | 'standard' | 'walkout'
const scopePackage = ref('shell') // 'shell' | 'envelope' | 'turnkey'

const formatCurrency = (val) =>
  new Intl.NumberFormat(props.locale === 'fr' ? 'fr-CA' : 'en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  }).format(val)

const calculation = computed(() => {
  const cfg = siteConfig.estimator
  const aboveGradeSqft = Math.max(400, Number(sqft.value) || 0)
  const floorCount = Math.max(1, Number(floors.value) || 1)

  // Estimate rectangular building footprint (~1 : 1.14 aspect ratio matching 35x40 Lachine ratio)
  const footprintSqft = aboveGradeSqft / floorCount
  const estWidth = Math.sqrt(footprintSqft / 1.1428)
  const estLength = footprintSqft / estWidth
  const perimeterFt = 2 * (estWidth + estLength)

  const hasBasement = basement.value !== 'none'
  const totalLevels = hasBasement ? floorCount + 1 : floorCount
  const basementHeightFt = hasBasement ? 9 : 0
  const aboveHeightFt = floorCount * cfg.floorHeightFt
  const totalWallHeightFt = aboveHeightFt + basementHeightFt

  // 1. ICF & Foundation Takeoff (exact 275 Lachine formulas)
  const wallSqft = perimeterFt * totalWallHeightFt
  const basementWallMultiplier = basement.value === 'walkout' ? cfg.walkoutBasementFactor : 1
  const icfFoamCost = wallSqft * cfg.icfFoamPerWallSqft * (hasBasement ? 1 : 0.92)
  const wallConcreteM3 = (wallSqft * cfg.icfCoreThicknessFt) / cfg.cuFtPerM3
  const footingConcreteM3 = (perimeterFt * cfg.footingHeightFt) / cfg.cuFtPerM3
  const totalConcreteM3 = wallConcreteM3 + footingConcreteM3
  const concreteCost = wallConcreteM3 * cfg.concretePerM3 * basementWallMultiplier
  const rebarCost = wallSqft * cfg.rebarPerWallSqft
  const basementSlabCost = hasBasement ? footprintSqft * cfg.basementSlabPerFootprintSqft : footprintSqft * 4.5
  const pumpCost = totalLevels * cfg.pumpPerPourLevel
  const foundationTotal = icfFoamCost + concreteCost + rebarCost + basementSlabCost + pumpCost

  // 2. Structural Wood Framing & Floor Decking Takeoff (16" O.C. joists + 4x8 plywood + brackets)
  const joistsPerFloor = Math.ceil((estLength * 12) / 16)
  const totalJoists = joistsPerFloor * floorCount
  const floorJoistsCost = totalJoists * estWidth * cfg.joistCostPerLinFt
  const plywoodSheets = Math.ceil(aboveGradeSqft / cfg.plywoodSqftPerSheet)
  const plywoodCost = plywoodSheets * cfg.plywoodCostPerSheet
  const bracketCount = totalJoists * 2
  const bracketsCost = bracketCount * cfg.bracketCostEach
  const framingTotal = floorJoistsCost + plywoodCost + bracketsCost

  // 3. Building Envelope, Roof & Openings
  const windowsCost = aboveGradeSqft * cfg.windowsPerTotalSqft
  const roofInsulCost = footprintSqft * cfg.roofInsulationPerRoofSqft
  const roofMembraneCost = footprintSqft * cfg.roofMembranePerRoofSqft
  const acrylicCost = wallSqft * cfg.acrylicPerWallSqft
  const drywallCost = aboveGradeSqft * cfg.drywallPerTotalSqft
  const envelopeBase = windowsCost + roofInsulCost + roofMembraneCost

  // 4. Site Prep & Excavation
  const sitePrepTotal = footprintSqft * cfg.excavationPerFootprintSqft + cfg.waterConnectionFlat

  // 5. MEP & Interior Finishes (for Turnkey reference)
  const mepCost = aboveGradeSqft * cfg.mepPerTotalSqft
  const finishesCost = aboveGradeSqft * cfg.finishesPerTotalSqft + drywallCost

  // 6. Labour
  const shellLabour = aboveGradeSqft * cfg.shellLabourPerTotalSqft
  const turnkeyLabour = aboveGradeSqft * cfg.turnkeyLabourPerTotalSqft

  let subtotal = 0
  let breakdown = []

  if (scopePackage.value === 'shell') {
    subtotal = foundationTotal + framingTotal + envelopeBase + shellLabour
    breakdown = [
      {
        label: props.locale === 'fr' ? 'Fondation ICF, béton, armature & pompe' : 'ICF Walls, Concrete, Rebar & Pump',
        amount: foundationTotal,
      },
      {
        label: props.locale === 'fr' ? 'Charpente de planchers (solives, contreplaqué, étriers)' : 'Floor Framing (Joists, Plywood, Brackets)',
        amount: framingTotal,
      },
      {
        label: props.locale === 'fr' ? 'Fenestration, isolation & membrane de toiture' : 'Windows, Roof Insulation & Membrane',
        amount: envelopeBase,
      },
      {
        label: props.locale === 'fr' ? 'Main-d’œuvre structurale (ICF & charpente)' : 'Structural Crew Labour (ICF & Framing)',
        amount: shellLabour,
      },
    ]
  } else if (scopePackage.value === 'envelope') {
    subtotal = foundationTotal + framingTotal + envelopeBase + acrylicCost + drywallCost + sitePrepTotal + shellLabour * 1.35
    breakdown = [
      {
        label: props.locale === 'fr' ? 'Excavation & raccordement d’eau' : 'Excavation & Water Connection',
        amount: sitePrepTotal,
      },
      {
        label: props.locale === 'fr' ? 'Fondation ICF, béton, armature & pompe' : 'ICF Walls, Concrete, Rebar & Pump',
        amount: foundationTotal,
      },
      {
        label: props.locale === 'fr' ? 'Charpente & planchers structuraux' : 'Structural Framing & Subfloors',
        amount: framingTotal,
      },
      {
        label: props.locale === 'fr' ? 'Enveloppe complète (fenêtres, toiture, acrylique, gypse)' : 'Full Envelope (Windows, Roof, Acrylic, Drywall)',
        amount: envelopeBase + acrylicCost + drywallCost,
      },
      {
        label: props.locale === 'fr' ? 'Main-d’œuvre gros œuvre & enveloppe' : 'Shell & Envelope Labour',
        amount: shellLabour * 1.35,
      },
    ]
  } else {
    subtotal = foundationTotal + framingTotal + envelopeBase + acrylicCost + sitePrepTotal + mepCost + finishesCost + turnkeyLabour
    breakdown = [
      {
        label: props.locale === 'fr' ? 'Excavation, fondation ICF & béton' : 'Excavation, ICF Foundation & Concrete',
        amount: sitePrepTotal + foundationTotal,
      },
      {
        label: props.locale === 'fr' ? 'Charpente, fenêtres, toiture & acrylique' : 'Framing, Windows, Roof & Exterior Acrylic',
        amount: framingTotal + envelopeBase + acrylicCost,
      },
      {
        label: props.locale === 'fr' ? 'Mécanique (plomberie, électricité, CVAC / échangeurs)' : 'MEP (Plumbing, Electrical, HVAC / Air Exch.)',
        amount: mepCost,
      },
      {
        label: props.locale === 'fr' ? 'Finition intérieure (gypse, cuisines, sdb, planchers)' : 'Interior Finishes (Drywall, Kitchens, Baths, Floors)',
        amount: finishesCost,
      },
      {
        label: props.locale === 'fr' ? 'Main-d’œuvre clé en main' : 'Full Build Labour',
        amount: turnkeyLabour,
      },
    ]
  }

  const low = Math.round((subtotal * cfg.rangeLowFactor) / 500) * 500
  const high = Math.round((subtotal * cfg.rangeHighFactor) / 500) * 500
  const grossStructuralSqft = hasBasement ? aboveGradeSqft + Math.round(footprintSqft) : aboveGradeSqft

  return {
    sqft: aboveGradeSqft,
    floors: floorCount,
    basement: basement.value,
    basementLabel: props.t.estimator.basementOptions[basement.value],
    scopePackage: scopePackage.value,
    footprintSqft: Math.round(footprintSqft),
    perimeterFt: Math.round(perimeterFt),
    wallSqft: Math.round(wallSqft),
    concreteM3: totalConcreteM3.toFixed(1),
    plywoodSheets,
    totalJoists,
    grossStructuralSqft,
    low,
    high,
    rangeFormatted: `${formatCurrency(low)} – ${formatCurrency(high)}`,
    breakdown,
  }
})

const handleAttachEstimate = () => {
  emit('attach-estimate', calculation.value)
}

// Plan Upload (PDF / Blueprint) State
const fileInputRef = ref(null)
const selectedFile = ref(null)
const isDragging = ref(false)
const fileError = ref('')

const planForm = ref({
  name: '',
  email: '',
  phone: '',
  location: '',
  notes: '',
})
const isUploading = ref(false)
const uploadStatus = ref(null)

const validateAndAssignFile = (file) => {
  fileError.value = ''
  if (!file) return
  const maxBytes = 25 * 1024 * 1024
  const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp']
  const isPdfExt = file.name.toLowerCase().endsWith('.pdf')

  if (!validTypes.includes(file.type) && !isPdfExt) {
    fileError.value = props.t.estimator.invalidFileType
    return
  }
  if (file.size > maxBytes) {
    fileError.value = props.t.estimator.fileTooBig
    return
  }
  selectedFile.value = file
}

const onFileChange = (e) => validateAndAssignFile(e.target.files?.[0])

const onDropFile = (e) => {
  isDragging.value = false
  validateAndAssignFile(e.dataTransfer?.files?.[0])
}

const removeFile = () => {
  selectedFile.value = null
  fileError.value = ''
  if (fileInputRef.value) fileInputRef.value.value = ''
}

const handlePlanSubmit = async () => {
  isUploading.value = true
  uploadStatus.value = null
  try {
    await submitPlanOrLead({
      name: planForm.value.name,
      email: planForm.value.email,
      phone: planForm.value.phone,
      location: planForm.value.location,
      projectType: 'blueprint-takeoff',
      message: planForm.value.notes || 'Architectural plan uploaded for detailed takeoff.',
      estimateSummary: calculation.value,
      planFile: selectedFile.value,
      locale: props.locale,
    })
    uploadStatus.value = 'success'
    planForm.value = { name: '', email: '', phone: '', location: '', notes: '' }
    removeFile()
  } catch (err) {
    console.error(err)
    uploadStatus.value = 'error'
  } finally {
    isUploading.value = false
  }
}
</script>

<template>
  <main class="page-content">
    <section class="hero-slab" style="margin-bottom: 32px; padding: 34px 38px">
      <div class="eyebrow-tag">
        <span class="eyebrow-dot"></span>
        <span>{{ t.estimator.eyebrow }}</span>
      </div>
      <h1>{{ t.estimator.title }}</h1>
      <p class="hero-subtitle" style="margin-bottom: 0">{{ t.estimator.subtitle }}</p>
    </section>

    <!-- MODE SWITCHER -->
    <div class="mode-switch-bar">
      <button :class="{ active: activeMode === 'quick' }" @click="activeMode = 'quick'">
        01 // {{ t.estimator.quickTab }}
      </button>
      <button :class="{ active: activeMode === 'plan' }" @click="activeMode = 'plan'">
        02 // {{ t.estimator.planTab }}
      </button>
    </div>

    <!-- MODE 1: QUICK ESTIMATE CALIBRATED TO REAL LACHINE BUILD SHEET -->
    <div v-if="activeMode === 'quick'" class="estimator-grid">
      <div class="brutal-card field-stack">
        <div class="input-group">
          <label for="est-sqft">{{ t.estimator.sqftLabel }}</label>
          <div class="sqft-control-row">
            <input
              id="est-sqft"
              v-model.number="sqft"
              type="number"
              min="600"
              max="15000"
              step="50"
              class="brutal-input"
            />
            <span class="sqft-unit-tag">{{ locale === 'fr' ? 'PI²' : 'SQFT' }}</span>
          </div>
          <input v-model.number="sqft" type="range" min="800" max="8000" step="100" class="range-slider" />
          <span class="field-hint">{{ t.estimator.sqftHint }}</span>
        </div>

        <div class="input-group">
          <label>{{ t.estimator.floorsLabel }}</label>
          <div class="pill-selector" style="grid-template-columns: repeat(4, 1fr)">
            <button
              v-for="n in [1, 2, 3, 4]"
              :key="n"
              type="button"
              class="pill-option"
              :class="{ active: floors === n }"
              @click="floors = n"
            >
              {{ n }} {{ locale === 'fr' ? (n === 1 ? 'ÉTAGE' : 'ÉTAGES') : (n === 1 ? 'FLOOR' : 'FLOORS') }}
            </button>
          </div>
        </div>

        <div class="input-group">
          <label>{{ t.estimator.basementLabel }}</label>
          <div class="pill-selector vertical">
            <button
              v-for="key in ['none', 'standard', 'walkout']"
              :key="key"
              type="button"
              class="pill-option"
              :class="{ active: basement === key }"
              @click="basement = key"
            >
              {{ t.estimator.basementOptions[key] }}
            </button>
          </div>
        </div>

        <div class="input-group">
          <label>{{ locale === 'fr' ? 'Portée des travaux' : 'Build Scope Package' }}</label>
          <div class="pill-selector vertical">
            <button
              type="button"
              class="pill-option"
              :class="{ active: scopePackage === 'shell' }"
              @click="scopePackage = 'shell'"
            >
              {{ locale === 'fr' ? '01 // Gros œuvre structural (ICF + Charpente + Fenêtres/Toit)' : '01 // Structural Shell (ICF + Framing + Windows/Roof)' }}
            </button>
            <button
              type="button"
              class="pill-option"
              :class="{ active: scopePackage === 'envelope' }"
              @click="scopePackage = 'envelope'"
            >
              {{ locale === 'fr' ? '02 // Gros œuvre + Excavation, Eau, Acrylique & Gypse' : '02 // Full Shell + Excavation, Water, Acrylic & Drywall' }}
            </button>
            <button
              type="button"
              class="pill-option"
              :class="{ active: scopePackage === 'turnkey' }"
              @click="scopePackage = 'turnkey'"
            >
              {{ locale === 'fr' ? '03 // Référence Clé en main (incl. MEP & finitions)' : '03 // Full Turnkey Reference (incl. MEP & Interiors)' }}
            </button>
          </div>
        </div>
      </div>

      <!-- LIVE BALLPARK + REAL ENGINEERING QUANTITY TAKEOFF -->
      <div class="estimate-result-card">
        <div>
          <div class="result-label">{{ t.estimator.resultTitle }}</div>
          <div class="result-range">{{ calculation.rangeFormatted }}</div>
        </div>

        <!-- Engineering Quantity Takeoff Grid -->
        <div class="result-stats-grid" style="grid-template-columns: repeat(3, 1fr)">
          <div class="stat-box">
            <span>{{ t.estimator.footprintStat }}</span>
            <strong>{{ calculation.footprintSqft.toLocaleString() }} {{ locale === 'fr' ? 'pi²' : 'sqft' }}</strong>
          </div>
          <div class="stat-box">
            <span>{{ locale === 'fr' ? 'Murs ICF' : 'ICF Wall Area' }}</span>
            <strong>{{ calculation.wallSqft.toLocaleString() }} {{ locale === 'fr' ? 'pi²' : 'sqft' }}</strong>
          </div>
          <div class="stat-box">
            <span>{{ locale === 'fr' ? 'Béton estimé' : 'Concrete Vol.' }}</span>
            <strong>{{ calculation.concreteM3 }} m³</strong>
          </div>
          <div class="stat-box">
            <span>{{ locale === 'fr' ? 'Périmètre' : 'Perimeter' }}</span>
            <strong>{{ calculation.perimeterFt }} {{ locale === 'fr' ? 'pi lin.' : 'lin ft' }}</strong>
          </div>
          <div class="stat-box">
            <span>{{ locale === 'fr' ? 'Solives 16" c/c' : 'Joists 16" O.C.' }}</span>
            <strong>{{ calculation.totalJoists }} u.</strong>
          </div>
          <div class="stat-box">
            <span>{{ locale === 'fr' ? 'Contreplaqué 4×8' : '4×8 Plywood' }}</span>
            <strong>{{ calculation.plywoodSheets }} {{ locale === 'fr' ? 'feuilles' : 'sheets' }}</strong>
          </div>
        </div>

        <!-- Itemized Scope Breakdown -->
        <div class="takeoff-breakdown">
          <div v-for="(row, idx) in calculation.breakdown" :key="idx" class="takeoff-row">
            <span>{{ row.label }}</span>
            <strong>{{ formatCurrency(row.amount) }}</strong>
          </div>
        </div>

        <p class="result-disclaimer">{{ t.estimator.disclaimer }}</p>

        <button type="button" class="btn-primary" @click="handleAttachEstimate">
          {{ t.estimator.attachBtn }}
        </button>

        <div class="plan-upsell-strip">
          <span>{{ t.estimator.orUploadHint }}</span>
          <button type="button" class="link-btn" @click="activeMode = 'plan'">
            {{ t.estimator.switchToPlanBtn }}
          </button>
        </div>
      </div>
    </div>

    <!-- MODE 2: UPLOAD ARCHITECTURAL PLAN (PDF) FOR MONOLITH TOOLS TAKEOFF -->
    <div v-else class="brutal-card">
      <div class="section-header-row" style="margin-bottom: 24px">
        <h2 class="section-title">{{ t.estimator.planCardTitle }}</h2>
      </div>
      <p class="hero-subtitle" style="margin-bottom: 24px">{{ t.estimator.planCardDesc }}</p>

      <form class="field-stack" @submit.prevent="handlePlanSubmit">
        <input
          ref="fileInputRef"
          type="file"
          accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
          style="display: none"
          @change="onFileChange"
        />

        <div
          v-if="!selectedFile"
          class="dropzone"
          :class="{ 'is-dragover': isDragging }"
          @click="fileInputRef?.click()"
          @dragover.prevent="isDragging = true"
          @dragleave="isDragging = false"
          @drop.prevent="onDropFile"
        >
          <div class="dropzone-icon">PDF // +</div>
          <div class="dropzone-title">{{ t.estimator.dropzoneTitle }}</div>
          <div class="dropzone-sub">{{ t.estimator.dropzoneSub }}</div>
        </div>

        <div v-else class="file-chip">
          <span>
            <strong>{{ selectedFile.name }}</strong>
            ({{ (selectedFile.size / (1024 * 1024)).toFixed(2) }} MB)
          </span>
          <button type="button" @click="removeFile">{{ t.estimator.removeFile }}</button>
        </div>

        <div v-if="fileError" class="status-box error" style="margin-top: 0">
          <p>{{ fileError }}</p>
        </div>

        <div class="form-grid" style="margin-bottom: 0">
          <div class="input-group">
            <label for="plan-name">{{ t.estimator.planNameLabel }}</label>
            <input id="plan-name" v-model="planForm.name" type="text" class="brutal-input" required />
          </div>
          <div class="input-group">
            <label for="plan-email">{{ t.estimator.planEmailLabel }}</label>
            <input id="plan-email" v-model="planForm.email" type="email" class="brutal-input" required />
          </div>
          <div class="input-group">
            <label for="plan-phone">{{ t.estimator.planPhoneLabel }}</label>
            <input id="plan-phone" v-model="planForm.phone" type="tel" class="brutal-input" />
          </div>
          <div class="input-group">
            <label for="plan-location">{{ t.estimator.planLocationLabel }}</label>
            <input id="plan-location" v-model="planForm.location" type="text" class="brutal-input" required />
          </div>
        </div>

        <div class="input-group">
          <label for="plan-notes">{{ t.estimator.planNotesLabel }}</label>
          <textarea id="plan-notes" v-model="planForm.notes" rows="3" class="brutal-textarea"></textarea>
        </div>

        <div>
          <button type="submit" class="btn-primary" :disabled="isUploading || !selectedFile">
            {{ isUploading ? t.estimator.submitting : t.estimator.planSubmitBtn }}
          </button>
        </div>

        <div v-if="uploadStatus === 'success'" class="status-box" style="margin-top: 0">
          <h4>{{ t.estimator.planSuccessTitle }}</h4>
          <p>{{ t.estimator.planSuccessDesc }}</p>
        </div>
        <div v-else-if="uploadStatus === 'error'" class="status-box error" style="margin-top: 0">
          <p>{{ t.estimator.submitError }}</p>
        </div>
      </form>
    </div>
  </main>
</template>
