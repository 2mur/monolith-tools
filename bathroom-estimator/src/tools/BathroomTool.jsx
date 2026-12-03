import React, { useRef, useState } from 'react';
import ThreeViewport from '../three/ThreeViewport';
import { buildBathroom3D } from '../three/generators/bathroomModel';

export function calculateBathroomTotal(project) {
  if (!project?.specs) return 0;
  const { specs, items = [] } = project;
  const area = (Number(specs.length) || 0) * (Number(specs.width) || 0);
  let total = 1500; // Base labor & staging

  if (specs.demoTile) total += 500;
  if (specs.demoFloor) total += area * 4;
  if (specs.demoPlumbing) total += 300;
  if (specs.replacePlumbing) total += 1200;

  const tileRates = { ceramic: 5, porcelain: 9, marble: 18 };
  const dimMultiplier = { '12x12': 1, '24x24': 1.2, custom: 1.5 };
  total += area * (tileRates[specs.tileType] || 5) * (dimMultiplier[specs.tileDim] || 1);

  const sinkRates = { pedestal: 250, single: 600, double: 1200 };
  total += sinkRates[specs.sinkType] || 600;

  // Add fixture install allowance for placed floorplan units
  const fixtureRates = { toilet: 420, shower: 1850, vanity: 650 };
  items.forEach((it) => {
    total += fixtureRates[it.type] || 0;
  });

  return Math.round(total);
}

