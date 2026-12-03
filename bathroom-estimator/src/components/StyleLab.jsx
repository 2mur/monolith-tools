import React, { useState } from 'react';

const GROUPS = {
  themes: {
    core: [
      { id: 'y3k', label: 'Y3K CHROME' },
      { id: 'mri', label: 'MRI CORE' },
      { id: 'uv', label: 'UV BLACK' },
      { id: 'dark-brutal', label: 'DARK BRUTAL' },
      { id: 'cyber', label: 'CYBER CORE' },
    ],
    urban: [
      { id: 'street-asphalt', label: 'ASPHALT' },
      { id: 'rust-foundry', label: 'FOUNDRY' },
    ],
    family: [
      { id: 'timber-hearth', label: 'HEARTH' },
      { id: 'montreal-stone', label: 'LIMESTONE' },
    ],
    studio: [
      { id: 'studio-swiss', label: 'SWISS WHITE' },
      { id: 'studio-monograph', label: 'MONOGRAPH' },
      { id: 'studio-sky', label: 'SKY CONCRETE' },
    ],
  },
  bgs: {
    core: [
      { id: 'formwork', label: '01 FORMWORK' },
      { id: 'dither-concrete', label: '02 DITHER' },
      { id: 'terrazzo', label: '03 AGGREGATE' },
      { id: 'fluted', label: '04 FLUTED' },
      { id: 'cinder', label: '05 CMU BLOCK' },
    ],
    urban: [
      { id: 'diamond-plate', label: '06 TREAD' },
      { id: 'street-curb', label: '07 CURB' },
    ],
    family: [
      { id: 'lime-plaster', label: '08 PLASTER' },
      { id: 'cedar-slat', label: '09 CEDAR' },
    ],
    studio: [
      { id: 'studio-columns', label: '10 V-COLS' },
      { id: 'studio-ivory', label: '11 IVORY' },
      { id: 'studio-facets', label: '12 SKY FACET' },
    ],
  },
  fonts: {
    core: [
      { id: 'grotesk', label: '01 GROTESK' },
      { id: 'condensed', label: '02 CONDENS' },
      { id: 'syne', label: '03 SYNE' },
      { id: 'orbitron', label: '04 ORBITRON' },
      { id: 'mono', label: '05 MONO' },
    ],
    urban: [
      { id: 'street', label: '06 STREET' },
      { id: 'foundry', label: '07 FOUNDRY' },
    ],
    family: [
      { id: 'heritage', label: '08 HERITAGE' },
      { id: 'neighbor', label: '09 FAMILY' },
    ],
    studio: [
      { id: 'swiss-sans', label: '10 SWISS' },
      { id: 'editorial-clean', label: '11 STUDIO' },
      { id: 'airy-modern', label: '12 AIRY' },
    ],
  },
  boxes: {
    core: [
      { id: 'slab', label: '01 SLAB 2PX' },
      { id: 'hairline', label: '02 GLASS' },
      { id: 'heavy', label: '03 HEAVY 4PX' },
      { id: 'bracket', label: '04 HUD' },
      { id: 'chamfer', label: '05 CHAMFER' },
    ],
    urban: [
      { id: 'street-tag', label: '06 TAG BAR' },
      { id: 'steel-plate', label: '07 BOLTED' },
    ],
    family: [
      { id: 'cozy-card', label: '08 COZY' },
      { id: 'timber-frame', label: '09 MATTE' },
    ],
    studio: [
      { id: 'studio-rule', label: '10 1PX RULE' },
      { id: 'studio-gallery', label: '11 GALLERY' },
      { id: 'studio-cloud', label: '12 CLOUD' },
    ],
  },
};

