import React, { useMemo, useState } from 'react';
import ThreeViewport from '../three/ThreeViewport';
import { buildRoof3D } from '../three/generators/roofModel';

function formatInchesDetailed(totalInches) {
  if (Number.isNaN(totalInches) || totalInches <= 0) return '0"';
  const ft = Math.floor(totalInches / 12);
  const inches = Math.floor(totalInches % 12);
  const sixteenths = Math.round((totalInches - Math.floor(totalInches)) * 16);
  const frac = sixteenths > 0 && sixteenths < 16 ? ` ${sixteenths}/16` : '';
  return ft === 0 ? `${inches}${frac}"` : `${ft}' ${inches}${frac}"`;
}

export default function RoofTool({ theme }) {
  const [mode, setMode] = useState('rise'); // 'pitch' | 'rise' | 'run'
  const [inputRise, setInputRise] = useState(72);
  const [inputRun, setInputRun] = useState(12);
  const [inputPitch, setInputPitch] = useState(6);
  const [overhangInches, setOverhangInches] = useState(16);
  const [showDecking, setShowDecking] = useState(false);

  const calc = useMemo(() => {
    const riseIn = Number(inputRise) || 1;
    let runFt = Number(inputRun) || 12;
    const pitchX = Number(inputPitch) || 6;
    const overhang = Number(overhangInches) || 0;

    let pitchRatio = pitchX;
    let totalRiseInches = 0;
    let commonRafterInches = 0;
    let angleDeg = 0;
    let slopePercent = 0;

    if (mode === 'pitch') {
      const runIn = runFt * 12;
      pitchRatio = (riseIn / runIn) * 12;
      totalRiseInches = riseIn;
      commonRafterInches = Math.sqrt(runIn * runIn + riseIn * riseIn);
      angleDeg = Math.atan(riseIn / runIn) * (180 / Math.PI);
      slopePercent = (riseIn / runIn) * 100;
    } else if (mode === 'rise') {
      const runIn = runFt * 12;
      totalRiseInches = runIn * (pitchX / 12);
      pitchRatio = pitchX;
      commonRafterInches = Math.sqrt(runIn * runIn + totalRiseInches * totalRiseInches);
      angleDeg = Math.atan(pitchX / 12) * (180 / Math.PI);
      slopePercent = (pitchX / 12) * 100;
    } else {
      totalRiseInches = riseIn;
      pitchRatio = pitchX;
      const runIn = riseIn / (pitchX / 12);
      runFt = runIn / 12;
      commonRafterInches = Math.sqrt(runIn * runIn + riseIn * riseIn);
      angleDeg = Math.atan(pitchX / 12) * (180 / Math.PI);
      slopePercent = (pitchX / 12) * 100;
    }

    const slopeMultiplier = Math.sqrt(pitchRatio * pitchRatio + 144) / 12;
    const totalRafterLengthInches = commonRafterInches + overhang * slopeMultiplier;

    return {
      pitchDisplay: `${pitchRatio.toFixed(1)}:12`,
      totalRiseInches,
      totalRiseFt: totalRiseInches / 12,
      runFt,
      commonRafterInches,
      totalRafterLengthInches,
      angleDeg,
      slopePercent,
      plumbAngle: (90 - angleDeg).toFixed(1),
      seatAngle: angleDeg.toFixed(1),
    };
  }, [mode, inputRise, inputRun, inputPitch, overhangInches]);

  return (
    <>
      <div className="workspace-topbar">
        <div className="topbar-title-group">
          <h2>04 // Roof Pitch & Rafter 3D Framer</h2>
          <p>GABLE FRAMING GENERATOR: RIDGE, RAFTERS, PURLINS & OVERHANG // REF: NBC 9.4</p>
        </div>
        <span className="topbar-badge">PITCH: {calc.pitchDisplay}</span>
      </div>

      <div className="tool-workbench-grid">
        <div className="panel-card">
          <h3 className="panel-heading">&gt; ROOF_GEOMETRY</h3>

          <div className="control-group">
            <label>Solve Mode</label>
            <div className="seg-group">
              <button
                type="button"
                className={mode === 'pitch' ? 'active' : ''}
                onClick={() => setMode('pitch')}
              >
                Pitch
              </button>
              <button
                type="button"
                className={mode === 'rise' ? 'active' : ''}
                onClick={() => setMode('rise')}
              >
                Rise
              </button>
              <button
                type="button"
                className={mode === 'run' ? 'active' : ''}
                onClick={() => setMode('run')}
              >
                Run
              </button>
            </div>
          </div>

          {(mode === 'pitch' || mode === 'run') && (
            <div className="control-group">
              <label>Total Rise (in)</label>
              <input
                type="number"
                className="mt-input"
                min="12"
                max="300"
                value={inputRise}
                onChange={(e) => setInputRise(Number(e.target.value))}
              />
            </div>
          )}

          {(mode === 'pitch' || mode === 'rise') && (
            <div className="control-group">
              <label>Half Span / Run (ft)</label>
              <input
                type="number"
                className="mt-input"
                min="4"
                max="40"
                step="0.5"
                value={inputRun}
                onChange={(e) => setInputRun(Number(e.target.value))}
              />
            </div>
          )}

          {(mode === 'rise' || mode === 'run') && (
            <div className="control-group">
              <label>Pitch Ratio (X : 12)</label>
              <input
                type="number"
                className="mt-input"
                min="1"
                max="20"
                step="0.5"
                value={inputPitch}
                onChange={(e) => setInputPitch(Number(e.target.value))}
              />
            </div>
          )}

          <div className="control-group">
            <label>Eave Overhang (in)</label>
            <input
              type="number"
              className="mt-input"
              min="0"
              max="36"
              value={overhangInches}
              onChange={(e) => setOverhangInches(Number(e.target.value))}
            />
          </div>

          <div className="alerts-stack">
            <div className="alert-chip ok">
              PLUMB CUT: {calc.plumbAngle}° // SEAT CUT: {calc.seatAngle}°
            </div>
            <div className="alert-chip">
              TOTAL SPAN: {(calc.runFt * 2).toFixed(1)} FT // SLOPE: {calc.slopePercent.toFixed(1)}%
            </div>
          </div>
        </div>

        <div className="output-stack">
          <div className="kpi-grid">
            <div className="kpi-box highlight">
              <span className="kpi-label">Pitch / Angle</span>
              <span className="kpi-value">
                {calc.pitchDisplay} ({calc.angleDeg.toFixed(1)}°)
              </span>
            </div>
            <div className="kpi-box">
              <span className="kpi-label">Total Rise</span>
              <span className="kpi-value">{formatInchesDetailed(calc.totalRiseInches)}</span>
            </div>
            <div className="kpi-box">
              <span className="kpi-label">Common Rafter</span>
              <span className="kpi-value">{formatInchesDetailed(calc.commonRafterInches)}</span>
            </div>
            <div className="kpi-box highlight">
              <span className="kpi-label">W/ Overhang</span>
              <span className="kpi-value">{formatInchesDetailed(calc.totalRafterLengthInches)}</span>
            </div>
          </div>

          <ThreeViewport
            title="GABLE_ROOF_FRAMING_3D"
            theme={theme}
            buildModel={(palette) => buildRoof3D(calc, { overhangInches, showDecking }, palette)}
            deps={[calc, overhangInches, showDecking]}
            extraControls={
              <button
                type="button"
                className={`hud-btn ${showDecking ? 'active' : ''}`}
                onClick={() => setShowDecking((v) => !v)}
              >
                DECKING
              </button>
            }
          />
        </div>
      </div>
    </>
  );
}
