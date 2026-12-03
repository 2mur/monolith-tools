import * as THREE from 'three';
import { createStandardMat, addMeshWithEdges } from '../themePalettes';

/**
 * Procedural 3D Bathroom Room & Fixture Generator (1 unit = 1 ft).
 * Reads exact room dimensions (`length x width`) and every placed 2D floorplan
 * fixture (`x, y, w, h, r`, where 10 SVG units = 1 ft) to construct a live 3D room.
 */
function buildToiletMesh(wFt, hFt, palette) {
  const g = new THREE.Group();
  const porcelain = createStandardMat(palette.metalMat, palette, { roughness: 0.18, metalness: 0.25 });
  const accentMat = createStandardMat(palette.accent, palette);

  // Pedestal base
  const base = addMeshWithEdges(g, new THREE.CylinderGeometry(wFt * 0.26, wFt * 0.3, 1.1, 10), porcelain, palette.edgeColor, 0.35);
  base.position.set(0, 0.55, hFt * 0.08);

  // Bowl
  const bowl = addMeshWithEdges(g, new THREE.CylinderGeometry(wFt * 0.36, wFt * 0.28, 0.45, 12), porcelain, palette.edgeColor, 0.45);
  bowl.scale.set(0.95, 1, 1.2);
  bowl.position.set(0, 1.25, hFt * 0.12);

  // Seat lid accent
  const lid = addMeshWithEdges(g, new THREE.BoxGeometry(wFt * 0.66, 0.08, hFt * 0.55), accentMat, palette.edgeColor, 0.5);
  lid.position.set(0, 1.52, hFt * 0.12);

  // Rear tank
  const tank = addMeshWithEdges(g, new THREE.BoxGeometry(wFt * 0.78, 1.35, hFt * 0.34), porcelain, palette.edgeColor, 0.55);
  tank.position.set(0, 1.75, -hFt * 0.28);

  return g;
}

function buildShowerMesh(wFt, hFt, palette) {
  const g = new THREE.Group();
  const panMat = createStandardMat(palette.concreteMat, palette);
  const glassMat = new THREE.MeshStandardMaterial({
    color: palette.accent,
    transparent: true,
    opacity: 0.24,
    roughness: 0.1,
    metalness: 0.5,
  });
  const metalMat = createStandardMat(palette.accentAlt, palette, { metalness: 0.75, roughness: 0.2 });

  // Shower curb & pan
  const pan = addMeshWithEdges(g, new THREE.BoxGeometry(wFt, 0.32, hFt), panMat, palette.edgeColor, 0.6);
  pan.position.y = 0.16;

  // Center drain
  const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 10), metalMat);
  drain.position.set(0, 0.34, 0);
  g.add(drain);

  // Glass enclosure panels (front + right)
  const glassH = 6.6;
  const frontGlass = addMeshWithEdges(g, new THREE.BoxGeometry(wFt, glassH, 0.08), glassMat, palette.accent, 0.85);
  frontGlass.position.set(0, 0.32 + glassH / 2, hFt / 2 - 0.05);

  const sideGlass = addMeshWithEdges(g, new THREE.BoxGeometry(0.08, glassH, hFt), glassMat, palette.accent, 0.85);
  sideGlass.position.set(wFt / 2 - 0.05, 0.32 + glassH / 2, 0);

  // Overhead rain shower riser & head
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 5.8, 8), metalMat);
  pipe.position.set(0, 3.2, -hFt / 2 + 0.18);
  g.add(pipe);

  const head = addMeshWithEdges(g, new THREE.CylinderGeometry(0.35, 0.35, 0.08, 12), metalMat, palette.edgeColor, 0.6);
  head.position.set(0, 6.2, -hFt / 2 + 0.75);

  return g;
}

