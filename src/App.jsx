import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, ReferenceLine,
} from 'recharts';
import data from './data/results.json';

// ── Shared styles ─────────────────────────────────────────────────────────────
const s = {
  app: {
    fontFamily: "'Inter', 'Segoe UI', sans-serif",
    background: '#f5f7fa',
    minHeight: '100vh',
    padding: '32px 16px',
    color: '#1a1a2e',
  },
  container: { maxWidth: 960, margin: '0 auto' },
  header: { textAlign: 'center', marginBottom: 48 },
  h1: { fontSize: 28, fontWeight: 700, margin: 0, color: '#1a1a2e' },
  subtitle: { color: '#6b7280', marginTop: 8, fontSize: 15 },
  section: {
    background: '#ffffff',
    borderRadius: 12,
    padding: '28px 32px',
    marginBottom: 28,
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 700,
    marginBottom: 20,
    color: '#1a1a2e',
    borderBottom: '2px solid #e5e7eb',
    paddingBottom: 10,
  },
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: 16,
  },
  statCard: {
    background: '#f0f4ff',
    borderRadius: 10,
    padding: '16px 20px',
    textAlign: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  statValue: { fontSize: 22, fontWeight: 700, color: '#2563eb' },
  statSub: { fontSize: 12, color: '#9ca3af', marginTop: 4 },
};

