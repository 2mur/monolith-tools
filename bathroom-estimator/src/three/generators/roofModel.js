import * as THREE from 'three';
import { createStandardMat, addMeshWithEdges } from '../themePalettes';

/**
 * Procedurally generates a 3D Gable Roof Framing assembly (1 unit = 1 ft):
 * bearing walls, double top plates, ceiling joists/tie beams, ridge board,
 * opposing common rafters with overhang tails, purlins, and optional decking.
 */
export function buildRoof3D(calc, options, palette) {
  const group = new THREE.Group();
  if (!calc) return group;

  const halfSpan = Math.max(4, Number(calc.runFt) || 12);
  const rise = Math.max(1, Number(calc.totalRiseFt) || 6);
  const overhangFt = (Number(options.overhangInches) || 12) / 12;
  const buildingLen = Math.min(26, Math.max(12, halfSpan * 1.35));
  const wallHeight = 5.5;
  const wallThick = 0.55;

  const wallMat = createStandardMat(palette.concreteMat, palette, { roughness: 0.85 });
  const plateMat = createStandardMat(palette.accentAlt, palette);
  const lumberMat = createStandardMat(palette.woodMat, palette);
  const rafterMat = createStandardMat(palette.accent, palette, { roughness: 0.35 });

  // 1. Exterior Bearing Walls (Left & Right) + Double Top Plates
  const wallGeo = new THREE.BoxGeometry(wallThick, wallHeight, buildingLen);
  const plateGeo = new THREE.BoxGeometry(wallThick + 0.06, 0.28, buildingLen);

  for (const side of [-1, 1]) {
    const xPos = side * (halfSpan - wallThick / 2);
    const wall = addMeshWithEdges(group, wallGeo.clone(), wallMat, palette.edgeColor, 0.3);
    wall.position.set(xPos, wallHeight / 2, 0);

    const plate = addMeshWithEdges(group, plateGeo.clone(), plateMat, palette.edgeColor, 0.6);
    plate.position.set(xPos, wallHeight + 0.14, 0);
  }

  const plateTopY = wallHeight + 0.28;
  const apexY = plateTopY + rise;

  // 2. Ridge Board along the apex
  const ridgeGeo = new THREE.BoxGeometry(0.18, 0.75, buildingLen + 0.6);
  const ridge = addMeshWithEdges(group, ridgeGeo, plateMat, palette.edgeColor, 0.75);
  ridge.position.set(0, apexY - 0.1, 0);

  // 3. Ceiling Joists & Opposing Common Rafters (spaced ~2 ft O.C.)
  const bayCount = Math.max(5, Math.min(11, Math.round(buildingLen / 2.2) + 1));
  const angleRad = Math.atan2(rise, halfSpan);
  const commonLen = Math.sqrt(halfSpan * halfSpan + rise * rise);
  const overhangSlope = overhangFt / Math.cos(angleRad);
  const totalRafterLen = commonLen + overhangSlope;

  const joistGeo = new THREE.BoxGeometry(halfSpan * 2, 0.55, 0.15);
  const rafterGeo = new THREE.BoxGeometry(totalRafterLen, 0.58, 0.15);

  for (let i = 0; i < bayCount; i++) {
    const z = -buildingLen / 2 + 0.2 + (i / (bayCount - 1)) * (buildingLen - 0.4);

    // Ceiling Joist (tie beam)
    const joist = addMeshWithEdges(group, joistGeo.clone(), lumberMat, palette.edgeColor, 0.35);
    joist.position.set(0, plateTopY + 0.28, z);

    // Left & Right Common Rafters extending from ridge past wall plate by overhang
    const midFromRidge = totalRafterLen / 2;
    const dx = Math.cos(angleRad) * midFromRidge;
    const dy = Math.sin(angleRad) * midFromRidge;

    const leftRafter = addMeshWithEdges(group, rafterGeo.clone(), rafterMat, palette.edgeColor, 0.55);
    leftRafter.position.set(-dx, apexY - dy + 0.15, z);
    leftRafter.rotation.z = angleRad;

    const rightRafter = addMeshWithEdges(group, rafterGeo.clone(), rafterMat, palette.edgeColor, 0.55);
    rightRafter.position.set(dx, apexY - dy + 0.15, z);
    rightRafter.rotation.z = -angleRad;
  }

  // 4. Mid-span Purlins & Fascia Boards
  const purlinGeo = new THREE.BoxGeometry(0.32, 0.32, buildingLen + 0.4);
  const fasciaGeo = new THREE.BoxGeometry(0.14, 0.65, buildingLen + 0.4);
  const eaveX = halfSpan + overhangFt;
  const eaveY = apexY - Math.tan(angleRad) * eaveX;

  for (const side of [-1, 1]) {
    const purlin = addMeshWithEdges(group, purlinGeo.clone(), plateMat, palette.edgeColor, 0.6);
    purlin.position.set(side * (halfSpan * 0.5), plateTopY + rise * 0.5 - 0.28, 0);

    const fascia = addMeshWithEdges(group, fasciaGeo.clone(), lumberMat, palette.edgeColor, 0.45);
    fascia.position.set(side * eaveX, eaveY, 0);
  }

  // 5. Optional Translucent Roof Decking / Sheathing Overlay
  if (options.showDecking) {
    const deckMat = new THREE.MeshStandardMaterial({
      color: palette.primaryMat,
      transparent: true,
      opacity: 0.32,
      roughness: 0.3,
    });
    const deckGeo = new THREE.BoxGeometry(totalRafterLen + 0.2, 0.12, buildingLen + 0.5);
    const midFromRidge = totalRafterLen / 2;
    const dx = Math.cos(angleRad) * midFromRidge;
    const dy = Math.sin(angleRad) * midFromRidge;

    const leftDeck = addMeshWithEdges(group, deckGeo, deckMat, palette.accent, 0.8);
    leftDeck.position.set(-dx, apexY - dy + 0.52, 0);
    leftDeck.rotation.z = angleRad;

    const rightDeck = addMeshWithEdges(group, deckGeo.clone(), deckMat, palette.accent, 0.8);
    rightDeck.position.set(dx, apexY - dy + 0.52, 0);
    rightDeck.rotation.z = -angleRad;
  }

  return group;
}
