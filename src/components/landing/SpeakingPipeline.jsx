import { Panel, PanelRow, PanelLabel } from '../ui/Panel.jsx';
import { SPEAKING_PIPELINE_NODES as nodes, SPEAKING_PIPELINE_PATHS as paths } from '../../config/speakingPipeline.js';
import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  AudioLines,
  CheckCircle2,
  RotateCcw,
  GitBranch,
} from 'lucide-react';

// Original Munnicato workflow visualisation. This is a marketing demonstration,
// not a recording, backend job monitor or React Bits Pro implementation.
export default function SpeakingPipeline({ onOpenWorkspace }) {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const visible = useInView(ref, { once: false, amount: 0.18 });
  const [selectedId, setSelectedId] = useState('record');
  const selected = nodes.find((node) => node.id === selectedId) || nodes[1];
  const Icon = selected.icon;
  const activeRoute = (path) => path.to === selectedId || path.from === selectedId;
  return (
    <section
      className="ml-pipeline-section"
      id="landing-pipeline"
      aria-labelledby="ml-pipeline-heading"
      ref={ref}
    >
      <div className="ml-pipeline-inner">
        <motion.div
          className="ml-pipeline-intro"
          initial={reduced ? false : { opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.28 }}
          transition={{ duration: reduced ? 0 : 0.65, ease: [0.2, 1, 0.3, 1] }}
        >
          <div className="ml-kicker">
            <GitBranch size={15} aria-hidden="true" /> THE MUNNICATO WORKFLOW
          </div>
          <h2 id="ml-pipeline-heading">
            Small steps. <em>A stronger voice.</em>
          </h2>
          <p>
            Watch your practice turn into progress. Select any stage to see how the journey works.
          </p>
        </motion.div>
        <Panel
          className={'ml-pipeline-surface' + (visible && !reduced ? ' ml-pipeline-running' : '')}
        >
          <PanelRow part="header" className="ml-pipeline-topline">
            <PanelLabel className="ml-pipeline-topline-label"><span className="ml-pipeline-live-dot" aria-hidden="true"/> SPEAKING PRACTICE / FLOW</PanelLabel>
            <span className="ml-pipeline-example">ILLUSTRATIVE WORKFLOW</span>
          </PanelRow>
          <div
            className="ml-pipeline-canvas"
            role="group"
            aria-label="Interactive Munnicato speaking workflow"
          >
            <svg
              className="ml-pipeline-links"
              viewBox="0 0 1200 430"
              preserveAspectRatio="none"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <linearGradient id="ml-pipeline-gradient" x1="0%" x2="100%">
                  <stop offset="0%" stopColor="var(--ml-accent-stroke)" />
                  <stop offset="55%" stopColor="var(--ml-accent-stroke)" />
                  <stop offset="100%" stopColor="var(--ml-purple-stroke)" />
                </linearGradient>
              </defs>
              {paths.map((path, i) => (
                <g key={path.id} className={activeRoute(path) ? 'is-highlighted' : ''}>
                  <path d={path.d} className="ml-pipeline-track" />
                  <path d={path.d} className="ml-pipeline-glow" />
                  <path
                    d={path.d}
                    className="ml-pipeline-beam"
                    style={{ animationDelay: '-' + i * 0.65 + 's' }}
                  />
                </g>
              ))}
            </svg>
            {nodes.map(({ id, position, title, subtitle, eyebrow, icon: NodeIcon }, index) => (
              <motion.button
                key={id}
                type="button"
                className={
                  'ml-pipeline-node ml-pipeline-node-' +
                  position +
                  (selectedId === id ? ' is-selected' : '')
                }
                initial={reduced ? false : { opacity: 0, y: 20, scale: 0.94 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: reduced ? 0 : 0.46,
                  delay: reduced ? 0 : 0.1 + index * 0.1,
                }}
                whileHover={reduced ? undefined : { y: -5, transition: { duration: 0.18 } }}
                whileTap={reduced ? undefined : { scale: 0.985 }}
                onClick={() => setSelectedId(id)}
                aria-pressed={selectedId === id}
                aria-label={title + '. ' + subtitle + '. Show details'}
              >
                <span className="ml-pipeline-node-head">
                  <span className="ml-pipeline-node-icon">
                    <NodeIcon size={18} aria-hidden="true" />
                  </span>
                  <span className="ml-pipeline-node-index">{eyebrow}</span>
                  {selectedId === id ? (
                    <CheckCircle2
                      size={14}
                      className="ml-pipeline-selected-icon"
                      aria-hidden="true"
                    />
                  ) : null}
                </span>
                <strong>{title}</strong>
                <span className="ml-pipeline-node-caption">{subtitle}</span>
              </motion.button>
            ))}
          </div>
          <PanelRow part="detail" className="ml-pipeline-detail" aria-live="polite" aria-atomic="true">
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={selected.id}
                className="ml-pipeline-detail-copy"
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: reduced ? 0 : 0.22 }}
              >
                <span className="ml-pipeline-detail-icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <div>
                  <span className="ml-pipeline-detail-kicker">{selected.eyebrow}</span>
                  <strong>{selected.title}</strong>
                  <p>{selected.detail}</p>
                </div>
              </motion.div>
            </AnimatePresence>
            <button
              type="button"
              className="btn btn-primary ml-pipeline-cta"
              onClick={onOpenWorkspace}
            >
              Try a session <ArrowRight size={16} aria-hidden="true" />
            </button>
          </PanelRow>
          <PanelRow part="footer" className="ml-pipeline-footer">
            <span>
              <AudioLines size={15} aria-hidden="true" /> Practice with video or just your voice
            </span>
            <span>
              <RotateCcw size={15} aria-hidden="true" /> Repeat at your own pace
            </span>
          </PanelRow>
        </Panel>
      </div>
    </section>
  );
}
