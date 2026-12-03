import * as THREE from 'three';
import { createStandardMat, addMeshWithEdges } from '../themePalettes';

/**
 * Procedurally generates a 3D Concrete Slab / Pour assembly (1 unit = 1 ft):
 * gravel sub-base, perimeter 2x lumber formwork + wooden stakes,
 * internal #4 rebar steel grid cage, and poured concrete volume.
 */
export function buildConcrete3D({ length, width, thicknessInches, xrayRebar }, palette) {
  const group = new THREE.Group();
  const L = Math.max(2, Number(length) || 20);
  const W = Math.max(2, Number(width) || 15);
  const T = Math.max(0.15, (Number(thicknessInches) || 4) / 12);

  // Normalize visual scale so very large slabs fit comfortably on grid
  const maxSpan = Math.max(L, W);
  const scaleFactor = maxSpan > 24 ? 24 / maxSpan : 1;
  const sL = L * scaleFactor;
  const sW = W * scaleFactor;
  const sT = Math.max(0.25, T * scaleFactor * 2.2); // slightly emphasized vertical slab legibility

  // 1. Crushed Stone Sub-Base Pad
  const gravelMat = createStandardMat(palette.secondaryMat, palette, { roughness: 0.92 });
  const gravelGeo = new THREE.BoxGeometry(sL + 1.2, 0.32, sW + 1.2);
  const gravel = addMeshWithEdges(group, gravelGeo, gravelMat, palette.edgeColor, 0.22);
  gravel.position.y = 0.22;

  // 2. Concrete Slab Volume (translucent when X-Ray Rebar is enabled)
  const slabMat = createStandardMat(palette.concreteMat, palette, {
    transparent: xrayRebar,
    opacity: xrayRebar ? 0.3 : 0.96,
    depthWrite: !xrayRebar,
    roughness: 0.72,
  });
  const slabGeo = new THREE.BoxGeometry(sL, sT, sW);
  const slab = addMeshWithEdges(group, slabGeo, slabMat, palette.accent, xrayRebar ? 0.9 : 0.65);
  slab.position.y = 0.38 + sT / 2;

  // 3. Perimeter Formwork Boards & Wood Stakes
  const formMat = createStandardMat(palette.woodMat, palette, { roughness: 0.6 });
  const formThick = 0.18;
  const formHeight = sT + 0.18;

  const frontBackGeo = new THREE.BoxGeometry(sL + formThick * 2, formHeight, formThick);
  const fb1 = addMeshWithEdges(group, frontBackGeo, formMat, palette.edgeColor, 0.45);
  fb1.position.set(0, 0.32 + formHeight / 2, sW / 2 + formThick / 2);
  const fb2 = addMeshWithEdges(group, frontBackGeo.clone(), formMat, palette.edgeColor, 0.45);
  fb2.position.set(0, 0.32 + formHeight / 2, -sW / 2 - formThick / 2);

  const sideGeo = new THREE.BoxGeometry(formThick, formHeight, sW);
  const sd1 = addMeshWithEdges(group, sideGeo, formMat, palette.edgeColor, 0.45);
  sd1.position.set(sL / 2 + formThick / 2, 0.32 + formHeight / 2, 0);
  const sd2 = addMeshWithEdges(group, sideGeo.clone(), formMat, palette.edgeColor, 0.45);
  sd2.position.set(-sL / 2 - formThick / 2, 0.32 + formHeight / 2, 0);

  // Stakes along perimeter
  const stakeMat = createStandardMat(palette.accentAlt, palette);
  const stakeGeo = new THREE.BoxGeometry(0.14, formHeight + 0.45, 0.14);
  const stakesX = Math.max(3, Math.min(8, Math.round(sL / 3)));
  for (let i = 0; i < stakesX; i++) {
    const x = -sL / 2 + (i / (stakesX - 1)) * sL;
    for (const zSign of [-1, 1]) {
      const stake = new THREE.Mesh(stakeGeo, stakeMat);
      stake.position.set(x, 0.32 + formHeight / 2, zSign * (sW / 2 + formThick + 0.08));
      group.add(stake);
    }
  }

  // 4. Internal #4 Rebar Grid Cage (rendered prominently in X-Ray mode or subtly protruding)
  const rebarMat = createStandardMat(palette.accent, palette, {
    metalness: 0.75,
    roughness: 0.25,
    emissive: palette.accent,
    emissiveIntensity: xrayRebar ? 0.35 : 0.08,
  });
  const rebarY = 0.32 + sT * 0.52;
  const barRadius = 0.045;
  const countX = Math.max(4, Math.min(12, Math.round(sL / 1.6)));
  const countZ = Math.max(4, Math.min(12, Math.round(sW / 1.6)));

  const barXGeo = new THREE.CylinderGeometry(barRadius, barRadius, sL - 0.5, 6);
  barXGeo.rotateZ(Math.PI / 2);
  for (let i = 0; i < countZ; i++) {
    const z = -sW / 2 + 0.4 + (i / Math.max(1, countZ - 1)) * (sW - 0.8);
    const bar = new THREE.Mesh(barXGeo, rebarMat);
    bar.position.set(0, rebarY, z);
    group.add(bar);
  }

  const barZGeo = new THREE.CylinderGeometry(barRadius, barRadius, sW - 0.5, 6);
  barZGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < countX; i++) {
    const x = -sL / 2 + 0.4 + (i / Math.max(1, countX - 1)) * (sL - 0.8);
    const bar = new THREE.Mesh(barZGeo, rebarMat);
    bar.position.set(x, rebarY + barRadius * 1.4, 0);
    group.add(bar);
  }

  return group;
}
