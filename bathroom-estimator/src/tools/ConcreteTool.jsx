import React, { useMemo, useState } from 'react';
import ThreeViewport from '../three/ThreeViewport';
import { buildConcrete3D } from '../three/generators/concreteModel';

export default function ConcreteTool({ theme }) {
  const [length, setLength] = useState(20);
  const [width, setWidth] = useState(14);
  const [thicknessInches, setThicknessInches] = useState(6);
  const [wastePercent, setWastePercent] = useState(7);
  const [xrayRebar, setXrayRebar] = useState(true);

  const calc = useMemo(() => {
    const l = Math.max(1, Number(length) || 0);
    const w = Math.max(1, Number(width) || 0);
    const t = Math.max(1, Number(thicknessInches) || 0);
    const waste = Math.max(0, Number(wastePercent) || 0);

    const cubicFeet = l * w * (t / 12);
    const cubicFeetWithWaste = cubicFeet * (1 + waste / 100);
    const cubicYards = cubicFeetWithWaste / 27;
    const cubicMeters = cubicYards * 0.764555;
    const bags80lb = Math.ceil(cubicFeetWithWaste / 0.6);
    const bags60lb = Math.ceil(cubicFeetWithWaste / 0.45);

    return {
      area: l * w,
      cubicFeet: cubicFeetWithWaste,
      cubicYards,
      cubicMeters,
      bags80lb,
      bags60lb,
    };
  }, [length, width, thicknessInches, wastePercent]);

  return (
    <>
      <div className="workspace-topbar">
        <div className="topbar-title-group">
          <h2>03 // Concrete Slab & Pour 3D Estimator</h2>
          <p>READY-MIX VOLUME, FORMWORK & #4 REBAR CAGE VISUALIZER // METRIC + IMPERIAL</p>
        </div>
        <span className="topbar-badge">AREA: {calc.area.toLocaleString()} SQFT</span>
      </div>

      <div className="tool-workbench-grid">
        <div className="panel-card">
          <h3 className="panel-heading">&gt; POUR_DIMENSIONS</h3>

          <div className="control-group">
            <label>Slab Length (ft)</label>
            <input
              type="number"
              className="mt-input"
              min="2"
              max="200"
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label>Slab Width (ft)</label>
            <input
              type="number"
              className="mt-input"
              min="2"
              max="200"
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label>Slab Thickness (in)</label>
            <input
              type="number"
              className="mt-input"
              min="2"
              max="36"
              step="0.5"
              value={thicknessInches}
              onChange={(e) => setThicknessInches(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label>Waste / Over-Excavation Factor (%)</label>
            <input
              type="number"
              className="mt-input"
              min="0"
              max="25"
              value={wastePercent}
              onChange={(e) => setWastePercent(Number(e.target.value))}
            />
          </div>

          <div className="alerts-stack">
            <div className="alert-chip ok">
              READY-MIX TRUCK LOAD: {calc.cubicMeters.toFixed(2)} m³ ({calc.cubicYards.toFixed(2)} yd³)
            </div>
            <div className="alert-chip">
              PERIMETER FORMWORK: {((Number(length) + Number(width)) * 2).toFixed(0)} LIN. FT
            </div>
          </div>
        </div>

        <div className="output-stack">
          <div className="kpi-grid">
            <div className="kpi-box highlight">
              <span className="kpi-label">Ready-Mix (m³)</span>
              <span className="kpi-value">{calc.cubicMeters.toFixed(2)} m³</span>
            </div>
            <div className="kpi-box highlight">
              <span className="kpi-label">Cubic Yards</span>
              <span className="kpi-value">{calc.cubicYards.toFixed(2)} yd³</span>
            </div>
            <div className="kpi-box">
              <span className="kpi-label">80 lb Bags</span>
              <span className="kpi-value">{calc.bags80lb} bags</span>
            </div>
            <div className="kpi-box">
              <span className="kpi-label">60 lb Bags</span>
              <span className="kpi-value">{calc.bags60lb} bags</span>
            </div>
          </div>

          <ThreeViewport
            title="CONCRETE_SLAB_FORMWORK_3D"
            theme={theme}
            buildModel={(palette) =>
              buildConcrete3D({ length, width, thicknessInches, xrayRebar }, palette)
            }
            deps={[length, width, thicknessInches, xrayRebar]}
            extraControls={
              <button
                type="button"
                className={`hud-btn ${xrayRebar ? 'active' : ''}`}
                onClick={() => setXrayRebar((v) => !v)}
              >
                X-RAY REBAR
              </button>
            }
          />
        </div>
      </div>
    </>
  );
}
