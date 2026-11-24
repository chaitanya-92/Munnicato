import React, { useMemo, useState } from 'react';
import { CheckCircle2, CircleDot, Mic2, Play, SlidersHorizontal, Target } from 'lucide-react';
import { AnimatedSegmentedControl } from '../motion/PremiumMotion.jsx';

// Original, light-weight equivalents of the Data & Media interactions.
// Preview values are illustrative — never presented as real user analytics.

const modes = [
  { label: 'Clarity', value: 82, note: 'Make each idea easy to follow', color: 'var(--muni-accent)' },
  { label: 'Pacing', value: 72, note: 'Give the listener room to think', color: 'var(--muni-chart-secondary)' },
  { label: 'Pauses', value: 67, note: 'Replace filler words with silence', color: 'var(--color-info)' },
];

export function InstrumentDial() {
  const [current, setCurrent] = useState(0);
  const skill = modes[current];
  const angle = -102 + (skill.value / 100) * 204;
  return (
    <div className="muni-media-panel muni-dial-panel">
      <div className="muni-panel-topline">
        <span>
          <SlidersHorizontal size={14} /> DELIVERY INSTRUMENT
        </span>
        <span className="muni-demo-label">DEMO</span>
      </div>
      <div className="muni-dial-canvas">
        <svg
          viewBox="0 0 330 226"
          className="muni-dial-svg"
          role="img"
          aria-label={skill.label + ' example indicator'}
        >
          <defs>
            <linearGradient id="muni-gauge-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--muni-chart-secondary)" />
              <stop offset="65%" stopColor="var(--muni-accent-muted)" />
              <stop offset="100%" stopColor="var(--muni-accent)" />
            </linearGradient>
          </defs>
          <path
            d="M 61 180 A 105 105 0 0 1 269 180"
            fill="none"
            stroke="var(--ml-line)"
            strokeWidth="17"
            strokeLinecap="round"
          />
          <path
            d="M 61 180 A 105 105 0 0 1 269 180"
            fill="none"
            stroke="url(#muni-gauge-grad)"
            strokeWidth="17"
            strokeLinecap="round"
            strokeDasharray={String(skill.value * 3.26) + ' 400'}
          />
          {Array.from({ length: 11 }, (_, i) => {
            const theta = ((-180 + i * 18) * Math.PI) / 180;
            const x1 = 165 + 120 * Math.cos(theta),
              y1 = 180 + 120 * Math.sin(theta);
            const x2 = 165 + 129 * Math.cos(theta),
              y2 = 180 + 129 * Math.sin(theta);
            return (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ml-muted)" strokeWidth="1.7" />
            );
          })}
          <g className="muni-dial-needle" style={{ transform: 'rotate(' + angle + 'deg)' }}>
            <path d="M 159 175 L 165 89 L 171 175 Z" fill="var(--ml-accent-ink)" />
          </g>
          <circle cx="165" cy="180" r="10" fill="var(--ml-accent-stroke)" stroke="var(--ml-panel)" strokeWidth="3" />
        </svg>
        <div className="muni-dial-reading" aria-live="polite">
          <strong>{skill.label}</strong>
          <span>{skill.note}</span>
        </div>
      </div>
      <AnimatedSegmentedControl
        ariaLabel="Preview communication indicators"
        className="muni-media-segments ml-media-motion-tabs"
        itemClassName="muni-media-choice"
        items={modes.map((mode, i) => ({ value: String(i), label: mode.label }))}
        value={String(current)}
        onChange={(next) => setCurrent(Number(next))}
        rounded={false}
      />
      <p className="muni-panel-footnote">Illustrative visual, not an assessed speaking score.</p>
    </div>
  );
}