export default function BathroomTool({ project, onUpdateProject, theme }) {
  const [subView, setSubView] = useState('3d'); // '3d' | '2d'
  const [cutawayWalls, setCutawayWalls] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [ghost, setGhost] = useState(null);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [draggingItem, setDraggingItem] = useState(null);
  const svgRef = useRef(null);

  if (!project) {
    return (
      <div className="panel-card">
        <h3 className="panel-heading">&gt; NO_PROJECT_SELECTED</h3>
        <p style={{ margin: 0, fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
          Select or create a bathroom project in the left rail to launch the 3D estimator & floorplan.
        </p>
      </div>
    );
  }

  const updateSpec = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? checked : type === 'number' ? Number(value) : value;
    onUpdateProject({ ...project, specs: { ...project.specs, [name]: val } });
  };

  const getSvgCoords = (e) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const rect = svgRef.current.getBoundingClientRect();
    const baseW = project.specs.length * 10;
    const baseH = project.specs.width * 10;
    const vbW = baseW / zoom;
    const vbH = baseH / zoom;
    const vbX = (baseW - vbW) / 2;
    const vbY = (baseH - vbH) / 2;
    return {
      x: (e.clientX - rect.left) * (vbW / rect.width) + vbX,
      y: (e.clientY - rect.top) * (vbH / rect.height) + vbY,
    };
  };

  const handleDragStartTool = (e, type) => {
    e.dataTransfer.setData('toolType', type);
  };

  const handleDragOverSvg = (e) => {
    e.preventDefault();
    const c = getSvgCoords(e);
    setGhost({
      x: Math.round((c.x - 10) / 5) * 5,
      y: Math.round((c.y - 10) / 5) * 5,
      w: 20,
      h: 20,
    });
  };

  const handleDropSvg = (e) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('toolType');
    if (type && ghost) {
      const isShower = type === 'shower';
      const isVanity = type === 'vanity';
      const newItem = {
        id: `ITM-${Date.now()}`,
        type,
        x: ghost.x,
        y: ghost.y,
        w: isShower ? 35 : isVanity ? 30 : 18,
        h: isShower ? 35 : isVanity ? 20 : 24,
        r: 0,
      };
      onUpdateProject({ ...project, items: [...(project.items || []), newItem] });
      setSelectedItemId(newItem.id);
    }
    setGhost(null);
  };

  const addQuickFixture = (type) => {
    const isShower = type === 'shower';
    const isVanity = type === 'vanity';
    const newItem = {
      id: `ITM-${Date.now()}`,
      type,
      x: 10,
      y: 10,
      w: isShower ? 35 : isVanity ? 30 : 18,
      h: isShower ? 35 : isVanity ? 20 : 24,
      r: 0,
    };
    onUpdateProject({ ...project, items: [...(project.items || []), newItem] });
    setSelectedItemId(newItem.id);
  };

  const updateItem = (id, patch) => {
    onUpdateProject({
      ...project,
      items: (project.items || []).map((i) => (i.id === id ? { ...i, ...patch } : i)),
    });
  };

  const terminateItem = (id) => {
    onUpdateProject({
      ...project,
      items: (project.items || []).filter((i) => i.id !== id),
    });
    setSelectedItemId(null);
  };

  const handleItemMouseDown = (e, item) => {
    e.stopPropagation();
    setSelectedItemId(item.id);
    const start = getSvgCoords(e);
    setDraggingItem({ id: item.id, startX: start.x, startY: start.y, initX: item.x, initY: item.y });
  };

  const handleMouseMove = (e) => {
    if (!draggingItem) return;
    const c = getSvgCoords(e);
    updateItem(draggingItem.id, {
      x: Math.round((draggingItem.initX + (c.x - draggingItem.startX)) / 5) * 5,
      y: Math.round((draggingItem.initY + (c.y - draggingItem.startY)) / 5) * 5,
    });
  };

  const selectedItem = (project.items || []).find((i) => i.id === selectedItemId);
  const totalCost = calculateBathroomTotal(project);
  const areaSqft = (Number(project.specs.length) || 0) * (Number(project.specs.width) || 0);

  const baseW = project.specs.length * 10;
  const baseH = project.specs.width * 10;
  const vbW = baseW / zoom;
  const vbH = baseH / zoom;
  const vbX = (baseW - vbW) / 2;
  const vbY = (baseH - vbH) / 2;

  return (
    <div onMouseMove={handleMouseMove} onMouseUp={() => setDraggingItem(null)}>
      <div className="workspace-topbar" style={{ marginBottom: 20 }}>
        <div className="topbar-title-group">
          <h2>01 // {project.name}</h2>
          <p>
            LOC: {project.address || 'MONTREAL'} // TYPE: {project.propertyType?.toUpperCase()} //{' '}
            {(project.items || []).length} FIXTURES PLACED
          </p>
        </div>

        <div className="seg-group" style={{ minWidth: 230 }}>
          <button type="button" className={subView === '3d' ? 'active' : ''} onClick={() => setSubView('3d')}>
            3D ROOM VIEW
          </button>
          <button type="button" className={subView === '2d' ? 'active' : ''} onClick={() => setSubView('2d')}>
            2D FLOORPLAN
          </button>
        </div>
      </div>

      <div className="tool-workbench-grid">
        {/* LEFT SPEC & DEMO PANEL */}
        <div className="panel-card">
          <h3 className="panel-heading">&gt; ROOM_SPECS & MATERIALS</h3>

          <div className="control-row-2">
            <div className="control-group">
              <label>Length (ft)</label>
              <input type="number" name="length" min="4" max="30" className="mt-input" value={project.specs.length} onChange={updateSpec} />
            </div>
            <div className="control-group">
              <label>Width (ft)</label>
              <input type="number" name="width" min="4" max="30" className="mt-input" value={project.specs.width} onChange={updateSpec} />
            </div>
          </div>

          <div className="control-group">
            <label>Tile Class</label>
            <select name="tileType" className="mt-select" value={project.specs.tileType} onChange={updateSpec}>
              <option value="ceramic">CERAMIC (TIER 1)</option>
              <option value="porcelain">PORCELAIN (TIER 2)</option>
              <option value="marble">MARBLE (TIER 3)</option>
            </select>
          </div>

          <div className="control-group">
            <label>Tile Dimension</label>
            <select name="tileDim" className="mt-select" value={project.specs.tileDim} onChange={updateSpec}>
              <option value="12x12">12×12 STANDARD</option>
              <option value="24x24">24×24 LARGE FORMAT</option>
              <option value="custom">CUSTOM MOSAIC</option>
            </select>
          </div>

          <div className="control-group">
            <label>Vanity System</label>
            <select name="sinkType" className="mt-select" value={project.specs.sinkType} onChange={updateSpec}>
              <option value="pedestal">PEDESTAL SINK</option>
              <option value="single">SINGLE VANITY</option>
              <option value="double">DOUBLE VANITY</option>
            </select>
          </div>

          <h3 className="panel-heading" style={{ marginTop: 6 }}>&gt; DEMO_&_ROUGH_IN</h3>
          <label className={`checkbox-tile ${project.specs.demoTile ? 'checked' : ''}`}>
            <input type="checkbox" name="demoTile" checked={project.specs.demoTile} onChange={updateSpec} />
            TILE_REMOVAL (+$500)
          </label>
          <label className={`checkbox-tile ${project.specs.demoFloor ? 'checked' : ''}`}>
            <input type="checkbox" name="demoFloor" checked={project.specs.demoFloor} onChange={updateSpec} />
            SUBFLOOR_EXTRACT ($4/sqft)
          </label>
          <label className={`checkbox-tile ${project.specs.demoPlumbing ? 'checked' : ''}`}>
            <input type="checkbox" name="demoPlumbing" checked={project.specs.demoPlumbing} onChange={updateSpec} />
            PLUMBING_DEMO (+$300)
          </label>
          <label className={`checkbox-tile ${project.specs.replacePlumbing ? 'checked' : ''}`}>
            <input type="checkbox" name="replacePlumbing" checked={project.specs.replacePlumbing} onChange={updateSpec} />
            NEW_ROUGH_IN (+$1,200)
          </label>
        </div>

        {/* RIGHT OUTPUT: KPI + 3D ROOM OR 2D EDITOR */}
        <div className="output-stack">
          <div className="kpi-grid">
            <div className="kpi-box highlight">
              <span className="kpi-label">Estimated Base Cost</span>
              <span className="kpi-value">${totalCost.toLocaleString()} CAD</span>
            </div>
            <div className="kpi-box">
              <span className="kpi-label">Floor Area</span>
              <span className="kpi-value">{areaSqft} sqft</span>
            </div>
            <div className="kpi-box">
              <span className="kpi-label">3D Fixtures</span>
              <span className="kpi-value">{(project.items || []).length} units</span>
            </div>
          </div>

          {subView === '3d' ? (
            <ThreeViewport
              title="BATHROOM_3D_ASSEMBLY"
              theme={theme}
              buildModel={(palette) => buildBathroom3D(project, { cutawayWalls }, palette)}
              deps={[project, cutawayWalls]}
              extraControls={
                <>
                  <button type="button" className="hud-btn" onClick={() => addQuickFixture('toilet')}>
                    + TOILET
                  </button>
                  <button type="button" className="hud-btn" onClick={() => addQuickFixture('shower')}>
                    + SHOWER
                  </button>
                  <button type="button" className="hud-btn" onClick={() => addQuickFixture('vanity')}>
                    + VANITY
                  </button>
                  <button
                    type="button"
                    className={`hud-btn ${cutawayWalls ? 'active' : ''}`}
                    onClick={() => setCutawayWalls((v) => !v)}
                  >
                    CUTAWAY
                  </button>
                </>
              }
            />
          ) : (
            <div className="panel-card">
              <div className="floorplan-toolbar">
                <span className="rail-section-label" style={{ margin: 0 }}>DRAG OR CLICK:</span>
                <div className="draggable-tool" draggable onDragStart={(e) => handleDragStartTool(e, 'toilet')} onClick={() => addQuickFixture('toilet')}>
                  [ + TOILET ]
                </div>
                <div className="draggable-tool" draggable onDragStart={(e) => handleDragStartTool(e, 'shower')} onClick={() => addQuickFixture('shower')}>
                  [ + SHOWER ]
                </div>
                <div className="draggable-tool" draggable onDragStart={(e) => handleDragStartTool(e, 'vanity')} onClick={() => addQuickFixture('vanity')}>
                  [ + VANITY ]
                </div>
                <div style={{ flex: 1 }} />
                <button type="button" className="hud-btn" onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))}>-</button>
                <button type="button" className="hud-btn" onClick={() => setZoom(1)}>{Math.round(zoom * 100)}%</button>
                <button type="button" className="hud-btn" onClick={() => setZoom((z) => Math.min(2.6, z + 0.2))}>+</button>
                <button type="button" className="btn-danger" onClick={() => onUpdateProject({ ...project, items: [] })}>
                  WIPE
                </button>
              </div>

              <div className="svg-floorplan-wrap">
                <svg
                  ref={svgRef}
                  className="floorplan-svg"
                  viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
                  onDragOver={handleDragOverSvg}
                  onDrop={handleDropSvg}
                  onMouseLeave={() => setGhost(null)}
                  onClick={() => setSelectedItemId(null)}
                >
                  <defs>
                    <pattern id="fp-grid" width="5" height="5" patternUnits="userSpaceOnUse">
                      <path d="M 5 0 L 0 0 0 5" fill="none" stroke="var(--grid-line)" strokeWidth="0.35" />
                    </pattern>
                  </defs>
                  <rect x="0" y="0" width={baseW} height={baseH} fill="url(#fp-grid)" />
                  <rect x="0" y="0" width={baseW} height={baseH} fill="none" stroke="var(--accent-primary)" strokeWidth="1.2" />

                  {ghost && (
                    <rect
                      x={ghost.x}
                      y={ghost.y}
                      width={ghost.w}
                      height={ghost.h}
                      fill="var(--accent-primary)"
                      opacity="0.3"
                      stroke="var(--accent-primary)"
                      strokeWidth="0.8"
                    />
                  )}

                  {(project.items || []).map((item) => (
                    <g
                      key={item.id}
                      transform={`translate(${item.x}, ${item.y}) rotate(${item.r} ${item.w / 2} ${item.h / 2})`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedItemId(item.id);
                      }}
                      onMouseDown={(e) => handleItemMouseDown(e, item)}
                      style={{ cursor: 'move' }}
                    >
                      <rect
                        width={item.w}
                        height={item.h}
                        fill="var(--surface-input)"
                        stroke={selectedItemId === item.id ? 'var(--accent-primary)' : 'var(--border-hard)'}
                        strokeWidth={selectedItemId === item.id ? '1.2' : '0.6'}
                      />
                      <text
                        x={item.w / 2}
                        y={item.h / 2 + 1.8}
                        textAnchor="middle"
                        fill="var(--text-primary)"
                        fontSize="4.2"
                        fontFamily="var(--font-mono)"
                        fontWeight="800"
                      >
                        {item.type.toUpperCase()}
                      </text>
                    </g>
                  ))}
                </svg>

                {selectedItem && (
                  <div className="fixture-inspector">
                    <h4>[ EDIT: {selectedItem.type.toUpperCase()} ]</h4>
                    <div className="inspector-row">
                      <span>W:</span>
                      <input type="number" value={selectedItem.w} onChange={(e) => updateItem(selectedItem.id, { w: Number(e.target.value) })} />
                      <span>H:</span>
                      <input type="number" value={selectedItem.h} onChange={(e) => updateItem(selectedItem.id, { h: Number(e.target.value) })} />
                    </div>
                    <div className="inspector-row">
                      <span>ROT:</span>
                      <input type="number" step="90" value={selectedItem.r} onChange={(e) => updateItem(selectedItem.id, { r: Number(e.target.value) })} />
                    </div>
                    <button type="button" className="btn-danger" onClick={() => terminateItem(selectedItem.id)}>
                      REMOVE FIXTURE
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
