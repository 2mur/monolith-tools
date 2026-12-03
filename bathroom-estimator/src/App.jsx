import React, { useEffect, useState } from 'react';
import './App.css';
import './design-lab-axes.css';
import StyleLab from './components/StyleLab';
import MonolithLogo from './components/MonolithLogo';
import BathroomTool from './tools/BathroomTool';
import StairsTool from './tools/StairsTool';
import ConcreteTool from './tools/ConcreteTool';
import RoofTool from './tools/RoofTool';

const VALID_THEMES = [
  'y3k',
  'mri',
  'uv',
  'dark-brutal',
  'cyber',
  'street-asphalt',
  'rust-foundry',
  'timber-hearth',
  'montreal-stone',
  'studio-swiss',
  'studio-monograph',
  'studio-sky',
];
const VALID_BGS = [
  'formwork',
  'dither-concrete',
  'terrazzo',
  'fluted',
  'cinder',
  'diamond-plate',
  'street-curb',
  'lime-plaster',
  'cedar-slat',
  'studio-columns',
  'studio-ivory',
  'studio-facets',
];
const VALID_FONTS = [
  'grotesk',
  'condensed',
  'syne',
  'orbitron',
  'mono',
  'street',
  'foundry',
  'heritage',
  'neighbor',
  'swiss-sans',
  'editorial-clean',
  'airy-modern',
];
const VALID_BOXES = [
  'slab',
  'hairline',
  'heavy',
  'bracket',
  'chamfer',
  'street-tag',
  'steel-plate',
  'cozy-card',
  'timber-frame',
  'studio-rule',
  'studio-gallery',
  'studio-cloud',
];
const VALID_LOGOS = [
  'ribbon-m',
  'neg-slab',
  'slash-m',
  'arch-m',
  'wire-m',
  'chevron-m',
  'stencil-m',
  'beam-m',
  'chrome-m',
  'echo-m',
];

const DEFAULT_DEMO_PROJECT = {
  id: 'PRJ-MTL01',
  name: 'Westmount Primary Bath',
  address: 'Surrey Gardens, Westmount',
  propertyType: 'house',
  specs: {
    length: 12,
    width: 9,
    demoTile: true,
    demoFloor: false,
    demoPlumbing: true,
    replacePlumbing: true,
    tileType: 'porcelain',
    tileDim: '24x24',
    sinkType: 'double',
  },
  items: [
    { id: 'ITM-1', type: 'shower', x: 5, y: 5, w: 42, h: 36, r: 0 },
    { id: 'ITM-2', type: 'vanity', x: 60, y: 5, w: 48, h: 20, r: 0 },
    { id: 'ITM-3', type: 'toilet', x: 92, y: 52, w: 18, h: 24, r: 270 },
  ],
};

function loadInitialProjects() {
  try {
    const saved =
      localStorage.getItem('monolith-tools-projects') ||
      localStorage.getItem('bathify-projects');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore corrupted localStorage
  }
  return [DEFAULT_DEMO_PROJECT];
}

function loadOption(key, valid, fallback) {
  const saved = localStorage.getItem(key);
  return valid.includes(saved) ? saved : fallback;
}

