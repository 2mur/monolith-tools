import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { getPalette, disposeGroup } from './themePalettes';

export default function ThreeViewport({
  title,
  theme,
  buildModel,
  deps = [],
  extraControls = null,
  height = 490,
}) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const modelRootRef = useRef(null);
  const gridRef = useRef(null);
  const lightsRef = useRef(null);
  const rendererRef = useRef(null);
  const hasFittedRef = useRef(false);

  const [wireframe, setWireframe] = useState(false);
  const [autoSpin, setAutoSpin] = useState(false);
  const autoSpinRef = useRef(false);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  const fitCamera = () => {
    const model = modelRootRef.current;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!model || !camera || !controls) return;

    const box = new THREE.Box3().setFromObject(model);
    if (box.isEmpty()) return;

    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 2);
    const fov = camera.fov * (Math.PI / 180);
    const dist = (maxDim / (2 * Math.tan(fov / 2))) * 1.75;

    camera.position.set(center.x + dist * 0.75, center.y + dist * 0.52, center.z + dist * 0.85);
    controls.target.copy(center);
    controls.update();
  };

  // Initialize Three.js scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const width = container.clientWidth || 720;
    const h = container.clientHeight || 440;

    const camera = new THREE.PerspectiveCamera(42, width / h, 0.1, 1000);
    camera.position.set(12, 9, 14);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.495;
    controlsRef.current = controls;

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(18, 28, 20);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rimLight.position.set(-18, 12, -16);

    scene.add(ambient, keyLight, rimLight);
    lightsRef.current = { ambient, keyLight, rimLight };

    // Ground grid
    const grid = new THREE.GridHelper(60, 40, 0x64748b, 0x94a3b8);
    grid.position.y = -0.02;
    scene.add(grid);
    gridRef.current = grid;

    // Procedural model container
    const modelRoot = new THREE.Group();
    scene.add(modelRoot);
    modelRootRef.current = modelRoot;

    // Resize observer
    const resizeObserver = new ResizeObserver(() => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth || 720;
      const ch = container.clientHeight || 440;
      cameraRef.current.aspect = w / ch;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, ch);
    });
    resizeObserver.observe(container);

    // Animation loop
    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (autoSpinRef.current && modelRootRef.current) {
        modelRootRef.current.rotation.y += 0.0045;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      controls.dispose();
      disposeGroup(modelRoot);
      renderer.dispose();
    };
  }, []);

  // Update theme lighting/grid & rebuild procedural 3D model whenever params or theme change
  useEffect(() => {
    const scene = sceneRef.current;
    const modelRoot = modelRootRef.current;
    const lights = lightsRef.current;
    if (!scene || !modelRoot || !lights) return;

    const palette = getPalette(theme);
    scene.background = new THREE.Color(palette.bg);
    scene.fog = new THREE.Fog(palette.bg, 38, 95);

    lights.ambient.color.setHex(palette.ambient);
    lights.keyLight.color.setHex(palette.keyLight);
    lights.rimLight.color.setHex(palette.rimLight);

    if (gridRef.current) {
      scene.remove(gridRef.current);
      gridRef.current.geometry.dispose();
      if (Array.isArray(gridRef.current.material)) {
        gridRef.current.material.forEach((m) => m.dispose());
      } else {
        gridRef.current.material.dispose();
      }
    }
    const newGrid = new THREE.GridHelper(60, 40, palette.gridMain, palette.gridSub);
    newGrid.position.y = -0.02;
    scene.add(newGrid);
    gridRef.current = newGrid;

    // Clear previous generated geometry
    const prevRotY = modelRoot.rotation.y;
    disposeGroup(modelRoot);
    while (modelRoot.children.length > 0) {
      modelRoot.remove(modelRoot.children[0]);
    }

    // Invoke procedural model script
    const generated = buildModel(palette);
    if (generated) {
      modelRoot.add(generated);
      // Apply wireframe state
      modelRoot.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => {
              m.wireframe = wireframe;
            });
          } else {
            obj.material.wireframe = wireframe;
          }
        }
      });
    }
    modelRoot.rotation.y = prevRotY;

    if (!hasFittedRef.current) {
      fitCamera();
      hasFittedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, wireframe, ...deps]);

  return (
    <div className="three-viewport-shell" style={{ height }}>
      <div className="three-hud-bar">
        <span className="three-hud-title">[ 3D // {title} ]</span>
        <div className="three-hud-actions">
          {extraControls}
          <button
            type="button"
            className={`hud-btn ${wireframe ? 'active' : ''}`}
            onClick={() => setWireframe((w) => !w)}
          >
            WIREFRAME
          </button>
          <button
            type="button"
            className={`hud-btn ${autoSpin ? 'active' : ''}`}
            onClick={() => setAutoSpin((s) => !s)}
          >
            SPIN
          </button>
          <button type="button" className="hud-btn" onClick={fitCamera}>
            RESET CAM
          </button>
        </div>
      </div>

      <div className="three-canvas-mount" ref={mountRef} />
      <div className="three-controls-hint">DRAG: ORBIT // SCROLL: ZOOM // RIGHT-DRAG: PAN</div>
    </div>
  );
}
