import React, { useMemo, useState } from 'react';
import ThreeViewport from '../three/ThreeViewport';
import { buildStairs3D } from '../three/generators/stairsModel';

function toFraction(decimalInches) {
  if (Number.isNaN(decimalInches)) return '0"';
  const whole = Math.floor(decimalInches);
  const sixteenths = Math.round((decimalInches - whole) * 16);
  if (sixteenths === 0) return `${whole}"`;
  if (sixteenths === 16) return `${whole + 1}"`;
  let num = sixteenths;
  let den = 16;
  while (num % 2 === 0 && den % 2 === 0) {
    num /= 2;
    den /= 2;
  }
  return whole === 0 ? `${num}/${den}"` : `${whole} ${num}/${den}"`;
}

export default function StairsTool({ theme }) {
  const [mountType, setMountType] = useState('standard');
  const [heightWhole, setHeightWhole] = useState(108);
  const [heightSixteenth, setHeightSixteenth] = useState(0);
  const [stairWidthInches, setStairWidthInches] = useState(36);
  const [targetRiser, setTargetRiser] = useState(7.25);
  const [targetRun, setTargetRun] = useState(10.0);
  const [treadThickness, setTreadThickness] = useState(1.0);
  const [nosingProjection, setNosingProjection] = useState(1.0);
  const [maxRunRestriction, setMaxRunRestriction] = useState(160);
  const [showCutoutBoard, setShowCutoutBoard] = useState(false);

  const calc = useMemo(() => {
    const height = Number(heightWhole) + Number(heightSixteenth) / 16;
    if (height <= 0) return null;

    let risers = Math.max(1, Math.round(height / (Number(targetRiser) || 7.0)));
    let actualRise = height / risers;
    if (actualRise > 7.875) {
      risers = Math.ceil(height / 7.875);
      actualRise = height / risers;
    }

    const run = Number(targetRun) || 10;
    const treads = mountType === 'standard' ? Math.max(1, risers - 1) : risers;
    const totalRun = treads * run;
    const stringerLength = Math.sqrt(height * height + totalRun * totalRun);
    const angleDeg = Math.atan(actualRise / run) * (180 / Math.PI);
    const firstRise = actualRise - Number(treadThickness);
    const hyp = Math.sqrt(run * run + actualRise * actualRise);
    const throatDepth = 11.25 - (actualRise * run) / hyp;
    const stringerCount = stairWidthInches > 47 ? 4 : stairWidthInches > 35 ? 3 : 2;

    return {
      risers,
      actualRise,
      firstRise,
      treads,
      run,
      totalRun,
      stringerLength,
      height,
      angleDeg,
      throatDepth,
      stringerCount,
      widthValid: stairWidthInches >= 33.86,
      runValid: totalRun <= Number(maxRunRestriction),
      throatValid: throatDepth >= 3.5,
    };
  }, [
    heightWhole,
    heightSixteenth,
    targetRiser,
    targetRun,
    mountType,
    treadThickness,
    stairWidthInches,
    maxRunRestriction,
  ]);

  return (
    <>
      <div className="workspace-topbar">
        <div className="topbar-title-group">
          <h2>02 // Stairs Stringer 3D Generator</h2>
          <p>PROCEDURAL 2×12 NOTCHED STRINGERS, TREADS & RISERS // REF: NBC / RBQ SECTION 9.8</p>
        </div>
        <span className="topbar-badge">STRINGERS: {calc?.stringerCount || 3} × 2×12</span>
      </div>

      <div className="tool-workbench-grid">
        {/* CONTROLS */}
        <div className="panel-card">
          <h3 className="panel-heading">&gt; STAIR_PARAMETERS</h3>

          <div className="control-group">
            <label>Mounting Config</label>
            <div className="seg-group">
              <button
                type="button"
                className={mountType === 'standard' ? 'active' : ''}
                onClick={() => setMountType('standard')}
              >
                Standard
              </button>
              <button
                type="button"
                className={mountType === 'flush' ? 'active' : ''}
                onClick={() => setMountType('flush')}
              >
                Flush
              </button>
            </div>
          </div>

          <div className="control-row-2">
            <div className="control-group">
              <label>Total Rise (in)</label>
              <input
                type="number"
                className="mt-input"
                min="24"
                max="240"
                value={heightWhole}
                onChange={(e) => setHeightWhole(Number(e.target.value))}
              />
            </div>
            <div className="control-group">
              <label>Fraction (1/16")</label>
              <select
                className="mt-select"
                value={heightSixteenth}
                onChange={(e) => setHeightSixteenth(Number(e.target.value))}
              >
                {Array.from({ length: 16 }, (_, n) => (
                  <option key={n} value={n}>
                    {n}/16"
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="control-row-2">
            <div className="control-group">
              <label>Width (in)</label>
              <input
                type="number"
                className="mt-input"
                min="24"
                max="96"
                value={stairWidthInches}
                onChange={(e) => setStairWidthInches(Number(e.target.value))}
              />
            </div>
            <div className="control-group">
              <label>Target Riser (in)</label>
              <input
                type="number"
                className="mt-input"
                min="5"
                max="7.875"
                step="0.125"
                value={targetRiser}
                onChange={(e) => setTargetRiser(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="control-row-2">
            <div className="control-group">
              <label>Tread Run (in)</label>
              <input
                type="number"
                className="mt-input"
                min="8"
                max="14"
                step="0.5"
                value={targetRun}
                onChange={(e) => setTargetRun(Number(e.target.value))}
              />
            </div>
            <div className="control-group">
              <label>Tread Thick (in)</label>
              <input
                type="number"
                className="mt-input"
                min="0.5"
                max="3"
                step="0.25"
                value={treadThickness}
                onChange={(e) => setTreadThickness(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="control-row-2">
            <div className="control-group">
              <label>Nosing (in)</label>
              <input
                type="number"
                className="mt-input"
                min="0"
                max="2"
                step="0.25"
                value={nosingProjection}
                onChange={(e) => setNosingProjection(Number(e.target.value))}
              />
            </div>
            <div className="control-group">
              <label>Max Run Limit (in)</label>
              <input
                type="number"
                className="mt-input"
                min="50"
                max="300"
                step="5"
                value={maxRunRestriction}
                onChange={(e) => setMaxRunRestriction(Number(e.target.value))}
              />
            </div>
          </div>

          {calc && (
            <div className="alerts-stack">
              <div className={`alert-chip ${calc.widthValid ? 'ok' : 'err'}`}>
                WIDTH: {stairWidthInches}" ({calc.widthValid ? 'COMPLIANT >= 34"' : 'TOO NARROW'})
              </div>
              <div className={`alert-chip ${calc.runValid ? 'ok' : 'err'}`}>
                TOTAL RUN: {toFraction(calc.totalRun)} ({calc.runValid ? 'WITHIN LIMIT' : 'EXCEEDS MAX'})
              </div>
              <div className={`alert-chip ${calc.throatValid ? 'ok' : 'err'}`}>
                THROAT DEPTH: {calc.throatDepth.toFixed(2)}" ({calc.throatValid ? 'SAFE >= 3.5"' : 'TOO THIN'})
              </div>
            </div>
          )}
        </div>

        {/* 3D OUTPUT & SPECS */}
        <div className="output-stack">
          {calc && (
            <div className="kpi-grid">
              <div className="kpi-box highlight">
                <span className="kpi-label">Risers / Treads</span>
                <span className="kpi-value">
                  {calc.risers}R / {calc.treads}T
                </span>
              </div>
              <div className="kpi-box">
                <span className="kpi-label">Unit Rise / Run</span>
                <span className="kpi-value">
                  {toFraction(calc.actualRise)} / {toFraction(calc.run)}
                </span>
              </div>
              <div className="kpi-box">
                <span className="kpi-label">Stringer Length</span>
                <span className="kpi-value">{toFraction(calc.stringerLength)}</span>
              </div>
              <div className="kpi-box">
                <span className="kpi-label">Pitch Angle</span>
                <span className="kpi-value">{calc.angleDeg.toFixed(1)}°</span>
              </div>
            </div>
          )}

          <ThreeViewport
            title="STAIRS_STRINGER_ASSEMBLY"
            theme={theme}
            buildModel={(palette) =>
              buildStairs3D(
                calc,
                {
                  stairWidthInches,
                  treadThickness,
                  nosingProjection,
                  mountType,
                  showCutoutBoard,
                },
                palette
              )
            }
            deps={[calc, stairWidthInches, treadThickness, nosingProjection, mountType, showCutoutBoard]}
            extraControls={
              <button
                type="button"
                className={`hud-btn ${showCutoutBoard ? 'active' : ''}`}
                onClick={() => setShowCutoutBoard((v) => !v)}
              >
                2×12 STOCK
              </button>
            }
          />
        </div>
      </div>
    </>
  );
}
