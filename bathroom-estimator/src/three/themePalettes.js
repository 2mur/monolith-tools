import * as THREE from 'three';

export const THREE_THEME_PALETTES = {
  y3k: {
    bg: 0xd0d7e0,
    gridMain: 0x64748b,
    gridSub: 0x94a3b8,
    ambient: 0xffffff,
    keyLight: 0xffffff,
    rimLight: 0x38bdf8,
    primaryMat: 0xe2e8f0,
    secondaryMat: 0x94a3b8,
    concreteMat: 0xb8c2ce,
    woodMat: 0xd8dee6,
    metalMat: 0xf1f5f9,
    accent: 0x0284c7,
    accentAlt: 0xe11d48,
    edgeColor: 0x0f172a,
    metalness: 0.55,
    roughness: 0.25,
  },
  mri: {
    bg: 0x060b10,
    gridMain: 0x22d3ee,
    gridSub: 0x164e63,
    ambient: 0x38bdf8,
    keyLight: 0xcffafe,
    rimLight: 0x2dd4bf,
    primaryMat: 0x164e63,
    secondaryMat: 0x0e3746,
    concreteMat: 0x0b2530,
    woodMat: 0x1e5c70,
    metalMat: 0x67e8f9,
    accent: 0x22d3ee,
    accentAlt: 0x2dd4bf,
    edgeColor: 0x67e8f9,
    metalness: 0.3,
    roughness: 0.45,
  },
  uv: {
    bg: 0x090514,
    gridMain: 0xa855f7,
    gridSub: 0x3b0764,
    ambient: 0x8b5cf6,
    keyLight: 0xe9d5ff,
    rimLight: 0xccff00,
    primaryMat: 0x3b1764,
    secondaryMat: 0x581c87,
    concreteMat: 0x24103d,
    woodMat: 0x6b21a8,
    metalMat: 0xd8b4fe,
    accent: 0xccff00,
    accentAlt: 0xe879f9,
    edgeColor: 0xccff00,
    metalness: 0.25,
    roughness: 0.5,
  },
  'dark-brutal': {
    bg: 0x0f0f11,
    gridMain: 0x52525b,
    gridSub: 0x27272a,
    ambient: 0xd4d4d8,
    keyLight: 0xf4f4f5,
    rimLight: 0xff4d00,
    primaryMat: 0x52525b,
    secondaryMat: 0x3f3f46,
    concreteMat: 0x2e2e33,
    woodMat: 0x78716c,
    metalMat: 0xa1a1aa,
    accent: 0xff4d00,
    accentAlt: 0xe4e4e7,
    edgeColor: 0xf4f4f0,
    metalness: 0.2,
    roughness: 0.78,
  },
  cyber: {
    bg: 0x040a07,
    gridMain: 0x00ff88,
    gridSub: 0x064e3b,
    ambient: 0x10b981,
    keyLight: 0xa7f3d0,
    rimLight: 0xffb800,
    primaryMat: 0x065f46,
    secondaryMat: 0x064e3b,
    concreteMat: 0x052e22,
    woodMat: 0x047857,
    metalMat: 0x34d399,
    accent: 0x00ff88,
    accentAlt: 0xffb800,
    edgeColor: 0x00ff88,
    metalness: 0.4,
    roughness: 0.35,
  },
  'street-asphalt': {
    bg: 0x16181a,
    gridMain: 0xfacc15,
    gridSub: 0x33383d,
    ambient: 0xd4d8de,
    keyLight: 0xffffff,
    rimLight: 0xfacc15,
    primaryMat: 0x4b5563,
    secondaryMat: 0x374151,
    concreteMat: 0x262a2e,
    woodMat: 0x78716c,
    metalMat: 0xd1d5db,
    accent: 0xfacc15,
    accentAlt: 0xf97316,
    edgeColor: 0xf8fafc,
    metalness: 0.25,
    roughness: 0.75,
  },
  'rust-foundry': {
    bg: 0x171210,
    gridMain: 0xe05a32,
    gridSub: 0x3d2a23,
    ambient: 0xd6bfa9,
    keyLight: 0xfff1e6,
    rimLight: 0xe05a32,
    primaryMat: 0x6b4f43,
    secondaryMat: 0x4a362e,
    concreteMat: 0x332621,
    woodMat: 0x8c624b,
    metalMat: 0xc9b8ab,
    accent: 0xe05a32,
    accentAlt: 0xd4a373,
    edgeColor: 0xf4ece6,
    metalness: 0.35,
    roughness: 0.68,
  },
  'timber-hearth': {
    bg: 0xefe7dc,
    gridMain: 0x8c6d56,
    gridSub: 0xd4c4b0,
    ambient: 0xfff8ef,
    keyLight: 0xffffff,
    rimLight: 0xb45309,
    primaryMat: 0xd9c7b2,
    secondaryMat: 0xb89f85,
    concreteMat: 0xc9bfb4,
    woodMat: 0xb07d52,
    metalMat: 0xe7dfd5,
    accent: 0xb45309,
    accentAlt: 0x2e5b47,
    edgeColor: 0x3d2a1f,
    metalness: 0.12,
    roughness: 0.72,
  },
  'montreal-stone': {
    bg: 0xe8e4db,
    gridMain: 0x52656b,
    gridSub: 0xc9c3b6,
    ambient: 0xfaf8f2,
    keyLight: 0xffffff,
    rimLight: 0x2a6f5e,
    primaryMat: 0xc2c8c5,
    secondaryMat: 0x9aa4a6,
    concreteMat: 0xb5b2a8,
    woodMat: 0xb89976,
    metalMat: 0xe4e2dc,
    accent: 0x2a6f5e,
    accentAlt: 0xb07d2b,
    edgeColor: 0x1d262b,
    metalness: 0.18,
    roughness: 0.65,
  },
  'studio-swiss': {
    bg: 0xffffff,
    gridMain: 0x9ca3af,
    gridSub: 0xe5e7eb,
    ambient: 0xffffff,
    keyLight: 0xffffff,
    rimLight: 0xd1d5db,
    primaryMat: 0xe5e7eb,
    secondaryMat: 0xd1d5db,
    concreteMat: 0xf3f4f6,
    woodMat: 0xd1d5db,
    metalMat: 0x111111,
    accent: 0x111111,
    accentAlt: 0x4b5563,
    edgeColor: 0x111111,
    metalness: 0.1,
    roughness: 0.55,
  },
  'studio-monograph': {
    bg: 0xf6f3ed,
    gridMain: 0x9c7a54,
    gridSub: 0xe3dcd1,
    ambient: 0xfffdf9,
    keyLight: 0xffffff,
    rimLight: 0x9c7a54,
    primaryMat: 0xe5dfd5,
    secondaryMat: 0xc7b8a3,
    concreteMat: 0xd9d2c7,
    woodMat: 0x9c7a54,
    metalMat: 0x2a2724,
    accent: 0x1a1917,
    accentAlt: 0x9c7a54,
    edgeColor: 0x1a1917,
    metalness: 0.15,
    roughness: 0.62,
  },
  'studio-sky': {
    bg: 0xf0f5fa,
    gridMain: 0x689bc4,
    gridSub: 0xd5e3f0,
    ambient: 0xffffff,
    keyLight: 0xffffff,
    rimLight: 0x3b6f9c,
    primaryMat: 0xe3edf6,
    secondaryMat: 0xbad0e4,
    concreteMat: 0xd8e4ef,
    woodMat: 0x9cb7cf,
    metalMat: 0xffffff,
    accent: 0x3b6f9c,
    accentAlt: 0x689bc4,
    edgeColor: 0x1b364f,
    metalness: 0.22,
    roughness: 0.42,
  },
};

export function getPalette(theme) {
  return THREE_THEME_PALETTES[theme] || THREE_THEME_PALETTES.y3k;
}

export function createStandardMat(color, palette, overrides = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: palette.metalness,
    roughness: palette.roughness,
    ...overrides,
  });
}

export function addMeshWithEdges(parent, geometry, material, edgeColor, edgeOpacity = 0.55) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  const edges = new THREE.EdgesGeometry(geometry, 18);
  const line = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({
      color: edgeColor,
      transparent: true,
      opacity: edgeOpacity,
    })
  );
  mesh.add(line);
  return mesh;
}

export function disposeGroup(group) {
  if (!group) return;
  group.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
}
