import { Panel, PanelRow, PanelLabel } from '../../components/ui/Panel.jsx';
import LoadMore from '../../components/ui/LoadMore.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { RECORDING_PAGE_SIZE } from '../../config/recordingFilters.js';
import VideoSessionMenu from './VideoSessionMenu.jsx';
import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  AudioLines,
  Mic2,
  Play,
} from 'lucide-react';
import RecordingMedia from '../../components/RecordingMedia.jsx';
import { SlidingIndicator } from '../../components/motion/PremiumMotion.jsx';
import { clock } from '../../lib/format.js';
import { getPlaybackPosition } from '../../lib/mediaWorkspace.js';

function RecordingRow({ record, active, select, play, onEdit, onDelete, indicatorKey }) {
  const reduced = useReducedMotion();
  return (
    <motion.article
      className="voice-library-row"
      layoutId={reduced ? undefined : 'recording-review-' + record.id}
      transition={{ duration: reduced ? 0 : 0.22 }}
    >
      {active && <SlidingIndicator active layoutKey={indicatorKey} rounded={false} radius={9} className="voice-library-moving voice-library-selection"/>}
      <button
        className="btn btn-ghost btn-square btn-sm voice-row-play"
        type="button"
        aria-label={'Play ' + record.title}
        onClick={play}
      >
        <Play size={16} />
      </button>
      <button type="button" className="voice-row-title" aria-pressed={active} onClick={select}>
        <strong>{record.title || 'Voice recording'}</strong>
        <small>
          {record.topic || record.prompt || 'Speaking practice'} ·{' '}
          {record.createdAt ? new Date(record.createdAt).toLocaleDateString() : 'Date unavailable'}
        </small>
      </button>
      <span className="voice-row-duration">
        {Number(record.duration) > 0 ? clock(Math.floor(Number(record.duration))) : '—'}
      </span>
      <span className="voice-row-feedback">
        {record.analysis ? 'Feedback ready' : 'No feedback'}
      </span>
      <VideoSessionMenu audio record={record} onEdit={onEdit} onDelete={onDelete}/>
    </motion.article>
  );
}

export default function VoiceLibrary({
  filteredRecords,
  search,
  feedback,
  visibleCount,
  setVisibleCount,
  status,
  loadingRecords,
  setSelected,
  onEdit,
  onDelete,
  activeReviewId,
}) {
  const [selectedId, setSelectedId] = useState(null);
  const listGroupId=React.useId();
  const [playRequest, setPlayRequest] = useState({ id: null, nonce: 0 });
  const [expanded, setExpanded] = useState(false);
  const media = useRef(null);
  const sorted = filteredRecords;
  const selected = sorted.slice(0,visibleCount).find((item) => item.id === selectedId) || sorted[0] || null;
  useEffect(() => {
    if (selected && selected.id !== selectedId) setSelectedId(selected.id);
  }, [selected?.id, selectedId]);
  function select(record, play = false) {
    if (selected?.id !== record.id) {
      media.current = null;
      if (!play) setPlayRequest((value) => ({ id: null, nonce: value.nonce }));
    } else if (play && media.current && !media.current.paused) {
      media.current.pause();
      return;
    }
    setSelectedId(record.id);
    setExpanded(true);
    if (play) {
      setPlayRequest((value) => ({ id: record.id, nonce: value.nonce + 1 }));
      setExpanded(true);
    }
  }
  return (
    <div className="voice-library" aria-busy={loadingRecords}>
      <div className="voice-library-grid">
        <Panel as="section" className="voice-library-collection">
          {loadingRecords ? (
            <div className="voice-library-loading" role="status" aria-label="Loading recordings">
              {Array.from({ length: 5 }, (_, index) => (
                <div key={index} className="skeleton h-16 rounded-lg" />
              ))}
            </div>
          ) : sorted.length ? (
            <motion.div layoutScroll className="voice-library-list">
              {sorted.slice(0, visibleCount).map((record) => (
                <RecordingRow
                  key={record.id}
                  record={record}
                  active={record.id === selected?.id}
                  indicatorKey={listGroupId}
                  select={() => select(record)}
                  play={() => select(record, true)}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </motion.div>
          ) : (
            <EmptyState className="voice-library-empty" icon={AudioLines} title={(search||feedback!=='all')?'No matching recordings':'No voice sessions yet'} description={(search||feedback!=='all')?'Try a different search or feedback filter.':status?.connected?'Create a voice recording to begin.':'Sign in to access your private recordings.'}/>
          )}
          <LoadMore total={sorted.length} visible={visibleCount} onMore={()=>setVisibleCount(value=>value+RECORDING_PAGE_SIZE)} className="btn btn-outline btn-sm self-center m-3" label="Load more recordings"/>
        </Panel>
        <aside
          className={'voice-listening-desk' + (expanded ? ' is-expanded' : '')}
          aria-label="Listening desk"
        >
          <PanelRow inset={false} className="voice-desk-header">
            <PanelLabel icon={AudioLines} iconSize={17}>Listening desk</PanelLabel>
            {selected && (
              <button
                type="button"
                className="btn btn-ghost btn-xs voice-desk-toggle"
                onClick={() => setExpanded((value) => !value)}
                aria-expanded={expanded}
              >
                {expanded ? 'Collapse' : 'Expand'}
              </button>
            )}
          </PanelRow>
          {selected ? (
            <>
              <div className="voice-desk-title">
                <h2>{selected.title || 'Voice recording'}</h2>
                <p>{selected.topic || selected.prompt || 'Speaking practice'}</p>
              </div>
              {activeReviewId ? (
                <p className="text-xs text-base-content/60">
                  Playback is open in the review workspace.
                </p>
              ) : (
                <RecordingMedia
                  key={selected.id}
                  record={selected}
                  audioOnly
                  initialTime={getPlaybackPosition(selected.id)}
                  playRequest={selected.id === playRequest.id ? playRequest.nonce : 0}
                  onMediaElement={(element) => {
                    media.current = element;
                  }}
                />
              )}
              <div className="voice-desk-context">
                <span>
                  Transcript{' '}
                  <strong>
                    {selected.transcript || selected.transcriptSegments?.length
                      ? 'Available'
                      : 'Unavailable'}
                  </strong>
                </span>
                <span>
                  AI feedback <strong>{selected.analysis ? 'Available' : 'Unavailable'}</strong>
                </span>
              </div>
              <button
                className="btn btn-outline btn-sm voice-review-action"
                type="button"
                onClick={() => {
                  const initialTime =
                    media.current?.currentTime ?? getPlaybackPosition(selected.id);
                  media.current?.pause();
                  setPlayRequest((value) => ({ id: null, nonce: value.nonce }));
                  media.current = null;
                  setSelected({ ...selected, reviewInitialTime: initialTime });
                }}
              >
                Review feedback
              </button>
            </>
          ) : (
            <div className="voice-library-empty">
              <Mic2 size={26} />
              <p>Select a recording to listen.</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
