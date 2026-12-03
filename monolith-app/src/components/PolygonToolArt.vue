<script setup>
import NewHouseToolsSvg from './tools-art/NewHouseToolsSvg.vue'
import RenoToolsSvg from './tools-art/RenoToolsSvg.vue'

defineProps({
  tool: {
    type: String,
    required: true,
  },
  stepNum: {
    type: String,
    default: '01',
  },
  caption: {
    type: String,
    default: '',
  },
})

const NEW_TOOLS = new Set(['excavator', 'trowel', 'hammer', 'tacker', 'square', 'foam-gun'])

const TOOL_CODES = {
  excavator: 'EQUIP // TRACKED_EXCAVATOR',
  trowel: 'EQUIP // ICF_BLOCK_&_TROWEL',
  hammer: 'EQUIP // PNEUMATIC_FRAMING_NAILER',
  tacker: 'EQUIP // MEMBRANE_ROLL_&_TACKER',
  square: 'EQUIP // SPEED_SQUARE_&_LEVEL',
  'foam-gun': 'EQUIP // PRO_FOAM_APPLICATOR',
  crowbar: 'EQUIP // SLEDGE_&_WRECKING_BAR',
  'jack-post': 'EQUIP // SHORING_TELEPOST_JACK',
  'laser-level': 'EQUIP // 360_ROTARY_LASER_RIG',
  'saw-ibeam': 'EQUIP // CIRCULAR_SAW_&_IBEAM',
  'core-drill': 'EQUIP // DIAMOND_CORE_DRILL_RIG',
  'taping-knife': 'EQUIP // 12IN_TAPING_KNIFE_&_PAN',
}
</script>

<template>
  <div class="poly-tool-card">
    <div class="poly-tool-meta">
      <span>{{ TOOL_CODES[tool] || caption }}</span>
      <span>MESH // {{ stepNum }}</span>
    </div>

    <svg
      class="poly-tool-svg"
      viewBox="0 0 440 230"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      :aria-label="caption || tool"
    >
      <!-- Subtle drafting triangulation backdrop -->
      <g class="poly-bg-mesh" stroke="var(--grid-line)" stroke-width="0.9" fill="none">
        <polygon points="16,216 120,16 220,216" />
        <polygon points="120,16 320,16 220,216" />
        <polygon points="320,16 424,216 220,216" />
        <line x1="16" y1="116" x2="424" y2="116" stroke-dasharray="3 6" />
      </g>

      <NewHouseToolsSvg v-if="NEW_TOOLS.has(tool)" :tool="tool" />
      <RenoToolsSvg v-else :tool="tool" />
    </svg>
  </div>
</template>
