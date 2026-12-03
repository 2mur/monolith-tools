<script setup>
defineProps({
  tool: { type: String, required: true },
})
</script>

<template>
  <!-- =========================================================================
       RENO 01: GOOSENECK WRECKING BAR & 10LB SLEDGEHAMMER (Assessment & Demo)
       Crossed heavy sledgehammer w/ beveled octagonal head + curved pry bar
       w/ split claw & chisel toe + cracked concrete rubble
       ========================================================================= -->
  <g v-if="tool === 'crowbar'" class="poly-mesh">
    <!-- Ground shadow -->
    <polygon points="48,204 394,204 382,218 36,218" fill="var(--poly-deep)" opacity="0.22" stroke="none" />

    <!-- GOOSENECK WRECKING CROWBAR (Diagonal Bottom-Left to Top-Right) -->
    <!-- Flat Chisel Toe (Bottom-Left) -->
    <polygon points="42,190 76,174 84,186 48,198" fill="var(--accent-primary)" />
    <!-- Hexagonal Forged Steel Shaft -->
    <polygon points="76,174 282,56 290,68 84,186" fill="var(--poly-hi)" />
    <polygon points="76,174 282,56 276,48 70,166" fill="var(--poly-mid)" />
    <!-- Curved Gooseneck Hook & Split Nail-Puller Claw -->
    <polygon points="276,48 318,32 324,46 282,56" fill="var(--accent-primary)" />
    <polygon points="318,32 358,52 346,66 324,46" fill="var(--poly-hi)" />
    <polygon points="358,52 370,84 352,86 346,66" fill="var(--accent-secondary)" />
    <polygon points="370,84 356,96 346,82" fill="var(--poly-deep)" />

    <!-- 10LB OCTAGONAL SLEDGEHAMMER (Crossing Top-Left to Bottom-Right) -->
    <!-- Long Tapered Hickory / Fiberglass Handle -->
    <polygon points="76,46 274,174 264,188 66,60" fill="var(--poly-mid)" />
    <polygon points="76,46 274,174 280,166 84,38" fill="var(--poly-hi)" />
    <!-- Rubber Grip End -->
    <polygon points="66,60 124,98 134,84 76,46" fill="var(--poly-deep)" />
    <!-- Overstrike Neck Collar -->
    <polygon points="214,136 244,156 234,170 204,150" fill="var(--accent-secondary)" />
    <!-- Massive Faceted Octagonal Steel Sledge Head -->
    <polygon points="218,118 286,74 304,92 238,136" fill="var(--poly-hi)" />
    <polygon points="238,136 304,92 326,124 260,168" fill="var(--poly-lo)" />
    <polygon points="260,168 326,124 316,148 250,192" fill="var(--poly-deep)" />
    <!-- Milled Strike Faces (Both Ends of Sledge) -->
    <polygon points="218,118 238,136 226,158 206,140" fill="var(--accent-primary)" />
    <polygon points="286,74 304,92 326,124 314,96" fill="var(--accent-primary)" />

    <!-- Shattered Concrete Rubble Chunks at Base -->
    <polygon points="154,202 184,182 204,202" fill="var(--poly-mid)" />
    <polygon points="184,182 216,190 204,202" fill="var(--poly-deep)" />
    <polygon points="318,202 344,186 368,202" fill="var(--poly-lo)" />
    <polygon points="344,186 366,190 368,202" fill="var(--poly-hi)" />
  </g>

  <!-- =========================================================================
       RENO 02: TELESCOPING STRUCTURAL SHORING JACK POST (Underpinning)
       Overhead floor joist beam, top bearing plate, acme threaded screw rod,
       wing-collar nut + torque bars, locking-pin steel column & stepped footing
       ========================================================================= -->
  <g v-else-if="tool === 'jack-post'" class="poly-mesh">
    <!-- Overhead Structural Floor Beam Being Shored -->
    <polygon points="48,20 392,20 382,42 58,42" fill="var(--poly-lo)" />
    <polygon points="48,20 220,20 220,42 58,42" fill="var(--poly-mid)" />

    <!-- Bolted Top Bearing Steel Plate -->
    <polygon points="148,42 292,42 284,54 156,54" fill="var(--accent-primary)" />
    <polygon points="164,45 174,45 174,52 164,52" fill="var(--poly-deep)" />
    <polygon points="266,45 276,45 276,52 266,52" fill="var(--poly-deep)" />

    <!-- Threaded Acme Screw Rod -->
    <polygon points="204,54 236,54 236,96 204,96" fill="var(--poly-hi)" />
    <polygon points="220,54 236,54 236,96 220,96" fill="var(--poly-lo)" />
    <!-- Screw Thread Grooves -->
    <polygon points="204,64 236,62 236,68 204,70" fill="var(--poly-deep)" />
    <polygon points="204,76 236,74 236,80 204,82" fill="var(--poly-deep)" />

    <!-- Cast-Iron Turning Collar & Twin Torque Bars -->
    <polygon points="184,88 256,88 250,106 190,106" fill="var(--accent-secondary)" />
    <polygon points="184,88 220,88 220,106 190,106" fill="var(--poly-hi)" />
    <polygon points="116,92 186,92 186,102 122,102" fill="var(--poly-deep)" />
    <polygon points="254,92 324,92 318,102 254,102" fill="var(--poly-deep)" />

    <!-- Outer Heavy Tubular Steel Column + Pin Adjustment Holes -->
    <polygon points="196,106 244,106 244,174 196,174" fill="var(--poly-hi)" />
    <polygon points="220,106 244,106 244,174 220,174" fill="var(--poly-mid)" />
    <!-- Locking Steel Cross-Pin -->
    <polygon points="182,132 258,132 258,140 182,140" fill="var(--accent-primary)" />
    <!-- Height Index Holes -->
    <polygon points="215,116 225,116 220,124" fill="var(--poly-deep)" />
    <polygon points="215,148 225,148 220,156" fill="var(--poly-deep)" />
    <polygon points="215,162 225,162 220,170" fill="var(--poly-deep)" />

    <!-- Bolted Steel Base Plate -->
    <polygon points="154,174 286,174 294,184 146,184" fill="var(--accent-primary)" />

    <!-- Stepped Concrete Underpinning Footing Pad -->
    <polygon points="104,184 336,184 364,212 76,212" fill="var(--poly-mid)" />
    <polygon points="104,184 220,184 220,212 76,212" fill="var(--poly-hi)" />
    <polygon points="220,184 336,184 364,212 220,212" fill="var(--poly-lo)" />
  </g>

  <!-- =========================================================================
       RENO 03: 360° ROTARY LASER LEVEL ON TRIPOD (Floor Leveling)
       3-legged telescoping aluminum surveyor tripod, ruggedized laser turret,
       glass prism cage, sweeping glowing laser datum plane & leveling slab
       ========================================================================= -->
  <g v-else-if="tool === 'laser-level'" class="poly-mesh">
    <!-- Ground shadow -->
    <polygon points="48,208 214,208 226,218 36,218" fill="var(--poly-deep)" opacity="0.2" stroke="none" />

    <!-- 3-LEGGED SURVEYOR TRIPOD -->
    <!-- Tripod Mounting Head Plate -->
    <polygon points="94,104 166,104 158,116 102,116" fill="var(--poly-deep)" />
    <!-- Left Double-Strut Leg -->
    <polygon points="104,116 118,116 68,208 54,208" fill="var(--poly-hi)" />
    <polygon points="104,116 111,116 61,208 54,208" fill="var(--poly-mid)" />
    <polygon points="54,208 68,208 58,218" fill="var(--accent-secondary)" />
    <!-- Right Double-Strut Leg -->
    <polygon points="142,116 156,116 206,208 192,208" fill="var(--poly-lo)" />
    <polygon points="192,208 206,208 202,218" fill="var(--accent-secondary)" />
    <!-- Center Rear Leg -->
    <polygon points="124,116 136,116 138,200 122,200" fill="var(--poly-deep)" />
    <!-- Tripod Spreader Brace -->
    <polygon points="88,160 172,160 176,168 84,168" fill="var(--poly-mid)" />

    <!-- RUGGEDIZED ROTARY LASER UNIT -->
    <polygon points="98,54 162,54 166,104 94,104" fill="var(--accent-primary)" />
    <polygon points="98,54 132,54 132,104 94,104" fill="var(--poly-hi)" />
    <!-- Rubber Bumper Corners & Control Keypad -->
    <polygon points="110,66 150,66 150,92 110,92" fill="var(--poly-deep)" />
    <polygon points="116,74 128,74 128,84 116,84" fill="var(--accent-secondary)" />
    <polygon points="134,74 144,74 144,84 134,84" fill="var(--accent-primary)" />
    <!-- Top Protective Cage & Spinning Glass Prism -->
    <polygon points="102,28 158,28 162,36 98,36" fill="var(--poly-deep)" />
    <polygon points="104,36 112,36 112,54 104,54" fill="var(--poly-lo)" />
    <polygon points="148,36 156,36 156,54 148,54" fill="var(--poly-lo)" />
    <polygon points="120,38 140,38 130,52" fill="var(--accent-secondary)" />

    <!-- SWEEPING 360° LASER DATUM PLANE -->
    <polygon points="140,44 414,28 414,60" fill="var(--accent-primary)" opacity="0.82" />
    <polygon points="140,44 414,60 390,94" fill="var(--accent-primary)" opacity="0.25" />

    <!-- TARGET FLOOR SLAB & GRADE ROD RECEIVER (Right) -->
    <polygon points="222,166 404,166 388,196 206,196" fill="var(--poly-hi)" />
    <polygon points="206,196 388,196 388,210 206,210" fill="var(--poly-lo)" />
    <!-- Vertical Grade Rod & Laser Detector -->
    <polygon points="354,32 368,32 368,180 354,180" fill="var(--poly-mid)" />
    <polygon points="346,38 376,38 376,54 346,54" fill="var(--accent-secondary)" />
  </g>

  <!-- =========================================================================
       RENO 04: FRAMING CIRCULAR SAW + STEEL I-BEAM (Structural Reframing)
       Sidewinder framing saw (upper guard, 16-tooth carbide blade, motor,
       D-handle, steel shoe) cutting across a 3D Structural Steel I-Beam
       ========================================================================= -->
  <g v-else-if="tool === 'saw-ibeam'" class="poly-mesh">
    <!-- Ground shadow -->
    <polygon points="50,202 400,202 388,216 38,216" fill="var(--poly-deep)" opacity="0.2" stroke="none" />

    <!-- 3D ISOMETRIC STRUCTURAL STEEL W-FLANGE I-BEAM (Lower Right) -->
    <!-- Top Flange -->
    <polygon points="178,122 396,122 380,140 162,140" fill="var(--poly-hi)" />
    <polygon points="162,140 380,140 380,150 162,150" fill="var(--poly-mid)" />
    <!-- Recessed Vertical Steel Web -->
    <polygon points="204,150 374,150 374,186 204,186" fill="var(--poly-deep)" />
    <polygon points="204,150 290,150 290,186 204,186" fill="var(--poly-lo)" />
    <!-- Bottom Flange -->
    <polygon points="162,186 380,186 380,202 162,202" fill="var(--poly-mid)" />
    <polygon points="162,186 196,174 374,174 380,186" fill="var(--accent-secondary)" />

    <!-- FRAMING CIRCULAR SAW (Left-Center) -->
    <!-- Exposed Lower Carbide Saw Blade (Faceted 12-Point Disc) -->
    <polygon points="146,118 146,56 188,72" fill="var(--poly-hi)" />
    <polygon points="146,118 188,72 208,118" fill="var(--poly-mid)" />
    <polygon points="146,118 208,118 188,164" fill="var(--poly-hi)" />
    <polygon points="146,118 188,164 146,180" fill="var(--poly-mid)" />
    <polygon points="146,118 146,180 104,164" fill="var(--poly-lo)" />
    <polygon points="146,118 104,164 84,118" fill="var(--poly-deep)" />
    <polygon points="146,118 84,118 104,72" fill="var(--poly-mid)" />
    <polygon points="146,118 104,72 146,56" fill="var(--poly-hi)" />
    <!-- Sharp Carbide Teeth Around Lower Rim -->
    <polygon points="146,180 158,192 166,174" fill="var(--accent-secondary)" />
    <polygon points="188,164 204,172 198,150" fill="var(--accent-secondary)" />
    <polygon points="104,164 90,174 118,174" fill="var(--accent-secondary)" />
    <!-- Center Arbor Bolt -->
    <polygon points="146,104 160,118 146,132 132,118" fill="var(--poly-deep)" />

    <!-- Curved Aluminum Upper Blade Guard -->
    <polygon points="78,116 96,60 150,42 214,68 220,116 146,116" fill="var(--accent-primary)" />
    <polygon points="78,116 96,60 150,42 146,116" fill="var(--poly-hi)" />
    <polygon points="150,42 214,68 220,116 146,116" fill="var(--accent-primary)" />

    <!-- Flat Steel Base Shoe Plate -->
    <polygon points="62,130 236,130 244,142 54,142" fill="var(--poly-deep)" />
    <!-- Top D-Handle & Trigger Grip -->
    <polygon points="66,48 136,36 146,54 78,66" fill="var(--poly-deep)" />
    <polygon points="56,64 82,62 90,114 64,116" fill="var(--poly-lo)" />
    <polygon points="84,74 102,74 96,94 84,90" fill="var(--accent-secondary)" />
    <!-- Front Pommel Knob -->
    <polygon points="186,42 210,36 214,54 190,60" fill="var(--poly-deep)" />
  </g>

  <!-- =========================================================================
       RENO 05: RIG-MOUNTED DIAMOND CORE DRILL (Mechanical Core Updates)
       Anchor base plate, vertical rack mast, 3-spoke feed handwheel, heavy
       drill motor, water swivel, and hollow diamond-segmented core barrel
       ========================================================================= -->
  <g v-else-if="tool === 'core-drill'" class="poly-mesh">
    <!-- Concrete Floor Slab Being Cored -->
    <polygon points="48,184 396,184 408,214 36,214" fill="var(--poly-mid)" />
    <polygon points="48,184 220,184 220,214 36,214" fill="var(--poly-lo)" />

    <!-- Heavy Vacuum/Anchor Base Plate -->
    <polygon points="108,170 290,170 296,184 102,184" fill="var(--poly-deep)" />
    <!-- Vertical Rack-and-Pinion Guide Mast -->
    <polygon points="122,22 152,22 152,170 122,170" fill="var(--poly-hi)" />
    <polygon points="138,22 152,22 152,170 138,170" fill="var(--poly-lo)" />
    <!-- Rear Diagonal Stabilizer Strut -->
    <polygon points="122,42 130,52 94,174 82,174" fill="var(--poly-deep)" />

    <!-- Sliding Carriage & 3-Spoke Feed Handwheel -->
    <polygon points="148,54 188,54 188,108 148,108" fill="var(--poly-deep)" />
    <polygon points="168,80 124,52 132,46 174,74" fill="var(--accent-secondary)" />
    <polygon points="168,80 124,108 132,114 174,86" fill="var(--accent-secondary)" />
    <polygon points="168,80 202,80 202,88 168,88" fill="var(--accent-secondary)" />
    <polygon points="160,72 176,72 176,88 160,88" fill="var(--poly-hi)" />

    <!-- Heavy Electric Core Drill Motor Housing -->
    <polygon points="188,36 270,36 270,114 188,114" fill="var(--accent-primary)" />
    <polygon points="188,36 230,36 230,114 188,114" fill="var(--poly-hi)" />
    <!-- Top Motor Cap & Water-Swivel Valve Fitting -->
    <polygon points="196,22 262,22 270,36 188,36" fill="var(--poly-deep)" />
    <polygon points="270,66 306,66 306,80 270,80" fill="var(--accent-secondary)" />

    <!-- Spindle Chuck & Hollow Diamond Core Barrel Bit -->
    <polygon points="212,114 246,114 246,128 212,128" fill="var(--poly-deep)" />
    <polygon points="196,128 262,128 262,188 196,188" fill="var(--poly-hi)" />
    <polygon points="230,128 262,128 262,188 230,188" fill="var(--poly-mid)" />
    <!-- 4 Distinct Rectangular Diamond-Impregnated Cutting Segments -->
    <polygon points="196,188 208,188 208,200 196,200" fill="var(--accent-primary)" />
    <polygon points="214,188 228,188 228,200 214,200" fill="var(--accent-secondary)" />
    <polygon points="234,188 248,188 248,200 234,200" fill="var(--accent-primary)" />
    <polygon points="252,188 262,188 262,200 252,200" fill="var(--accent-secondary)" />
    <!-- Extracted Cylindrical Concrete Core Plug (Right Reference) -->
    <polygon points="322,122 368,122 368,184 322,184" fill="var(--poly-lo)" />
    <polygon points="322,122 346,112 368,122 346,132" fill="var(--poly-hi)" />
  </g>

  <!-- =========================================================================
       RENO 06: 12" DRYWALL TAPING KNIFE & STAINLESS MUD PAN (Insulation & Drywall)
       Wide stainless steel flex blade w/ riveted spine & contoured handle
       beside a 3D trapezoidal stainless mud pan loaded with joint compound
       ========================================================================= -->
  <g v-else class="poly-mesh">
    <!-- Ground shadow -->
    <polygon points="44,202 396,202 384,216 32,216" fill="var(--poly-deep)" opacity="0.2" stroke="none" />

    <!-- 12" WIDE DRYWALL TAPING KNIFE (Left-Center) -->
    <!-- Wide Tapered Stainless Flex Blade (Multi-facet specular sheen) -->
    <polygon points="46,180 248,180 212,96 82,96" fill="var(--poly-hi)" />
    <polygon points="46,180 148,96 82,96" fill="var(--poly-mid)" />
    <polygon points="148,96 248,180 146,180" fill="var(--poly-hi)" />
    <polygon points="148,96 212,96 248,180" fill="var(--poly-lo)" />
    <!-- Fresh Joint Compound Ribbon Along Blade Edge -->
    <polygon points="46,180 248,180 256,196 38,196" fill="var(--accent-primary)" />
    <!-- Riveted Aluminum Backing Spine -->
    <polygon points="82,82 212,82 212,98 82,98" fill="var(--poly-deep)" />
    <polygon points="96,87 104,87 104,93 96,93" fill="var(--accent-secondary)" />
    <polygon points="143,87 151,87 151,93 143,93" fill="var(--accent-secondary)" />
    <polygon points="190,87 198,87 198,93 190,93" fill="var(--accent-secondary)" />
    <!-- Contoured Ergonomic Handle + Hammer-End Cap -->
    <polygon points="128,24 166,24 162,82 132,82" fill="var(--accent-secondary)" />
    <polygon points="128,24 148,24 148,82 132,82" fill="var(--poly-lo)" />
    <polygon points="124,14 170,14 166,24 128,24" fill="var(--poly-hi)" />
    <polygon points="142,36 152,36 147,46" fill="var(--poly-deep)" />

    <!-- 3D TRAPEZOIDAL STAINLESS MUD PAN (Right) -->
    <!-- Back Lip & Joint Compound Mound Inside Pan -->
    <polygon points="244,126 392,126 374,114 262,114" fill="var(--poly-hi)" />
    <polygon points="262,114 328,100 374,114 324,126" fill="var(--accent-primary)" opacity="0.82" />
    <!-- Sloped Front & Side Stainless Steel Pan Walls -->
    <polygon points="244,126 392,126 376,196 260,196" fill="var(--poly-mid)" />
    <polygon points="244,126 320,126 312,196 260,196" fill="var(--poly-hi)" />
    <polygon points="320,126 392,126 376,196 312,196" fill="var(--poly-lo)" />
    <!-- Base Seam Rim -->
    <polygon points="260,196 376,196 372,204 264,204" fill="var(--poly-deep)" />
  </g>
</template>
