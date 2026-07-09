import { useState, useCallback, useEffect } from 'react';
import { Play, RotateCcw, Info } from 'lucide-react';
import {
  runFullSimulation,
  calculateDischarge,
  calculateAverageTotalHead,
  PORT_LABELS,
  TANK_AREA,
} from '../physics/bernoulli';
import { PRESET_300MM, PRESET_350MM, DEFAULT_CUSTOM } from '../data/presets';
import VenturiSVG from './VenturiSVG';
import ResultsTable from './ResultsTable';
import TotalHeadChart from './TotalHeadChart';
import InfoTooltip from './InfoTooltip';

const PRESETS = {
  '300mm': PRESET_300MM,
  '350mm': PRESET_350MM,
  custom: DEFAULT_CUSTOM,
};

function StatCard({ label, value, unit, tip }) {
  return (
    <div className="stat-card">
      <div className="stat-card-label">
        {tip ? <InfoTooltip tip={tip}>{label}</InfoTooltip> : label}
      </div>
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-unit">{unit}</div>
    </div>
  );
}

export default function SimulationPage() {
  const [preset, setPreset] = useState('300mm');
  const [deliveryHead, setDeliveryHead] = useState(PRESET_300MM.deliveryHead_mm);
  const [timeForRise, setTimeForRise] = useState(PRESET_300MM.time_s);
  const [portReadings, setPortReadings] = useState([...PRESET_300MM.pressureReadings_mm]);
  const [results, setResults] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [showHint, setShowHint] = useState(true);

  // Load a preset
  const applyPreset = useCallback((key) => {
    const p = PRESETS[key];
    setDeliveryHead(p.deliveryHead_mm);
    setTimeForRise(p.time_s);
    setPortReadings([...p.pressureReadings_mm]);
  }, []);

  // Auto-run 300mm preset on mount and run calibration validation in console
  useEffect(() => {
    const res = runFullSimulation(
      PRESET_300MM.deliveryHead_mm,
      PRESET_300MM.pressureReadings_mm,
      PRESET_300MM.time_s,
      PRESET_300MM.riseHeight_m,
      PRESET_300MM.Q_m3s,        // use canonical Q
    );
    setResults(res);
    setIsRunning(true);
    const t = setTimeout(() => setShowHint(false), 6000);
    return () => clearTimeout(t);
  }, []);

  const handlePresetChange = (e) => {
    const key = e.target.value;
    setPreset(key);
    applyPreset(key);
    setResults(null);
    setIsRunning(false);
  };

  const handleRun = () => {
    // For named presets, use the canonical Q directly (Q_m3s).
    // For custom mode, Q is derived from the measured fill time.
    const activePreset = preset !== 'custom' ? PRESETS[preset] : null;
    const Q_override = activePreset?.Q_m3s ?? null;
    const res = runFullSimulation(deliveryHead, portReadings, timeForRise, 0.10, Q_override);
    setResults(res);
    setIsRunning(true);
  };

  const handleReset = () => {
    applyPreset(preset);
    setResults(null);
    setIsRunning(false);
  };

  const updatePortReading = (i, val) => {
    const updated = [...portReadings];
    updated[i] = parseFloat(val) || 0;
    setPortReadings(updated);
  };

  const Q = results ? results[0].discharge : calculateDischarge(TANK_AREA, 0.10, timeForRise);
  const avgHead = results ? calculateAverageTotalHead(results) : null;
  const maxVPort = results ? results.reduce((a, b) => a.velocity > b.velocity ? a : b) : null;

  return (
    <div className="page">
      <div className="page-inner">
        {/* ── Header ── */}
        <div className="page-header">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h1>Venturimeter Simulation</h1>
              <p>Experiment 8 — Verification of Bernoulli's Theorem using a Venturimeter</p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <span className={`badge ${isRunning ? 'badge-teal' : 'badge-navy'}`}>
                {isRunning ? '● Live' : '○ Idle'}
              </span>
              <span className="badge badge-navy">Fluid Mechanics Lab</span>
            </div>
          </div>
        </div>

        {/* ── First-load hint ── */}
        {showHint && (
          <div className="callout" style={{ marginBottom: 24, display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <Info size={15} style={{ color: '#0D9488', flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>How to read this simulation:</strong> The animated venturi pipe below shows
              fluid flowing left → right. Teal circles (particles) speed up at the throat — the
              narrowest point. The vertical tubes above are piezometers; their water level shows
              total head at each port. Select a preset or enter custom values, then press{' '}
              <strong>Run Simulation</strong> to compute and update everything.
            </div>
          </div>
        )}

        {/* ── Main dashboard grid ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>

          {/* LEFT COLUMN: Venturi + Graph + Table */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Venturi visualization panel */}
            <div className="card" style={{ padding: '20px 16px 16px' }}>
              <div className="panel-label">Venturimeter Cross-Section</div>
              <VenturiSVG results={results} isRunning={isRunning} />
            </div>

            {/* Summary stats row */}
            {results && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                <StatCard
                  label="Discharge Q"
                  value={Q.toExponential(3)}
                  unit="m³/s"
                  tip="Volumetric flow rate Q = A·H/t, measured by timing 10cm water rise in the collecting tank."
                />
                <StatCard
                  label="Avg Total Head"
                  value={avgHead ? avgHead.toFixed(4) : '—'}
                  unit="m water"
                  tip="Mean of total heads across all 10 ports. In ideal flow (no losses), all ports would give identical total head — this is Bernoulli's theorem."
                />
                <StatCard
                  label="Max Velocity"
                  value={maxVPort ? maxVPort.velocity.toFixed(3) : '—'}
                  unit="m/s"
                  tip={`Peak velocity occurs at the throat (smallest cross-section). Current maximum is at port ${maxVPort?.port} (area: ${maxVPort?.area} mm²).`}
                />
                <StatCard
                  label="Throat Port"
                  value={maxVPort?.port ?? '—'}
                  unit={`Area: ${maxVPort?.area ?? '—'} mm²`}
                  tip="The port with the smallest cross-sectional area, where velocity peaks and pressure reaches its minimum value."
                />
              </div>
            )}

            {/* Graph panel */}
            <div className="card" style={{ padding: '20px 16px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <div className="panel-label" style={{ marginBottom: 0 }}>Total Head Distribution</div>
                <span style={{ fontSize: 11, color: '#94A3B8', fontFamily: "'IBM Plex Mono'" }}>
                  <span style={{ color: '#0D9488' }}>——</span> Actual &nbsp;
                  <span style={{ color: '#94A3B8' }}>- -</span> Theoretical
                </span>
              </div>
              {results
                ? <TotalHeadChart results={results} />
                : <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', fontSize: 13 }}>
                    Run simulation to see total head distribution
                  </div>
              }
            </div>

            {/* Results table panel */}
            <div className="card" style={{ padding: '20px 16px 16px' }}>
              <div className="panel-label">Observation Table</div>
              {results
                ? <ResultsTable results={results} />
                : <div style={{ height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', fontSize: 13 }}>
                    Run simulation to populate data
                  </div>
              }
            </div>
          </div>

          {/* RIGHT COLUMN: Input controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, position: 'sticky', top: 76 }}>

            {/* Preset selector */}
            <div className="card" style={{ padding: 20 }}>
              <div className="panel-label">Experiment Preset</div>
              <div className="form-control">
                <label className="form-label" htmlFor="preset-select">Overflow Pipe Configuration</label>
                <select
                  id="preset-select"
                  className="form-select"
                  value={preset}
                  onChange={handlePresetChange}
                >
                  <option value="300mm">300 mm Overflow Pipe</option>
                  <option value="350mm">350 mm Overflow Pipe</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
            </div>

            {/* Parameters */}
            <div className="card" style={{ padding: 20 }}>
              <div className="panel-label">Parameters</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                {/* Delivery Head */}
                <div className="form-control">
                  <label className="form-label" htmlFor="delivery-head">
                    <InfoTooltip tip="The overflow pipe head (delivery/balancing head) sets the datum pressure reference. Measured in mm of water column above a reference datum.">
                      Delivery / Balancing Head (mm)
                    </InfoTooltip>
                  </label>
                  <input
                    id="delivery-head"
                    type="number"
                    className="form-input"
                    value={deliveryHead}
                    min={50}
                    max={600}
                    step={0.1}
                    onChange={e => { setDeliveryHead(parseFloat(e.target.value) || 0); if (preset !== 'custom') setPreset('custom'); }}
                  />
                  <input
                    type="range"
                    className="form-slider"
                    min={50}
                    max={600}
                    step={1}
                    value={deliveryHead}
                    onChange={e => { setDeliveryHead(parseFloat(e.target.value)); if (preset !== 'custom') setPreset('custom'); }}
                    style={{ marginTop: 6 }}
                  />
                </div>

                {/* Time for 10cm rise */}
                <div className="form-control">
                  <label className="form-label" htmlFor="time-rise">
                    <InfoTooltip tip="Time for 10 cm (0.10 m) water rise in the collecting tank. Used to compute Q = A·H/t where A = 0.0405 m².">
                      Time for 10 cm Rise (s)
                    </InfoTooltip>
                  </label>
                  <input
                    id="time-rise"
                    type="number"
                    className="form-input"
                    value={timeForRise}
                    min={5}
                    max={120}
                    step={0.1}
                    onChange={e => { setTimeForRise(parseFloat(e.target.value) || 1); if (preset !== 'custom') setPreset('custom'); }}
                  />
                  <input
                    type="range"
                    className="form-slider"
                    min={5}
                    max={120}
                    step={0.5}
                    value={timeForRise}
                    onChange={e => { setTimeForRise(parseFloat(e.target.value)); if (preset !== 'custom') setPreset('custom'); }}
                    style={{ marginTop: 6 }}
                  />
                </div>

                {/* Q preview */}
                {(() => {
                  const activePreset = preset !== 'custom' ? PRESETS[preset] : null;
                  const displayQ = activePreset?.Q_m3s ?? calculateDischarge(TANK_AREA, 0.10, timeForRise);
                  const isCanonical = !!activePreset?.Q_m3s;
                  return (
                    <div style={{
                      background: 'rgba(13,148,136,0.06)',
                      border: '1px solid rgba(13,148,136,0.20)',
                      borderRadius: 8,
                      padding: '10px 14px',
                    }}>
                      <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94A3B8', marginBottom: 4 }}>
                        {isCanonical ? 'Canonical Q (preset)' : 'Computed Q (from time)'}
                      </div>
                      <div style={{ fontFamily: "'IBM Plex Mono'", fontSize: 17, fontWeight: 600, color: '#0D9488' }}>
                        {displayQ.toExponential(4)}
                      </div>
                      <div style={{ fontFamily: "'IBM Plex Mono'", fontSize: 11, color: '#64748B' }}>
                        m³/s{isCanonical ? ' — manual-verified' : ''}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Port pressure readings */}
            {preset === 'custom' && (
              <div className="card" style={{ padding: 20 }}>
                <div className="panel-label">
                  <InfoTooltip tip="Piezometer manometer readings for each port (P1–P10) in mm of water column. These are the static pressure heads measured from the manometer tubes.">
                    Pressure Port Readings (mm)
                  </InfoTooltip>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {PORT_LABELS.map((label, i) => (
                    <div className="form-control" key={label}>
                      <label className="form-label" htmlFor={`port-${label}`}>{label}</label>
                      <input
                        id={`port-${label}`}
                        type="number"
                        className="form-input"
                        value={portReadings[i]}
                        min={0}
                        max={1000}
                        step={1}
                        onChange={e => updatePortReading(i, e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                id="btn-run-simulation"
                className="btn btn-primary"
                onClick={handleRun}
                style={{ flex: 1 }}
              >
                <Play size={14} />
                Run Simulation
              </button>
              <button
                id="btn-reset"
                className="btn btn-secondary"
                onClick={handleReset}
                title="Reset to preset defaults"
              >
                <RotateCcw size={14} />
              </button>
            </div>

            {/* Apparatus constants */}
            <div className="card" style={{ padding: 16 }}>
              <div className="panel-label">Apparatus Constants</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {[
                  ['Tank area (A_T)', '0.0405 m²'],
                  ['Rise height (H)', '0.10 m'],
                  ['g', '9.81 m/s²'],
                  ['Ports', 'P1–P10'],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span style={{ color: '#64748B' }}>{k}</span>
                    <span style={{ fontFamily: "'IBM Plex Mono'", fontWeight: 600, color: '#334155' }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