function buildVanityMesh(wFt, hFt, palette) {
  const g = new THREE.Group();
  const cabMat = createStandardMat(palette.woodMat, palette);
  const topMat = createStandardMat(palette.metalMat, palette, { roughness: 0.2 });
  const accentMat = createStandardMat(palette.accent, palette, { metalness: 0.7, roughness: 0.2 });

  // Cabinet base
  const cab = addMeshWithEdges(g, new THREE.BoxGeometry(wFt, 2.7, hFt), cabMat, palette.edgeColor, 0.55);
  cab.position.y = 1.35;

  // Countertop slab
  const counter = addMeshWithEdges(g, new THREE.BoxGeometry(wFt + 0.12, 0.16, hFt + 0.1), topMat, palette.edgeColor, 0.65);
  counter.position.y = 2.78;

  // Basin rim
  const basin = addMeshWithEdges(g, new THREE.CylinderGeometry(Math.min(wFt, hFt) * 0.34, Math.min(wFt, hFt) * 0.28, 0.14, 14), accentMat, palette.edgeColor, 0.5);
  basin.position.set(0, 2.9, 0.05);

  // Mirror plane above vanity
  const mirrorMat = new THREE.MeshStandardMaterial({
    color: palette.accent,
    metalness: 0.88,
    roughness: 0.12,
    transparent: true,
    opacity: 0.45,
  });
  const mirror = addMeshWithEdges(g, new THREE.BoxGeometry(wFt * 0.86, 2.6, 0.08), mirrorMat, palette.accent, 0.85);
  mirror.position.set(0, 5.1, -hFt / 2 + 0.08);

  return g;
}

export function buildBathroom3D(project, options, palette) {
  const group = new THREE.Group();
  if (!project?.specs) return group;

  const L = Math.max(4, Number(project.specs.length) || 10);
  const W = Math.max(4, Number(project.specs.width) || 8);
  const wallH = 8.0;
  const wallT = 0.4;

  // Floor Slab
  const tileColor =
    project.specs.tileType === 'marble'
      ? palette.metalMat
      : project.specs.tileType === 'porcelain'
        ? palette.primaryMat
        : palette.concreteMat;
  const floorMat = createStandardMat(tileColor, palette, { roughness: 0.45 });
  const floor = addMeshWithEdges(group, new THREE.BoxGeometry(L, 0.35, W), floorMat, palette.accent, 0.6);
  floor.position.y = -0.175;

  // Back & Left Structural Walls (cutaway front/right walls when cutaway mode is active)
  const wallMat = createStandardMat(palette.secondaryMat, palette, { roughness: 0.8 });
  const backWall = addMeshWithEdges(group, new THREE.BoxGeometry(L + wallT * 2, wallH, wallT), wallMat, palette.edgeColor, 0.45);
  backWall.position.set(0, wallH / 2, -W / 2 - wallT / 2);

  const leftWall = addMeshWithEdges(group, new THREE.BoxGeometry(wallT, wallH, W), wallMat, palette.edgeColor, 0.45);
  leftWall.position.set(-L / 2 - wallT / 2, wallH / 2, 0);

  if (!options.cutawayWalls) {
    const frontWallMat = createStandardMat(palette.secondaryMat, palette, { transparent: true, opacity: 0.28 });
    const frontWall = addMeshWithEdges(group, new THREE.BoxGeometry(L + wallT * 2, wallH, wallT), frontWallMat, palette.edgeColor, 0.3);
    frontWall.position.set(0, wallH / 2, W / 2 + wallT / 2);

    const rightWall = addMeshWithEdges(group, new THREE.BoxGeometry(wallT, wallH, W), frontWallMat, palette.edgeColor, 0.3);
    rightWall.position.set(L / 2 + wallT / 2, wallH / 2, 0);
  } else {
    // Low architectural curb outline on open sides so room footprint stays crisp
    const curbMat = createStandardMat(palette.accent, palette);
    const curbFront = new THREE.Mesh(new THREE.BoxGeometry(L, 0.14, 0.14), curbMat);
    curbFront.position.set(0, 0.07, W / 2);
    const curbRight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, W), curbMat);
    curbRight.position.set(L / 2, 0.07, 0);
    group.add(curbFront, curbRight);
  }

  // Place every 2D Floorplan Fixture in 3D space (10 SVG units = 1 ft)
  const items = project.items || [];
  items.forEach((item) => {
    const wFt = Math.max(1.2, (Number(item.w) || 20) / 10);
    const hFt = Math.max(1.2, (Number(item.h) || 20) / 10);
    const cx = (Number(item.x) || 0) / 10 + wFt / 2 - L / 2;
    const cz = (Number(item.y) || 0) / 10 + hFt / 2 - W / 2;
    const rotRad = -((Number(item.r) || 0) * Math.PI) / 180;

    let fixtureGroup = null;
    if (item.type === 'toilet') fixtureGroup = buildToiletMesh(wFt, hFt, palette);
    else if (item.type === 'shower') fixtureGroup = buildShowerMesh(wFt, hFt, palette);
    else fixtureGroup = buildVanityMesh(wFt, hFt, palette);

    fixtureGroup.position.set(cx, 0, cz);
    fixtureGroup.rotation.y = rotRad;
    group.add(fixtureGroup);
  });

  return group;
}
