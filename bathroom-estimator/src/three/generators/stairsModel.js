import * as THREE from 'three';
import { createStandardMat, addMeshWithEdges } from '../themePalettes';

/**
 * Procedurally generates a 3D staircase assembly (in feet, 1 unit = 1 ft)
 * with notched 2x12 stringers, treads w/ nosing, risers, upper ledger,
 * lower landing pad, and optional translucent 2x12 stock board overlay.
 */
export function buildStairs3D(calc, options, palette) {
  const group = new THREE.Group();
  if (!calc) return group;

  const SCALE = 1 / 12; // inches -> feet
  const totalRise = calc.height * SCALE;
  const totalRun = calc.totalRun * SCALE;
  const rise = calc.actualRise * SCALE;
  const firstRise = Math.max(0.05, calc.firstRise * SCALE);
  const run = calc.run * SCALE;
  const width = (options.stairWidthInches || 36) * SCALE;
  const treadThick = (options.treadThickness || 1.0) * SCALE;
  const nosing = (options.nosingProjection || 1.0) * SCALE;
  const stringerThick = 1.5 * SCALE;
  const boardDepth = 11.25 * SCALE; // nominal 2x12 = 11.25"

  const stringerMat = createStandardMat(palette.woodMat, palette);
  const treadMat = createStandardMat(palette.accent, palette, { roughness: 0.35 });
  const riserMat = createStandardMat(palette.primaryMat, palette);
  const slabMat = createStandardMat(palette.concreteMat, palette, { roughness: 0.85 });

  // 1. Build 2D notched stringer profile via THREE.Shape
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  let curX = 0;
  let curY = firstRise;
  shape.lineTo(curX, curY);

  for (let i = 0; i < calc.treads; i++) {
    curX += run;
    shape.lineTo(curX, curY);
    if (i < calc.treads - 1 || options.mountType === 'standard') {
      curY += rise;
      shape.lineTo(curX, Math.min(curY, totalRise));
    }
  }

  // Back vertical cut at upper landing
  const hyp = Math.sqrt(run * run + rise * rise);
  const perpX = boardDepth * (rise / hyp);
  const perpY = boardDepth * (run / hyp);

  const topEndX = curX;
  const topEndY = Math.min(curY, totalRise);
  const bottomBackY = Math.max(0, topEndY - perpY - (rise / run) * 0.25);

  shape.lineTo(topEndX, Math.max(0, bottomBackY));

  // Bottom diagonal edge intersecting ground (y = 0)
  const slope = rise / run;
  const bottomGroundX = Math.max(0.15, topEndX - bottomBackY / slope);
  shape.lineTo(Math.min(bottomGroundX, totalRun - 0.1), 0);
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: stringerThick,
    bevelEnabled: false,
  });

  // Place `stringerCount` notched stringers evenly across width
  const count = Math.max(2, calc.stringerCount || 3);
  for (let s = 0; s < count; s++) {
    const t = count === 1 ? 0.5 : s / (count - 1);
    const zPos = -width / 2 + t * (width - stringerThick);
    const mesh = addMeshWithEdges(group, extrudeGeo.clone(), stringerMat, palette.edgeColor, 0.7);
    mesh.position.set(0, 0, zPos);
  }
  extrudeGeo.dispose();

  // 2. Place Treads & Risers
  for (let i = 0; i < calc.treads; i++) {
    const treadY = firstRise + i * rise + treadThick / 2;
    const treadX = i * run + (run - nosing) / 2;
    const treadGeo = new THREE.BoxGeometry(run + nosing, treadThick, width + 0.08);
    const treadMesh = addMeshWithEdges(group, treadGeo, treadMat, palette.edgeColor, 0.5);
    treadMesh.position.set(treadX, treadY, 0);

    // Riser board on the front vertical face
    const rHeight = i === 0 ? firstRise : rise;
    const riserGeo = new THREE.BoxGeometry(0.75 * SCALE, rHeight, width);
    const riserMesh = addMeshWithEdges(group, riserGeo, riserMat, palette.edgeColor, 0.35);
    riserMesh.position.set(i * run - 0.38 * SCALE, firstRise + i * rise - rHeight / 2, 0);
  }

  // 3. Structural Context: Lower concrete landing & Upper floor rim joist
  const lowerPadGeo = new THREE.BoxGeometry(2.6, 0.35, width + 1.4);
  const lowerPad = addMeshWithEdges(group, lowerPadGeo, slabMat, palette.edgeColor, 0.3);
  lowerPad.position.set(-1.0, -0.175, 0);

  const upperDeckGeo = new THREE.BoxGeometry(2.2, 0.85, width + 1.4);
  const upperDeck = addMeshWithEdges(group, upperDeckGeo, slabMat, palette.edgeColor, 0.35);
  upperDeck.position.set(totalRun + 1.1, totalRise - 0.425, 0);

  // 4. Optional 2x12 Cutout Lumber Ghost Board Overlay
  if (options.showCutoutBoard) {
    const angle = Math.atan2(rise, run);
    const boardLen = Math.sqrt(totalRun * totalRun + totalRise * totalRise) + 1.0;
    const ghostGeo = new THREE.BoxGeometry(boardLen, boardDepth, stringerThick * 1.4);
    const ghostMat = new THREE.MeshStandardMaterial({
      color: palette.accentAlt,
      transparent: true,
      opacity: 0.32,
      roughness: 0.2,
    });
    const ghostMesh = addMeshWithEdges(group, ghostGeo, ghostMat, palette.accentAlt, 0.9);
    ghostMesh.position.set(
      totalRun / 2 + perpX * 0.2,
      totalRise / 2 - perpY * 0.35,
      width / 2 + 0.18
    );
    ghostMesh.rotation.z = angle;
  }

  // Center entire assembly horizontally around X=0
  group.position.set(-totalRun / 2, 0, 0);
  return group;
}