function LabRow({ label, group, current, onChange }) {
  return (
    <div className="lab-matrix-row" role="group" aria-label={label}>
      <div className="lab-row-label">{label}</div>
      <div className="lab-col-cell col-core">
        {group.core.map((item) => (
          <button key={item.id} type="button" className={current === item.id ? 'active' : ''} onClick={() => onChange(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <div className="lab-col-cell col-urban">
        {group.urban.map((item) => (
          <button key={item.id} type="button" className={current === item.id ? 'active' : ''} onClick={() => onChange(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <div className="lab-col-cell col-family">
        {group.family.map((item) => (
          <button key={item.id} type="button" className={current === item.id ? 'active' : ''} onClick={() => onChange(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <div className="lab-col-cell col-studio">
        {group.studio.map((item) => (
          <button key={item.id} type="button" className={current === item.id ? 'active' : ''} onClick={() => onChange(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const LOGOS = [
  { id: 'ribbon-m', label: '01 RIBBON' },
  { id: 'neg-slab', label: '02 CUTOUT' },
  { id: 'slash-m', label: '03 KINETIC' },
  { id: 'arch-m', label: '04 ARCH' },
  { id: 'wire-m', label: '05 WIRE' },
  { id: 'chevron-m', label: '06 CROWN' },
  { id: 'stencil-m', label: '07 STENCIL' },
  { id: 'beam-m', label: '08 I-BEAM' },
  { id: 'chrome-m', label: '09 CHROME' },
  { id: 'echo-m', label: '10 ECHO' },
];

export default function StyleLab({
  theme,
  bg,
  font,
  box,
  logo,
  onChangeTheme,
  onChangeBg,
  onChangeFont,
  onChangeBox,
  onChangeLogo,
  onApplyPreset,
}) {
  const [open, setOpen] = useState(true);

  const applyRef = (num) => {
    if (!onApplyPreset) return;
    if (num === 1) {
      onApplyPreset({ theme: 'studio-swiss', bg: 'studio-columns', font: 'swiss-sans', box: 'studio-rule' });
    } else if (num === 2) {
      onApplyPreset({ theme: 'studio-monograph', bg: 'studio-ivory', font: 'editorial-clean', box: 'studio-gallery' });
    } else {
      onApplyPreset({ theme: 'studio-sky', bg: 'studio-facets', font: 'airy-modern', box: 'studio-cloud' });
    }
  };

  return (
    <aside className={`lab-dock ${open ? '' : 'collapsed'}`} aria-label="Design Lab">
      <button
        type="button"
        className="lab-collapse-btn"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? '×' : 'LAB'}
      </button>
      {open && (
        <div className="lab-matrix">
          <div className="lab-matrix-header">
            <div className="lab-row-label">AXIS</div>
            <div className="lab-col-head col-core">X-CORE // BRUTALIST</div>
            <div className="lab-col-head col-urban">URBAN // STREET</div>
            <div className="lab-col-head col-family">HOMEY // FAMILY</div>
            <div className="lab-col-head col-studio">
              <span>ARCH // REFS:</span>
              <button type="button" className="ref-preset-btn" onClick={() => applyRef(1)}>REF 1</button>
              <button type="button" className="ref-preset-btn" onClick={() => applyRef(2)}>REF 2</button>
              <button type="button" className="ref-preset-btn" onClick={() => applyRef(3)}>REF 3</button>
            </div>
          </div>

          <LabRow label="STYLE" group={GROUPS.themes} current={theme} onChange={onChangeTheme} />
          <LabRow label="BG FX" group={GROUPS.bgs} current={bg} onChange={onChangeBg} />
          <LabRow label="FONTS" group={GROUPS.fonts} current={font} onChange={onChangeFont} />
          <LabRow label="BOXES" group={GROUPS.boxes} current={box} onChange={onChangeBox} />

          <div className="lab-logo-section">
            <div className="lab-map-row" role="group" aria-label="Logo variants">
              <div className="lab-row-label">LOGO</div>
              <div className="lab-map-buttons">
                {LOGOS.map((lg) => (
                  <button
                    key={lg.id}
                    type="button"
                    className={logo === lg.id ? 'active' : ''}
                    onClick={() => onChangeLogo(lg.id)}
                  >
                    {lg.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
