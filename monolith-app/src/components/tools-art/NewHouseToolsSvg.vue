<script setup>
defineProps({
  tool: { type: String, required: true },
})
</script>

<template>
  <!-- =========================================================================
       01: TRACKED EXCAVATOR (Post-Excavation Prep)
       Undercarriage tracks + rollers, cab w/ glass, counterweight, 2-stage boom,
       hydraulic cylinders, serrated digging bucket & soil mound
       ========================================================================= -->
  <g v-if="tool === 'excavator'" class="poly-mesh">
    <!-- Ground shadow -->
    <polygon points="34,206 238,206 254,218 22,218" fill="var(--poly-deep)" opacity="0.24" stroke="none" />
    <polygon points="310,204 404,204 416,216 298,216" fill="var(--poly-deep)" opacity="0.22" stroke="none" />

    <!-- Tracked Undercarriage Frame -->
    <polygon points="50,174 202,174 218,188 38,188" fill="var(--poly-deep)" />
    <polygon points="38,188 218,188 206,204 52,204" fill="var(--poly-lo)" />
    <!-- Inner Track Guard Beam -->
    <polygon points="62,181 194,181 198,195 58,195" fill="var(--poly-mid)" />
    <!-- Drive Sprocket & Idler Wheels -->
    <polygon points="50,180 62,188 50,198 40,188" fill="var(--accent-secondary)" />
    <polygon points="204,180 216,188 204,198 194,188" fill="var(--accent-secondary)" />
    <!-- Bottom Track Rollers -->
    <polygon points="84,192 94,192 89,202" fill="var(--poly-hi)" />
    <polygon points="116,192 126,192 121,202" fill="var(--poly-hi)" />
    <polygon points="148,192 158,192 153,202" fill="var(--poly-hi)" />
    <polygon points="176,192 186,192 181,202" fill="var(--poly-hi)" />

    <!-- Turntable Ring -->
    <polygon points="86,162 174,162 180,174 80,174" fill="var(--poly-deep)" />

    <!-- Upper Deck & Rear Counterweight -->
    <polygon points="44,126 112,126 112,162 54,162" fill="var(--accent-primary)" />
    <polygon points="44,126 54,162 34,148" fill="var(--poly-lo)" />
    <polygon points="44,126 112,126 98,112 58,112" fill="var(--poly-hi)" />
    <!-- Exhaust Stack -->
    <polygon points="72,112 80,112 78,90 72,90" fill="var(--poly-deep)" />
    <polygon points="72,90 82,84 80,94" fill="var(--poly-lo)" />

    <!-- Operator Cab & Angled Windshield Glass -->
    <polygon points="112,162 186,162 192,134 112,134" fill="var(--poly-mid)" />
    <polygon points="112,134 192,134 176,78 118,78" fill="var(--poly-hi)" />
    <!-- Glazed Cab Window Facets -->
    <polygon points="126,86 170,86 182,128 126,128" fill="var(--poly-deep)" />
    <polygon points="126,86 170,86 154,110 126,128" fill="var(--accent-primary)" opacity="0.52" />
    <polygon points="170,86 182,128 154,110" fill="var(--poly-hi)" opacity="0.32" />
    <!-- Roof Cap & Safety Beacon -->
    <polygon points="114,78 180,78 174,70 120,70" fill="var(--poly-lo)" />
    <polygon points="142,70 152,70 147,58" fill="var(--accent-secondary)" />

    <!-- Primary Boom Arm (2-plane articulated bevel) -->
    <polygon points="184,142 252,44 274,54 202,152" fill="var(--accent-primary)" />
    <polygon points="184,142 252,44 238,38 176,126" fill="var(--poly-hi)" />
    <polygon points="252,44 294,40 274,54" fill="var(--poly-mid)" />
    <!-- Boom Hydraulic Lift Cylinder -->
    <polygon points="196,154 242,96 250,102 204,160" fill="var(--poly-deep)" />
    <polygon points="242,96 266,68 272,74 250,102" fill="var(--poly-hi)" />

    <!-- Dipper Stick Arm -->
    <polygon points="294,40 342,118 320,126 274,54" fill="var(--poly-hi)" />
    <polygon points="294,40 306,44 350,114 342,118" fill="var(--poly-lo)" />
    <!-- Stick Hydraulic Cylinder -->
    <polygon points="244,36 296,24 300,34 248,44" fill="var(--accent-secondary)" />
    <polygon points="296,24 328,54 322,60 294,34" fill="var(--poly-hi)" />
    <!-- Bucket Tilt Cylinder & Linkage -->
    <polygon points="322,74 360,126 352,130 316,80" fill="var(--poly-deep)" />
    <polygon points="334,122 362,126 346,144" fill="var(--accent-secondary)" />

    <!-- Curved Heavy Steel Digging Bucket -->
    <polygon points="320,126 346,144 304,174 294,146" fill="var(--poly-mid)" />
    <polygon points="346,144 374,158 334,192 304,174" fill="var(--poly-lo)" />
    <polygon points="374,158 386,184 352,202 334,192" fill="var(--poly-deep)" />
    <polygon points="304,174 334,192 308,196" fill="var(--poly-hi)" />
    <!-- 4 Razor Bucket Teeth -->
    <polygon points="352,202 374,208 364,194" fill="var(--accent-primary)" />
    <polygon points="366,194 390,198 378,184" fill="var(--accent-primary)" />
    <polygon points="376,184 400,186 386,172" fill="var(--accent-secondary)" />
    <polygon points="384,170 406,170 392,158" fill="var(--accent-primary)" />

    <!-- Excavated Soil Mound -->
    <polygon points="312,204 344,186 370,204" fill="var(--poly-lo)" />
    <polygon points="344,186 382,192 370,204" fill="var(--poly-deep)" />
    <polygon points="370,204 382,192 406,204" fill="var(--poly-mid)" />
  </g>

  <!-- =========================================================================
       02: INTERLOCKING ICF BLOCK + CONCRETE MASON'S TROWEL (ICF Foundation)
       Isometric hollow ICF double-foam block w/ castellated studs & internal
       concrete core + angled pointed diamond trowel w/ S-neck & turned handle
       ========================================================================= -->
  <g v-else-if="tool === 'trowel'" class="poly-mesh">
    <!-- Ground shadow -->
    <polygon points="38,202 396,202 378,218 54,218" fill="var(--poly-deep)" opacity="0.2" stroke="none" />

    <!-- ISOMETRIC ICF BLOCK (Right & Center Background) -->
    <!-- Outer Front-Left Foam Wall -->
    <polygon points="184,96 254,126 254,194 184,164" fill="var(--poly-lo)" />
    <polygon points="184,96 254,126 184,164" fill="var(--poly-mid)" />
    <!-- Outer Front-Right Long Foam Face -->
    <polygon points="254,126 392,76 392,144 254,194" fill="var(--poly-hi)" />
    <polygon points="254,126 392,76 322,136 254,194" fill="var(--poly-mid)" />
    <!-- Top Outer Rim Strip -->
    <polygon points="184,96 322,46 340,54 202,104" fill="var(--poly-hi)" />
    <polygon points="236,118 374,68 392,76 254,126" fill="var(--poly-hi)" />
    <!-- Hollow Interior Concrete Core Channel -->
    <polygon points="202,104 340,54 374,68 236,118" fill="var(--poly-deep)" />
    <!-- Internal Plastic Web Ties Inside ICF Core -->
    <polygon points="238,91 268,104 260,108 230,95" fill="var(--accent-secondary)" />
    <polygon points="282,75 312,88 304,92 274,79" fill="var(--accent-secondary)" />
    <polygon points="326,59 356,72 348,76 318,63" fill="var(--accent-secondary)" />
    <!-- Castellated Interlocking ICF Top Teeth (Back & Front Faces) -->
    <polygon points="206,86 226,79 234,88 214,95" fill="var(--accent-primary)" />
    <polygon points="248,71 268,64 276,73 256,80" fill="var(--accent-primary)" />
    <polygon points="290,56 310,49 318,58 298,65" fill="var(--accent-primary)" />
    <polygon points="256,108 276,101 284,110 264,117" fill="var(--accent-primary)" />
    <polygon points="298,93 318,86 326,95 306,102" fill="var(--accent-primary)" />
    <polygon points="340,78 360,71 368,80 348,87" fill="var(--accent-primary)" />
    <!-- Pouring Concrete Accent Ribbons inside core -->
    <polygon points="222,100 250,112 238,116 212,104" fill="var(--poly-lo)" />
    <polygon points="266,84 294,96 282,100 256,88" fill="var(--poly-lo)" />

    <!-- POINTED CONCRETE MASON'S TROWEL (Left Foreground) -->
    <!-- Faceted Steel Diamond Blade (4 lit facets meeting at center spine) -->
    <polygon points="44,186 154,104 176,138" fill="var(--poly-hi)" />
    <polygon points="44,186 176,138 134,194" fill="var(--poly-mid)" />
    <polygon points="154,104 216,118 176,138" fill="var(--accent-primary)" />
    <polygon points="176,138 216,118 194,166" fill="var(--poly-lo)" />
    <polygon points="134,194 176,138 194,166" fill="var(--poly-deep)" />
    <!-- Welded Mounting Pad -->
    <polygon points="164,128 194,124 186,142" fill="var(--poly-deep)" />
    <!-- S-Curved Tang / Neck -->
    <polygon points="182,126 202,94 212,100 192,132" fill="var(--poly-deep)" />
    <polygon points="202,94 226,84 232,94 212,100" fill="var(--poly-lo)" />
    <!-- Brass Ferrule Collar -->
    <polygon points="224,80 238,70 246,82 232,92" fill="var(--accent-secondary)" />
    <!-- Turned Wooden/Ergonomic Handle -->
    <polygon points="238,70 288,30 298,42 246,82" fill="var(--accent-primary)" />
    <polygon points="238,70 288,30 278,24 232,62" fill="var(--poly-hi)" />
    <polygon points="246,82 298,42 294,52 252,86" fill="var(--poly-deep)" />
    <!-- Handle End Cap -->
    <polygon points="288,30 302,26 298,42" fill="var(--accent-secondary)" />
  </g>

  <!-- =========================================================================
       03: PNEUMATIC FRAMING NAIL GUN (Structural Framing)
       Main cylinder housing, top exhaust cap, nose safety piece, pistol grip,
       trigger, air coupler, 21-deg angled nail magazine w/ collated nails
       ========================================================================= -->
  <g v-else-if="tool === 'hammer'" class="poly-mesh">
    <!-- Ground shadow -->
    <polygon points="62,206 364,206 376,216 50,216" fill="var(--poly-deep)" opacity="0.2" stroke="none" />

    <!-- Top Exhaust Cap & Vent -->
    <polygon points="226,34 318,34 328,50 218,50" fill="var(--poly-deep)" />
    <polygon points="244,24 302,24 318,34 226,34" fill="var(--accent-secondary)" />

    <!-- Vertical Pneumatic Cylinder Barrel (Left-Front Nose Side) -->
    <polygon points="220,50 326,50 318,128 228,128" fill="var(--accent-primary)" />
    <polygon points="220,50 272,50 264,128 228,128" fill="var(--poly-hi)" />
    <polygon points="272,50 326,50 318,128 264,128" fill="var(--accent-primary)" />
    <!-- Cylinder Cooling Ribs -->
    <polygon points="224,72 324,72 322,82 226,82" fill="var(--poly-lo)" />
    <polygon points="226,96 320,96 319,106 227,106" fill="var(--poly-lo)" />

    <!-- Precision Nose Piece & Contact Safety Tip -->
    <polygon points="248,128 298,128 290,174 256,174" fill="var(--poly-mid)" />
    <polygon points="248,128 272,128 270,174 256,174" fill="var(--poly-hi)" />
    <polygon points="256,174 290,174 282,196 264,196" fill="var(--poly-deep)" />
    <!-- Serrated Toenail Teeth on Tip -->
    <polygon points="264,196 272,208 278,196" fill="var(--accent-secondary)" />
    <polygon points="276,196 284,208 288,196" fill="var(--accent-secondary)" />

    <!-- Horizontal Main Handle & Air Chamber Body -->
    <polygon points="74,64 220,56 226,104 82,110" fill="var(--poly-hi)" />
    <polygon points="74,64 220,56 150,84 82,110" fill="var(--poly-mid)" />
    <polygon points="150,84 220,56 226,104" fill="var(--poly-lo)" />
    <!-- Rubberized Pistol Grip Wrap -->
    <polygon points="88,68 164,64 166,104 94,106" fill="var(--poly-deep)" />
    <polygon points="104,70 148,68 150,100 108,102" fill="var(--poly-lo)" />
    <!-- Rear Air Hose Quick-Coupler Fitting -->
    <polygon points="48,78 74,72 78,100 50,96" fill="var(--accent-secondary)" />
    <polygon points="34,82 48,78 50,96 34,92" fill="var(--poly-hi)" />
    <!-- Trigger Guard & Red Trigger -->
    <polygon points="178,104 224,104 220,136 188,136" fill="var(--poly-deep)" />
    <polygon points="196,106 214,106 208,128 192,120" fill="var(--accent-secondary)" />

    <!-- 21-Degree Angled Nail Magazine Track -->
    <polygon points="118,158 256,136 256,166 124,194" fill="var(--poly-mid)" />
    <polygon points="118,158 256,136 186,164 124,194" fill="var(--poly-lo)" />
    <polygon points="118,158 124,194 98,186 96,162" fill="var(--poly-deep)" />
    <!-- Visible Collated Framing Nails Strip Inside Magazine -->
    <polygon points="134,158 144,156 146,184 136,186" fill="var(--accent-primary)" />
    <polygon points="152,155 162,153 164,181 154,183" fill="var(--accent-secondary)" />
    <polygon points="170,152 180,150 182,178 172,180" fill="var(--accent-primary)" />
    <polygon points="188,149 198,147 200,175 190,177" fill="var(--accent-secondary)" />
    <polygon points="206,146 216,144 218,172 208,174" fill="var(--accent-primary)" />
    <!-- Magazine Support Bracket -->
    <polygon points="108,108 134,108 142,158 122,160" fill="var(--poly-deep)" />
  </g>

  <!-- =========================================================================
       04: WEATHER BARRIER ROLL + HEAVY STAPLE GUN (Waterproofing Envelope)
       Isometric unrolling Tyvek/membrane cylinder w/ hollow cardboard core,
       unrolled faceted barrier sheet, and angled heavy-duty staple gun
       ========================================================================= -->
  <g v-else-if="tool === 'tacker'" class="poly-mesh">
    <!-- Ground shadow -->
    <polygon points="44,198 394,198 380,214 34,214" fill="var(--poly-deep)" opacity="0.2" stroke="none" />

    <!-- Unrolled Weather-Barrier Sheet Lying Flat (Perspective) -->
    <polygon points="134,132 390,132 362,196 86,196" fill="var(--poly-hi)" />
    <polygon points="134,132 264,132 232,196 86,196" fill="var(--poly-mid)" />
    <polygon points="264,132 390,132 362,196 232,196" fill="var(--poly-hi)" />
    <!-- Membrane Seam Tape Strip -->
    <polygon points="114,162 374,162 368,174 106,174" fill="var(--accent-primary)" opacity="0.72" />

    <!-- Cylindrical House-Wrap Roll (Left) -->
    <polygon points="56,64 148,44 166,118 76,142" fill="var(--poly-hi)" />
    <polygon points="56,64 148,44 114,98 76,142" fill="var(--poly-mid)" />
    <polygon points="76,142 166,118 158,158 72,182" fill="var(--poly-lo)" />
    <!-- Roll Front Circular End & Hollow Cardboard Core (Octagonal Low-Poly) -->
    <polygon points="76,142 104,134 116,156 102,184 72,188 54,168" fill="var(--poly-mid)" />
    <polygon points="76,142 104,134 86,162 54,168" fill="var(--poly-hi)" />
    <polygon points="78,150 96,148 98,168 80,174 68,162" fill="var(--poly-deep)" />
    <polygon points="80,154 92,154 92,166 80,168" fill="var(--accent-secondary)" />

    <!-- HEAVY-DUTY STAPLE GUN (Right Foreground, Pressing Down on Membrane) -->
    <!-- Main Steel Chassis -->
    <polygon points="184,74 334,74 342,138 192,138" fill="var(--poly-hi)" />
    <polygon points="184,74 268,74 254,138 192,138" fill="var(--poly-mid)" />
    <polygon points="268,74 334,74 342,138 254,138" fill="var(--accent-primary)" />
    <!-- Bottom Chrome Staple Magazine Rail -->
    <polygon points="192,138 342,138 340,152 194,152" fill="var(--poly-deep)" />
    <polygon points="200,142 332,142 330,148 202,148" fill="var(--poly-hi)" />
    <!-- Top Lever Compression Handle (Angled Upward) -->
    <polygon points="186,74 226,74 328,32 316,22" fill="var(--accent-secondary)" />
    <polygon points="226,74 336,42 328,32" fill="var(--poly-deep)" />
    <!-- Rear Handle Pivot & Grip -->
    <polygon points="172,74 202,74 198,144 166,144" fill="var(--poly-deep)" />
    <!-- Fired Staples Stamped Along Seam -->
    <polygon points="248,166 264,166 264,171 248,171" fill="var(--poly-deep)" />
    <polygon points="292,166 308,166 308,171 292,171" fill="var(--poly-deep)" />
    <polygon points="334,166 350,166 350,171 334,171" fill="var(--poly-deep)" />
  </g>

  <!-- =========================================================================
       05: RAFTER SPEED SQUARE & SPIRIT LEVEL (Windows, Doors & Roof)
       Detailed 7" Speed Square w/ T-fence, inner triangle cutout & angle ticks
       paired with 3-vial Box-Beam Spirit Level
       ========================================================================= -->
  <g v-else-if="tool === 'square'" class="poly-mesh">
    <!-- Ground shadow -->
    <polygon points="48,200 392,200 380,214 36,214" fill="var(--poly-deep)" opacity="0.2" stroke="none" />

    <!-- CARPENTER'S RAFTER SPEED SQUARE (Left-Center) -->
    <!-- Heavy Left T-Lip Fence -->
    <polygon points="56,30 76,30 76,194 56,194" fill="var(--accent-secondary)" />
    <polygon points="56,30 66,30 66,194 56,194" fill="var(--poly-deep)" />
    <!-- Main Machined Aluminum Triangle Body (Multi-faceted bevels) -->
    <polygon points="76,30 248,194 166,116" fill="var(--accent-primary)" />
    <polygon points="76,30 166,116 76,194" fill="var(--poly-hi)" />
    <polygon points="76,194 166,116 248,194" fill="var(--poly-mid)" />
    <!-- Inner Cutout Triangle Slot (Hollow Window) -->
    <polygon points="104,104 166,166 104,166" fill="var(--poly-deep)" />
    <polygon points="104,104 134,136 104,166" fill="var(--poly-lo)" />
    <!-- Pivot Scribe Notch Bar -->
    <polygon points="104,152 152,152 162,166 104,166" fill="var(--poly-mid)" />
    <!-- Hypotenuse Degree Graduation Ticks -->
    <polygon points="106,58 118,52 122,64" fill="var(--poly-deep)" />
    <polygon points="134,84 146,78 150,90" fill="var(--poly-deep)" />
    <polygon points="162,110 174,104 178,116" fill="var(--poly-deep)" />
    <polygon points="190,136 202,130 206,142" fill="var(--poly-deep)" />
    <polygon points="218,162 230,156 234,168" fill="var(--poly-deep)" />

    <!-- BOX-BEAM SPIRIT LEVEL (Right-Foreground Angled Cleanly) -->
    <!-- Shock-Absorbing End Caps -->
    <polygon points="196,64 214,64 214,114 196,114" fill="var(--poly-deep)" />
    <polygon points="374,64 392,64 392,114 374,114" fill="var(--poly-deep)" />
    <!-- Main Extruded Box-Beam Frame -->
    <polygon points="214,64 374,64 374,88 214,88" fill="var(--poly-hi)" />
    <polygon points="214,88 374,88 374,114 214,114" fill="var(--poly-mid)" />
    <!-- Center Horizontal Bubble Vial Housing -->
    <polygon points="274,68 314,68 314,110 274,110" fill="var(--poly-deep)" />
    <polygon points="280,78 308,78 308,98 280,98" fill="var(--accent-primary)" />
    <polygon points="288,82 300,82 298,94 290,94" fill="var(--poly-hi)" />
    <!-- Left & Right Plumb Vertical Vials -->
    <polygon points="228,74 246,74 246,104 228,104" fill="var(--poly-deep)" />
    <polygon points="233,80 241,80 241,98 233,98" fill="var(--accent-secondary)" />
    <polygon points="342,74 360,74 360,104 342,104" fill="var(--poly-deep)" />
    <polygon points="347,80 355,80 355,98 347,98" fill="var(--accent-secondary)" />
    <!-- Hand-Grip Cutout Window -->
    <polygon points="254,82 268,82 268,96 254,96" fill="var(--poly-lo)" />
    <polygon points="320,82 334,82 334,96 320,96" fill="var(--poly-lo)" />
  </g>

  <!-- =========================================================================
       06: PRO SPRAY FOAM GUN + INSULATED STUD BAY (Interior Insulation)
       Pressurized foam canister, valve collar, machined gun barrel, trigger,
       expanding foam spray fan filling a 2x6 timber wall stud cavity
       ========================================================================= -->
  <g v-else-if="tool === 'foam-gun'" class="poly-mesh">
    <!-- Ground shadow -->
    <polygon points="48,204 398,204 388,216 36,216" fill="var(--poly-deep)" opacity="0.2" stroke="none" />

    <!-- 2x6 TIMBER WALL STUD CAVITY (Right Target Bay) -->
    <!-- Top & Bottom Plates -->
    <polygon points="284,32 396,32 396,46 284,46" fill="var(--poly-lo)" />
    <polygon points="284,186 396,186 396,200 284,200" fill="var(--poly-lo)" />
    <!-- Left & Right Vertical Studs -->
    <polygon points="284,46 300,46 300,186 284,186" fill="var(--poly-mid)" />
    <polygon points="380,46 396,46 396,186 380,186" fill="var(--poly-mid)" />
    <!-- Expanding Faceted Insulation Foam Filling Stud Bay -->
    <polygon points="300,46 380,46 348,88 300,98" fill="var(--poly-hi)" />
    <polygon points="380,46 380,120 348,88" fill="var(--accent-primary)" opacity="0.72" />
    <polygon points="300,98 348,88 380,120 326,144" fill="var(--poly-mid)" />
    <polygon points="300,98 326,144 300,186" fill="var(--poly-hi)" />
    <polygon points="326,144 380,120 380,186 300,186" fill="var(--accent-primary)" opacity="0.82" />

    <!-- PRO SPRAY FOAM APPLICATOR GUN (Left Foreground) -->
    <!-- Pressurized Top Canister -->
    <polygon points="94,20 154,20 148,96 100,96" fill="var(--accent-secondary)" />
    <polygon points="94,20 124,20 122,96 100,96" fill="var(--poly-hi)" />
    <polygon points="102,12 146,12 154,20 94,20" fill="var(--poly-lo)" />
    <!-- Threaded Valve Basket Collar -->
    <polygon points="104,96 144,96 138,112 110,112" fill="var(--poly-deep)" />
    <!-- Gun Body & Long Machined Barrel -->
    <polygon points="62,112 154,112 152,136 66,136" fill="var(--poly-mid)" />
    <polygon points="154,116 238,120 238,132 152,134" fill="var(--poly-hi)" />
    <!-- Rear Flow-Adjustment Screw Knob -->
    <polygon points="44,116 62,114 62,134 44,132" fill="var(--poly-deep)" />
    <!-- Pistol Grip & Trigger -->
    <polygon points="74,136 106,136 92,196 58,192" fill="var(--poly-deep)" />
    <polygon points="74,136 90,136 78,194 58,192" fill="var(--poly-lo)" />
    <polygon points="110,136 136,136 126,162 114,158" fill="var(--accent-primary)" />
    <!-- Brass Nozzle Tip -->
    <polygon points="238,118 258,124 238,134" fill="var(--accent-secondary)" />
    <!-- Triangulated Atomized Spray Cone -->
    <polygon points="258,126 300,72 300,126" fill="var(--accent-primary)" opacity="0.65" />
    <polygon points="258,126 300,126 300,174" fill="var(--accent-secondary)" opacity="0.52" />
  </g>
</template>
