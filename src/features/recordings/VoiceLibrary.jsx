import SelectControl from '../../components/ui/SelectControl.jsx';
import { RECORDING_SORT_OPTIONS, sortRecordings } from '../../config/recordingFilters.js';
import VideoSessionMenu from './VideoSessionMenu.jsx';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  AudioLines,
  Mic2,
  Play,
  Plus,
  RefreshCw,
  Search,
  Video,
} from 'lucide-react';
import Heading from '../../components/Heading.jsx';
import RecordingMedia from '../../components/RecordingMedia.jsx';
import { AnimatedTabs, SlidingIndicator } from '../../components/motion/PremiumMotion.jsx';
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
  records,
  filteredRecords,
  search,
  setSearch,
  visibleCount,
  setVisibleCount,
  status,
  load,
  loadingRecords,
  setSelected,
  navigate,
  onCreate,
  onEdit,
  onDelete,
  activeReviewId,
}) {
  const [selectedId, setSelectedId] = useState(null);
  const listGroupId=React.useId();
  const [sort, setSort] = useState('newest');
  const [playRequest, setPlayRequest] = useState({ id: null, nonce: 0 });
  const [expanded, setExpanded] = useState(false);
  const media = useRef(null);
  const sorted = useMemo(() => sortRecordings(filteredRecords,sort),[filteredRecords,sort]);
  const selected = records.find((item) => item.id === selectedId) || sorted[0] || null;
  useEffect(() => {
    if (selected && selected.id !== selectedId) setSelectedId(selected.id);
  }, [selected?.id, selectedId]);
  const duration = records.reduce((sum, item) => sum + (Number(item.duration) || 0), 0);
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
    <section className="voice-library mt-5" aria-busy={loadingRecords}>
      <header className="voice-library-header">
        <Heading
          title="Audio Recordings"
          detail="Voice library · Listen, reflect and revisit your speaking practice."
        />
        {status?.connected && (
          <button type="button" className="btn btn-primary btn-sm" onClick={onCreate}>
            <Plus size={16} /> New recording
          </button>
        )}
      </header>
      <AnimatedTabs
        namespace="voice-library-tabs"
        className="recording-library-tabbar"
        itemClassName="recording-library-tab"
        ariaLabel="Recording library type"
        items={[
          { value: 'recordings', label: 'Video recordings', icon: Video },
          { value: 'audio-recordings', label: 'Audio recordings', icon: Mic2 },
        ]}
        value="audio-recordings"
        onChange={navigate}
        rounded={false}
      />
      <div className="voice-library-stats">
        <span>
          <strong>{records.length}</strong> recordings
        </span>
        <span>
          <strong>{clock(Math.floor(duration))}</strong> practice time
        </span>
        <span>
          <strong>{records.filter((item) => item.analysis).length}</strong> with feedback
        </span>
      </div>
      <div className="voice-library-grid">
        <section className="voice-library-collection">
          <div className="voice-library-toolbar">
            <label className="input input-bordered">
              <Search size={15} />
              <input
                type="search"
                aria-label="Search recordings"
                placeholder="Search recordings"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setVisibleCount(12);
                }}
              />
            </label>
            <SelectControl className="voice-sort-control" size="small" label="Sort recordings" value={sort} options={RECORDING_SORT_OPTIONS} onChange={value=>{setSort(value);setVisibleCount(12);}}/>
            <button
              type="button"
              className="btn btn-outline btn-square btn-sm"
              onClick={load}
              disabled={loadingRecords || !status?.connected}
              aria-label="Refresh recordings"
            >
              <RefreshCw size={15} />
            </button>
          </div>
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
            <div className="voice-library-empty">
              <AudioLines size={28} />
              <strong>{search ? 'No matching recordings' : 'No voice sessions yet'}</strong>
              <p>
                {search
                  ? 'Try a different search.'
                  : status?.connected
                    ? 'Create a voice recording to begin.'
                    : 'Sign in to access your private recordings.'}
              </p>
            </div>
          )}
          {sorted.length > visibleCount && (
            <button
              className="btn btn-outline btn-sm self-center m-3"
              type="button"
              onClick={() => setVisibleCount((value) => value + 12)}
            >
              Load more recordings
            </button>
          )}
        </section>
        <aside
          className={'voice-listening-desk' + (expanded ? ' is-expanded' : '')}
          aria-label="Listening desk"
        >
          <div className="voice-desk-header">
            <span>
              <AudioLines size={17} /> Listening desk
            </span>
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
          </div>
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
    </section>
  );
}