export function Globe() {
  return (
    <div className="muni-media-panel muni-globe-panel">
      <div className="muni-panel-topline">
        <span>
          <CircleDot size={14} /> CONNECT THROUGH CONVERSATION
        </span>
        <span className="muni-demo-label">CONCEPT</span>
      </div>
      <div className="muni-globe-stage">
        <div className="muni-globe-aura" aria-hidden="true" />
        <svg
          viewBox="0 0 420 342"
          role="img"
          aria-label="Illustration of a rotating globe representing conversations across contexts"
        >
          <defs>
            <radialGradient id="muni-globe-fill" cx="33%" cy="33%">
              <stop offset="0" stopColor="var(--muni-surface-secondary)" />
              <stop offset=".72" stopColor="var(--muni-surface)" />
              <stop offset="1" stopColor="var(--muni-page)" />
            </radialGradient>
            <linearGradient id="muni-globe-stroke" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--muni-accent)" />
              <stop offset="100%" stopColor="var(--muni-chart-secondary)" />
            </linearGradient>
            <clipPath id="muni-globe-mask">
              <circle cx="210" cy="170" r="127" />
            </clipPath>
          </defs>
          <circle
            cx="210"
            cy="170"
            r="137"
            fill="none"
            stroke="var(--muni-control-border)"
            strokeOpacity=".25"
            strokeWidth="1"
          />
          <circle
            cx="210"
            cy="170"
            r="127"
            fill="url(#muni-globe-fill)"
            stroke="url(#muni-globe-stroke)"
            strokeOpacity=".8"
            strokeWidth="1.5"
          />
          <g clipPath="url(#muni-globe-mask)" className="muni-globe-meridians">
            {Array.from({ length: 7 }, (_, i) => (
              <ellipse
                key={'m' + i}
                cx="210"
                cy="170"
                rx={16 + i * 26}
                ry="127"
                fill="none"
                stroke="var(--muni-chart-secondary)"
                strokeOpacity={i === 3 ? 0.38 : 0.18}
                strokeWidth="1.2"
              />
            ))}
            {Array.from({ length: 7 }, (_, i) => (
              <ellipse
                key={'p' + i}
                cx="210"
                cy="170"
                rx="127"
                ry={10 + i * 20}
                fill="none"
                stroke="var(--muni-chart-secondary)"
                strokeOpacity=".2"
                strokeWidth="1"
              />
            ))}
            <path
              d="M 104 140 Q 142 104 174 124 T 222 145 T 271 118 M 127 213 Q 166 190 198 217 T 278 217"
              fill="none"
              stroke="var(--muni-accent)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="4 8"
              opacity=".7"
            />
          </g>
          {[
            [126, 121],
            [255, 145],
            [179, 204],
            [286, 220],
            [206, 112],
          ].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="8" fill="var(--muni-accent)" opacity=".13" />
              <circle cx={x} cy={y} r="3" fill="var(--muni-accent)" />
            </g>
          ))}
          <path
            d="M 69 270 C 162 325 278 320 350 270"
            stroke="var(--muni-chart-secondary)"
            strokeOpacity=".4"
            fill="none"
            strokeWidth="1"
            strokeDasharray="3 8"
          />
        </svg>
        <div className="muni-globe-floating-note">
          <Mic2 size={14} /> Your voice. Any room.
        </div>
      </div>
      <div className="muni-globe-tags">
        <span>Interviews</span>
        <span>Presentations</span>
        <span>Everyday talks</span>
      </div>
    </div>
  );
}

const particleSeeds = Array.from({ length: 58 }, (_, i) => ({
  x: 8 + ((i * 47 + Math.floor(i / 7) * 19) % 84),
  y: 10 + ((i * 29 + Math.floor(i / 5) * 13) % 80),
  size: 3 + ((i * 11) % 9),
  a: 0.28 + (i % 5) * 0.12,
}));
const particleModes = [
  { title: 'Voice', description: 'Articulation, vocal pacing and intentional pauses' },
  { title: 'Message', description: 'Structuring thoughts and telling clearer stories' },
  { title: 'Presence', description: 'Speaking with confidence and staying engaged' },
];

export function ParticleChart() {
  const [active, setActive] = useState(0);
  return (
    <div className="muni-media-panel muni-particles-panel">
      <div className="muni-panel-topline">
        <span>
          <Target size={14} /> PRACTICE DIMENSIONS
        </span>
        <span className="muni-demo-label">INTERACTIVE</span>
      </div>
      <div
        className="muni-particle-visual muni-dimensions-visual"
        role="group"
        aria-label="Illustrative speaking dimensions"
      >
        <div className="muni-dimension-list">
          {[
            { icon: Mic2, title: 'Voice', caption: 'Pacing and pauses' },
            { icon: SlidersHorizontal, title: 'Message', caption: 'Clarity and structure' },
            { icon: Target, title: 'Presence', caption: 'Connection and intent' },
          ].map(({ icon: Icon, title, caption }, i) => (
            <div className={'muni-dimension-row' + (active === i ? ' is-current' : '')} key={title}>
              <span className="muni-dimension-icon">
                <Icon size={15} aria-hidden="true" />
              </span>
              <span className="muni-dimension-copy">
                <strong>{title}</strong>
                <small>{caption}</small>
              </span>
              <span className="muni-dimension-marker" aria-hidden="true" />
            </div>
          ))}
        </div>
        <div className="muni-particle-description">
          <strong>{particleModes[active].title}</strong>
          <p>{particleModes[active].description}</p>
        </div>
      </div>
      <AnimatedSegmentedControl
        ariaLabel="Explore communication dimensions"
        className="muni-media-segments ml-media-motion-tabs"
        itemClassName="muni-media-choice"
        items={particleModes.map((mode, i) => ({ value: String(i), label: mode.title }))}
        value={String(active)}
        onChange={(next) => setActive(Number(next))}
        rounded={false}
      />
      <p className="muni-panel-footnote">
        Illustration of practice areas, not personal measurements.
      </p>
    </div>
  );
}