export default function App() {
  const [activeTool, setActiveTool] = useState('stairs'); // 'bathroom' | 'stairs' | 'concrete' | 'roof'
  const [theme, setTheme] = useState(() => loadOption('monolith-tools-theme', VALID_THEMES, 'y3k'));
  const [bg, setBg] = useState(() => loadOption('monolith-tools-bg', VALID_BGS, 'formwork'));
  const [font, setFont] = useState(() => loadOption('monolith-tools-font', VALID_FONTS, 'grotesk'));
  const [box, setBox] = useState(() => loadOption('monolith-tools-box', VALID_BOXES, 'slab'));
  const [logo, setLogo] = useState(() => loadOption('monolith-tools-logo', VALID_LOGOS, 'ribbon-m'));
  const [projects, setProjects] = useState(loadInitialProjects);
  const [activeProjectId, setActiveProjectId] = useState(() => loadInitialProjects()[0]?.id || null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', address: '', propertyType: 'house' });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('monolith-tools-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-bg', bg);
    localStorage.setItem('monolith-tools-bg', bg);
  }, [bg]);

  useEffect(() => {
    document.documentElement.setAttribute('data-font', font);
    localStorage.setItem('monolith-tools-font', font);
  }, [font]);

  useEffect(() => {
    document.documentElement.setAttribute('data-box', box);
    localStorage.setItem('monolith-tools-box', box);
  }, [box]);

  useEffect(() => {
    localStorage.setItem('monolith-tools-logo', logo);
  }, [logo]);

  useEffect(() => {
    localStorage.setItem('monolith-tools-projects', JSON.stringify(projects));
  }, [projects]);

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0] || null;

  const handleUpdateProject = (updated) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleCreateProject = (e) => {
    e.preventDefault();
    const id = `PRJ-${Date.now().toString().slice(-5)}`;
    const created = {
      id,
      ...newProject,
      specs: {
        length: 10,
        width: 8,
        demoTile: false,
        demoFloor: false,
        demoPlumbing: false,
        replacePlumbing: false,
        tileType: 'ceramic',
        tileDim: '12x12',
        sinkType: 'single',
      },
      items: [],
    };
    setProjects((prev) => [created, ...prev]);
    setActiveProjectId(id);
    setActiveTool('bathroom');
    setNewProject({ name: '', address: '', propertyType: 'house' });
    setIsModalOpen(false);
  };

  return (
    <div className="tools-shell">
      {/* LEFT ARCHITECTURAL RAIL */}
      <nav className="tools-rail" aria-label="Monolith Tools Navigation">
        <div className="rail-brand">
          <div className="rail-brand-top">
            <div className="brand-mark-svg">
              <MonolithLogo variant={logo} size={34} />
            </div>
            <h1>MONOLITH TOOLS</h1>
          </div>
          <p className="sys-status">[ INTERNAL // THREE.JS 3D ENGINE ]</p>
        </div>

        <div>
          <div className="rail-section-label">TOOL MODULES</div>
          <div className="tool-nav-list">
            <button
              type="button"
              className={`tool-nav-btn ${activeTool === 'bathroom' ? 'active' : ''}`}
              onClick={() => setActiveTool('bathroom')}
            >
              <span>BATHROOM 3D</span>
              <span className="nav-code">01</span>
            </button>
            <button
              type="button"
              className={`tool-nav-btn ${activeTool === 'stairs' ? 'active' : ''}`}
              onClick={() => setActiveTool('stairs')}
            >
              <span>STAIRS STRINGER</span>
              <span className="nav-code">02</span>
            </button>
            <button
              type="button"
              className={`tool-nav-btn ${activeTool === 'concrete' ? 'active' : ''}`}
              onClick={() => setActiveTool('concrete')}
            >
              <span>CONCRETE SLAB</span>
              <span className="nav-code">03</span>
            </button>
            <button
              type="button"
              className={`tool-nav-btn ${activeTool === 'roof' ? 'active' : ''}`}
              onClick={() => setActiveTool('roof')}
            >
              <span>ROOF RAFTER</span>
              <span className="nav-code">04</span>
            </button>
          </div>
        </div>

        {activeTool === 'bathroom' && (
          <div className="rail-projects">
            <div className="rail-section-label">BATHROOM JOBS</div>
            <button type="button" className="new-project-trigger" onClick={() => setIsModalOpen(true)}>
              + NEW JOB
            </button>
            {projects.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`project-item-btn ${activeProject?.id === p.id ? 'active' : ''}`}
                onClick={() => setActiveProjectId(p.id)}
              >
                <strong>{p.name}</strong>
                <span>{p.id} · {p.specs.length}×{p.specs.width} ft</span>
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* ACTIVE TOOL WORKSPACE */}
      <main className="tools-main">
        {activeTool === 'bathroom' && (
          <BathroomTool
            project={activeProject}
            onUpdateProject={handleUpdateProject}
            theme={theme}
          />
        )}
        {activeTool === 'stairs' && <StairsTool theme={theme} />}
        {activeTool === 'concrete' && <ConcreteTool theme={theme} />}
        {activeTool === 'roof' && <RoofTool theme={theme} />}
      </main>

      {/* NEW BATHROOM JOB MODAL */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 className="panel-heading">&gt; INIT_BATHROOM_JOB</h3>
            <form onSubmit={handleCreateProject} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="control-group">
                <label>Job Name</label>
                <input
                  required
                  type="text"
                  className="mt-input"
                  value={newProject.name}
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                />
              </div>
              <div className="control-group">
                <label>Address / Sector</label>
                <input
                  required
                  type="text"
                  className="mt-input"
                  value={newProject.address}
                  onChange={(e) => setNewProject({ ...newProject, address: e.target.value })}
                />
              </div>
              <div className="control-group">
                <label>Structure Type</label>
                <select
                  className="mt-select"
                  value={newProject.propertyType}
                  onChange={(e) => setNewProject({ ...newProject, propertyType: e.target.value })}
                >
                  <option value="house">HOUSE</option>
                  <option value="condo">CONDO</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="hud-btn" onClick={() => setIsModalOpen(false)}>
                  ABORT
                </button>
                <button type="submit" className="btn-primary-mt">
                  CREATE JOB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SAME DESIGN LAB DOCK (STYLE, BG FX, FONTS, BOXES + 1-CLICK REF PRESETS) */}
      <StyleLab
        theme={theme}
        bg={bg}
        font={font}
        box={box}
        logo={logo}
        onChangeTheme={setTheme}
        onChangeBg={setBg}
        onChangeFont={setFont}
        onChangeBox={setBox}
        onChangeLogo={setLogo}
        onApplyPreset={(p) => {
          if (p.theme) setTheme(p.theme);
          if (p.bg) setBg(p.bg);
          if (p.font) setFont(p.font);
          if (p.box) setBox(p.box);
        }}
      />
    </div>
  );
}