// ── 1. Participants ───────────────────────────────────────────────────────────
function ParticipantsSection() {
  const { N, age, writing_skill, ai_use, hours_writing } = data.participants;
  const cards = [
    { label: 'Age', value: age.mean.toFixed(2), sub: `SD = ${age.sd.toFixed(2)}` },
    { label: 'Writing Skill', value: writing_skill.mean.toFixed(2), sub: `SD = ${writing_skill.sd.toFixed(2)}` },
    { label: 'AI Use', value: ai_use.mean.toFixed(2), sub: `SD = ${ai_use.sd.toFixed(2)}` },
    { label: 'Hours Writing', value: hours_writing.mean.toFixed(2), sub: `SD = ${hours_writing.sd.toFixed(2)}` },
  ];
  return (
    <div style={s.section}>
      <div style={s.sectionTitle}>
        Participants{' '}
        <span style={{ fontWeight: 400, color: '#6b7280', fontSize: 14 }}>(N = {N})</span>
      </div>
      <div style={s.cardGrid}>
        {cards.map(c => (
          <div key={c.label} style={s.statCard}>
            <div style={s.statLabel}>{c.label}</div>
            <div style={s.statValue}>{c.value}</div>
            <div style={s.statSub}>{c.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── 2. Reliability ────────────────────────────────────────────────────────────
function ReliabilityTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '10px 14px', fontSize: 13 }}>
      <div style={{ fontWeight: 600 }}>{d.label}</div>
      <div>Items: {d.items}</div>
      <div>α = {d.alpha.toFixed(2)}</div>
    </div>
  );
}

function ReliabilitySection() {
  return (
    <div style={s.section}>
      <div style={s.sectionTitle}>Scale Reliability (Cronbach's α)</div>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data.reliability} margin={{ top: 8, right: 40, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis domain={[0, 1]} tickFormatter={v => v.toFixed(1)} tick={{ fontSize: 12 }} />
          <Tooltip content={<ReliabilityTooltip />} />
          <ReferenceLine
            y={0.9}
            stroke="#f59e0b"
            strokeDasharray="4 4"
            label={{ value: 'α = .90', position: 'right', fontSize: 11, fill: '#f59e0b' }}
          />
          <Bar dataKey="alpha" radius={[4, 4, 0, 0]}>
            {data.reliability.map(entry => (
              <Cell key={entry.scale} fill={entry.alpha >= 0.9 ? '#2563eb' : '#94a3b8'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div style={{ fontSize: 12, color: '#6b7280', marginTop: 10, display: 'flex', gap: 16 }}>
        <span>
          <span style={{ display: 'inline-block', width: 12, height: 12, background: '#2563eb', borderRadius: 2, marginRight: 5, verticalAlign: 'middle' }} />
          α ≥ .90
        </span>
        <span>
          <span style={{ display: 'inline-block', width: 12, height: 12, background: '#94a3b8', borderRadius: 2, marginRight: 5, verticalAlign: 'middle' }} />
          α &lt; .90
        </span>
      </div>
    </div>
  );
}

// ── 3. Ranked Items ───────────────────────────────────────────────────────────
const SCALE_OPTIONS = ['Monitoring', 'Review', 'Extraneous', 'Germane', 'Effectiveness'];

function RankedItemsTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { item, mean, sd } = payload[0].payload;
  return (
    <div style={{
      background: '#fff',
      border: '1px solid #e5e7eb',
      borderRadius: 8,
      padding: '10px 14px',
      fontSize: 13,
      maxWidth: 260,
      boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
    }}>
      <div style={{ fontWeight: 700, marginBottom: 6, color: '#1a1a2e', lineHeight: 1.4 }}>{item}</div>
      <div style={{ color: '#4b5563' }}>M = <strong>{mean.toFixed(2)}</strong></div>
      <div style={{ color: '#4b5563' }}>SD = <strong>{sd.toFixed(2)}</strong></div>
    </div>
  );
}

function RankedItemsSection() {
  const [selected, setSelected] = useState('Germane');
  const items = [...data.ranked_items[selected]].reverse();

  return (
    <div style={s.section}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '2px solid #e5e7eb', paddingBottom: 10 }}>
        <span style={{ fontSize: 18, fontWeight: 700 }}>Ranked Scale Items</span>
        <select
          value={selected}
          onChange={e => setSelected(e.target.value)}
          style={{ border: '1px solid #d1d5db', borderRadius: 6, padding: '6px 12px', fontSize: 13, color: '#1a1a2e', background: '#fff', cursor: 'pointer' }}
        >
          {SCALE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      </div>
      <ResponsiveContainer width="100%" height={items.length * 44 + 40}>
        <BarChart data={items} layout="vertical" margin={{ top: 4, right: 48, left: 140, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
          <XAxis type="number" domain={[0, 7]} tick={{ fontSize: 12 }} />
          <YAxis type="category" dataKey="item" tick={{ fontSize: 12 }} width={130} />
          <Tooltip content={<RankedItemsTooltip />} />
          <Bar dataKey="mean" fill="#2563eb" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── 4. Correlations ───────────────────────────────────────────────────────────
function getCellStyle(val) {
  let bg;
  if (val === 1) bg = '#e0e7ff';
  else if (val > 0.7) bg = '#1d4ed8';
  else if (val > 0.4) bg = '#3b82f6';
  else if (val > 0.2) bg = '#93c5fd';
  else if (val > 0) bg = '#dbeafe';
  else if (val < -0.2) bg = '#fca5a5';
  else if (val < 0) bg = '#fee2e2';
  else bg = '#f9fafb';

  const color = Math.abs(val) > 0.4 && val !== 1 ? '#fff' : '#1a1a2e';
  return { background: bg, color };
}

function CorrelationSection() {
  const { variables, matrix } = data.correlations;
  const labels = variables.map(v => v.replace('_', ' '));

  return (
    <div style={s.section}>
      <div style={s.sectionTitle}>Correlation Matrix</div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ borderCollapse: 'separate', borderSpacing: 2, fontSize: 12 }}>
          <thead>
            <tr>
              <th style={{ padding: '6px 8px', textAlign: 'left' }} />
              {labels.map((v, i) => (
                <th key={i} style={{ padding: '4px 6px', textAlign: 'center', fontWeight: 600, color: '#374151', whiteSpace: 'nowrap', fontSize: 11 }}>
                  {i + 1}. {v}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, i) => (
              <tr key={i}>
                <td style={{ padding: '4px 10px 4px 0', fontWeight: 600, color: '#374151', whiteSpace: 'nowrap' }}>
                  {i + 1}. {labels[i]}
                </td>
                {row.map((val, j) => {
                  const cs = getCellStyle(val);
                  return (
                    <td
                      key={j}
                      style={{
                        padding: '7px 10px',
                        textAlign: 'center',
                        background: cs.background,
                        color: cs.color,
                        borderRadius: 4,
                        fontWeight: 500,
                        minWidth: 46,
                      }}
                    >
                      {val.toFixed(2)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ display: 'flex', gap: 12, marginTop: 14, flexWrap: 'wrap', fontSize: 11, color: '#6b7280' }}>
        {[
          { bg: '#1d4ed8', label: 'r > .70', color: '#fff' },
          { bg: '#3b82f6', label: '.40–.70', color: '#fff' },
          { bg: '#93c5fd', label: '.20–.40', color: '#1a1a2e' },
          { bg: '#dbeafe', label: '0–.20', color: '#1a1a2e' },
          { bg: '#fee2e2', label: 'Negative', color: '#1a1a2e' },
        ].map(({ bg, label, color }) => (
          <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 14, height: 14, background: bg, borderRadius: 3, display: 'inline-block' }} />
            <span style={{ color }}>{label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

// ── 5. Regression ─────────────────────────────────────────────────────────────
function RegressionTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '10px 14px', fontSize: 13 }}>
      <div style={{ fontWeight: 600, marginBottom: 6 }}>{d.label}</div>
      <div>B = {d.B.toFixed(2)}</div>
      <div>β = {d.beta.toFixed(2)}</div>
      <div>SE = {d.SE.toFixed(2)}</div>
      <div>t = {d.t.toFixed(2)}</div>
      <div>p = {d.p}</div>
    </div>
  );
}

function RegressionSection() {
  const { model, coefficients } = data.regression;
  const predictors = coefficients
    .filter(c => c.predictor !== 'Intercept')
    .sort((a, b) => Math.abs(b.beta) - Math.abs(a.beta));

  const modelStats = [
    { label: 'R²', value: model.R2.toFixed(2) },
    { label: 'Adj. R²', value: model.adj_R2.toFixed(2) },
    { label: 'F', value: model.F.toFixed(2) },
    { label: 'p', value: model.p },
  ];

  return (
    <div style={s.section}>
      <div style={s.sectionTitle}>Regression: Predictors of AI Effectiveness</div>
      <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        {modelStats.map(stat => (
          <div key={stat.label} style={{ background: '#f0f4ff', borderRadius: 8, padding: '10px 18px', textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5 }}>{stat.label}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#2563eb' }}>{stat.value}</div>
          </div>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={predictors} margin={{ top: 8, right: 24, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis tickFormatter={v => v.toFixed(2)} tick={{ fontSize: 12 }} />
          <Tooltip content={<RegressionTooltip />} />
          <ReferenceLine y={0} stroke="#374151" />
          <Bar dataKey="beta" radius={[4, 4, 0, 0]}>
            {predictors.map(entry => (
              <Cell key={entry.predictor} fill={entry.beta >= 0 ? '#2563eb' : '#ef4444'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── 6. Mediation ──────────────────────────────────────────────────────────────
function MediationCard({ predictor }) {
  const get = effect => data.mediation.find(d => d.predictor === predictor && d.effect === effect);
  const indirect = get('indirect');
  const direct = get('direct');
  const prop = get('prop');

  const isMostly = prop && prop.value >= 0.5;

  const rows = [
    { label: 'Indirect Effect', d: indirect },
    { label: 'Direct Effect', d: direct },
    { label: 'Proportion Mediated', d: prop, pct: true },
  ];

  return (
    <div style={{
      background: '#f8faff',
      border: `2px solid ${isMostly ? '#2563eb' : '#e5e7eb'}`,
      borderRadius: 10,
      padding: '20px 24px',
      flex: 1,
      minWidth: 260,
    }}>
      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>
        {predictor} Strategies
        <span style={{
          marginLeft: 8, fontSize: 11, fontWeight: 600,
          background: isMostly ? '#dbeafe' : '#fef3c7',
          color: isMostly ? '#1d4ed8' : '#92400e',
          padding: '2px 8px', borderRadius: 99,
        }}>
          {isMostly ? 'Mostly Mediated' : 'Partially Mediated'}
        </span>
      </div>

      {/* Text-based path diagram */}
      <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 16, lineHeight: 2, fontFamily: 'monospace', background: '#f1f5f9', borderRadius: 6, padding: '8px 12px' }}>
        <div>{predictor} →→ [Germane Load] →→ Effectiveness</div>
        <div style={{ color: '#2563eb', fontWeight: 700 }}>
          indirect = {indirect ? indirect.value.toFixed(2) : '—'}
        </div>
        <div>{predictor} ——————————→ Effectiveness</div>
        <div style={{ color: '#374151', fontWeight: 700 }}>
          direct = {direct ? direct.value.toFixed(2) : '—'}
        </div>
      </div>

      <table style={{ width: '100%', fontSize: 13, borderCollapse: 'collapse' }}>
        <tbody>
          {rows.map(row => (
            <tr key={row.label} style={{ borderBottom: '1px solid #e5e7eb' }}>
              <td style={{ padding: '8px 0', color: '#4b5563' }}>{row.label}</td>
              <td style={{ padding: '8px 0', textAlign: 'right', fontWeight: 600, color: '#1a1a2e' }}>
                {row.d ? (row.pct ? `${(row.d.value * 100).toFixed(0)}%` : row.d.value.toFixed(2)) : '—'}
              </td>
              <td style={{ padding: '8px 0 8px 10px', textAlign: 'right', color: '#9ca3af', fontSize: 11 }}>
                {row.d ? `[${row.d.ci[0].toFixed(2)}, ${row.d.ci[1].toFixed(2)}]` : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MediationSection() {
  return (
    <div style={s.section}>
      <div style={s.sectionTitle}>Mediation Analysis (via Germane Load)</div>
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        <MediationCard predictor="Monitoring" />
        <MediationCard predictor="Review" />
      </div>
    </div>
  );
}

// ── 7. Key Findings ───────────────────────────────────────────────────────────
const FINDINGS = [
  {
    title: 'Germane Load Is the Strongest Predictor',
    detail: 'Germane load (β = 0.55, p < .001) was the dominant predictor of perceived AI effectiveness, explaining more variance than any strategy or demographic variable.',
  },
  {
    title: 'Strategies Matter More Than AI Frequency',
    detail: 'Monitoring and Review strategies both predicted effectiveness (p < .05), while AI use frequency showed no significant effect (β = 0.01, p = .913).',
  },
  {
    title: 'Monitoring Mostly Mediated; Review Partially',
    detail: 'Germane load mediated 58% of the Monitoring → Effectiveness path (indirect = 0.31), but only 34% of the Review → Effectiveness path was mediated.',
  },
];

function KeyFindingsSection() {
  return (
    <div style={s.section}>
      <div style={s.sectionTitle}>Key Findings</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {FINDINGS.map((f, i) => (
          <div key={i} style={{
            display: 'flex',
            gap: 16,
            background: '#f8faff',
            borderLeft: '4px solid #2563eb',
            borderRadius: '0 8px 8px 0',
            padding: '14px 18px',
          }}>
            <span style={{
              background: '#dbeafe',
              color: '#1d4ed8',
              fontWeight: 700,
              fontSize: 13,
              borderRadius: 6,
              padding: '2px 10px',
              alignSelf: 'flex-start',
              flexShrink: 0,
            }}>
              {i + 1}
            </span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{f.title}</div>
              <div style={{ fontSize: 13, color: '#4b5563', lineHeight: 1.6 }}>{f.detail}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <div style={s.app}>
      <div style={s.container}>
        <div style={s.header}>
          <h1 style={s.h1}>AI-Supported Writing &amp; Cognitive Load</h1>
          <p style={s.subtitle}>Research Dashboard — {data.meta.study_focus}</p>
        </div>
        <ParticipantsSection />
        <ReliabilitySection />
        <RankedItemsSection />
        <CorrelationSection />
        <RegressionSection />
        <MediationSection />
        <KeyFindingsSection />
      </div>
    </div>
  );
}