const weekData = [18, 27, 24, 48, 42, 68, 76];
const fortnightData = [9, 20, 15, 24, 17, 33, 29, 37, 39, 38, 54, 60, 67, 76];
export function SimpleGraph() {
  const [period, setPeriod] = useState('7');
  const [highlight, setHighlight] = useState(null);
  const data = period === '7' ? weekData : fortnightData;
  const points = useMemo(
    () =>
      data.map((value, i) => ({
        x: 18 + (i / (data.length - 1)) * 424,
        y: 167 - (value / 100) * 138,
        value,
        day: i + 1,
      })),
    [data],
  );
  const d = points
    .map((p, i) => (i === 0 ? 'M' : 'L') + ' ' + p.x.toFixed(1) + ' ' + p.y.toFixed(1))
    .join(' ');
  const focus = points[highlight ?? points.length - 1];
  return (
    <div className="muni-media-panel muni-graph-panel">
      <div className="muni-panel-topline">
        <span>
          <CheckCircle2 size={14} /> CONSISTENCY PREVIEW
        </span>
        <span className="muni-demo-label">EXAMPLE</span>
      </div>
      <div className="muni-graph-head">
        <div>
          <h3>Little improvements add up.</h3>
          <p>Make space for a small practice habit, then review what changes.</p>
        </div>
        <AnimatedSegmentedControl
          className="join ml-graph-timeframe"
          ariaLabel="Graph demonstration timeframe"
          itemClassName="btn btn-xs join-item"
          items={[
            { value: '7', label: '7 days' },
            { value: '14', label: '14 days' },
          ]}
          value={period}
          onChange={(next) => {
            setPeriod(next);
            setHighlight(null);
          }}
          rounded={false}
        />
      </div>
      <svg
        className="muni-graph-svg"
        viewBox="0 0 460 205"
        role="img"
        aria-label={'Illustrative rising practice trend over ' + period + ' days'}
      >
        <defs>
          <linearGradient id="muni-line-grad" x1="0" x2="1">
            <stop offset="0%" stopColor="var(--ml-purple-stroke)" />
            <stop offset="100%" stopColor="var(--ml-accent-stroke)" />
          </linearGradient>
          <linearGradient id="muni-line-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--muni-accent)" stopOpacity=".25" />
            <stop offset="1" stopColor="var(--muni-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[33, 76, 119, 162].map((y) => (
          <line
            key={y}
            x1="16"
            x2="444"
            y1={y}
            y2={y}
            stroke="var(--ml-line)"
            strokeOpacity=".33"
            strokeDasharray="3 7"
          />
        ))}
        <path
          d={d + ' L ' + points.at(-1).x + ' 175 L ' + points[0].x + ' 175 Z'}
          fill="url(#muni-line-fill)"
        />
        <path
          d={d}
          fill="none"
          stroke="url(#muni-line-grad)"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {points.map((p, i) => (
          <g key={i} onMouseEnter={() => setHighlight(i)} onMouseLeave={() => setHighlight(null)}>
            <circle cx={p.x} cy={p.y} r="13" fill="transparent" />
            <circle
              cx={p.x}
              cy={p.y}
              r={highlight === i ? 5 : 3.2}
              fill="var(--ml-accent-stroke)"
              stroke="var(--ml-panel)"
              strokeWidth="2"
            />
          </g>
        ))}
        <text x="17" y="197" fill="var(--ml-muted)" fontSize="11">
          Day 1
        </text>
        <text x="443" y="197" textAnchor="end" fill="var(--ml-muted)" fontSize="11">
          Day {data.length}
        </text>
      </svg>
      <div className="muni-graph-legend">
        <span>
          <i /> Example trend
        </span>
        <span>
          Day {focus.day} of {data.length}
        </span>
      </div>
      <p className="muni-panel-footnote">
        Illustrative habit curve. Actual Insights show your saved sessions.
      </p>
    </div>
  );
}
