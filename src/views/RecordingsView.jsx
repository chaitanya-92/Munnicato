import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Search,
  RefreshCw,
  Video,
  Mic2,
  ArrowRight,
  ExternalLink,
  X,
  Pencil,
  Trash2,
  Plus,
} from 'lucide-react';
import Heading from '../components/Heading.jsx';
import VoiceLibrary from '../features/recordings/VoiceLibrary.jsx';
import RecordingMedia from '../components/RecordingMedia.jsx';
import { AnimatedTabs } from '../components/motion/PremiumMotion.jsx';
import RecordingsSkeleton from '../components/RecordingsSkeleton.jsx';
import { totalScore, clock } from '../lib/format.js';

export default function RecordingsView({
  records,
  filteredRecords,
  search,
  setSearch,
  visibleCount,
  setVisibleCount,
  status,
  load,
  loadingRecords = false,
  setSelected,
  navigate,
  onCreate,
  onEdit,
  onDelete,
  mediaType = 'video',
  activeReviewId,
}) {
  const reduced = useReducedMotion();
  const [sort, setSort] = React.useState('newest');
  const [feedback, setFeedback] = React.useState('all');
  const displayed = React.useMemo(() => filteredRecords.filter(r => feedback === 'all' || (feedback === 'available' ? totalScore(r.analysis) != null : totalScore(r.analysis) == null)).slice().sort((a,b) => sort === 'title' ? String(a.title).localeCompare(String(b.title)) : sort === 'duration' ? (Number(b.duration)||0)-(Number(a.duration)||0) : sort === 'oldest' ? new Date(a.createdAt)-new Date(b.createdAt) : new Date(b.createdAt)-new Date(a.createdAt)), [filteredRecords,sort,feedback]);
  const stats = React.useMemo(() => ({seconds:records.reduce((sum,r) => sum + Math.max(0,Number(r.duration)||0),0),analysed:records.filter(r => totalScore(r.analysis)!=null).length}),[records]);
  const audioPage = mediaType === 'audio';
  if (audioPage)
    return (
      <VoiceLibrary
        {...{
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
        }}
      />
    );
  const title = audioPage ? 'Audio Recordings' : 'Video Recordings';
  const EmptyIcon = audioPage ? Mic2 : Video;
  return (
    <section
      id="library"
      className={
        'recordings-page mt-5 w-full ' + (audioPage ? 'is-audio-library' : 'is-video-library')
      }
      aria-busy={loadingRecords}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <Heading
          small={null}
          title={title}
          detail={
            audioPage
              ? 'Listen to your voice sessions and revisit your speaking feedback.'
              : 'Watch your practice videos and review speaking feedback.'
          }
        />
        <div className="flex flex-wrap gap-2 items-center">
          {status?.connected && (
            <button type="button" className="btn btn-primary btn-sm" onClick={onCreate}>
              <Plus size={15} /> {audioPage ? 'Record audio' : 'New recording'}
            </button>
          )}
          <div className="input input-bordered flex items-center gap-2 w-full sm:w-60">
            <Search size={15} className="opacity-55 shrink-0" />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setVisibleCount(12);
              }}
              placeholder="Search recordings"
              className="grow min-w-0 text-xs"
              aria-label="Search recordings"
            />
            {search && (
              <button
                type="button"
                className="btn btn-ghost btn-xs btn-square shrink-0"
                aria-label="Clear search"
                onClick={() => {
                  setSearch('');
                  setVisibleCount(12);
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>
          {(status?.connected || loadingRecords) && (
            <button
              type="button"
              onClick={load}
              disabled={loadingRecords}
              className="btn btn-outline btn-sm"
              aria-label={loadingRecords ? 'Loading recordings' : 'Refresh'}
            >
              {!loadingRecords && <div className="video-library-summary"><span><strong>{records.length}</strong> sessions</span><span><strong>{clock(Math.floor(stats.seconds))}</strong> total practice</span><span><strong>{stats.analysed}</strong> with feedback</span></div>}
      <div className="video-library-filters"><label>Sort <select className="select select-sm" value={sort} onChange={e=>{setSort(e.target.value);setVisibleCount(12);}}><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="title">Title</option><option value="duration">Longest</option></select></label><label>Feedback <select className="select select-sm" value={feedback} onChange={e=>{setFeedback(e.target.value);setVisibleCount(12);}}><option value="all">All sessions</option><option value="available">With scores</option><option value="unavailable">No scores</option></select></label></div>
      {loadingRecords ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <RefreshCw size={15} />
              )}
              {loadingRecords ? 'Loading…' : 'Refresh'}
            </button>
          )}
        </div>
      </div>
      <AnimatedTabs
        namespace="recording-library"
        className="recording-library-tabbar"
        itemClassName="recording-library-tab"
        ariaLabel="Recording library type"
        items={[
          { value: 'recordings', label: 'Video recordings', icon: Video },
          { value: 'audio-recordings', label: 'Audio recordings', icon: Mic2 },
        ]}
        value={audioPage ? 'audio-recordings' : 'recordings'}
        onChange={navigate}
        rounded={false}
      />
      {loadingRecords ? (
        <RecordingsSkeleton mediaType={mediaType} />
      ) : displayed.length ? (
        <>
          <div className="recordings-grid grid sm:grid-cols-2 xl:grid-cols-3 gap-3 ui-cascade">
            {displayed.slice(0, visibleCount).map((r) => (
              <motion.article
                key={r.id}
                layoutId={reduced ? undefined : 'recording-review-' + r.id}
                transition={{ duration: reduced ? 0 : 0.22 }}
                className="card bg-base-100 border border-base-300 video-session-card"
              >
                <RecordingMedia
                  record={r}
                  audioOnly={r.kind === 'audio' || r.mime?.startsWith('audio/')}
                  compact
                />
                <div className="card-body p-3 gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="card-title text-sm">{r.title}</h3>
                    {totalScore(r.analysis) != null && (
                      <span className="badge badge-primary badge-outline whitespace-nowrap">
                        {totalScore(r.analysis)}/100
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-base-content/55">
                    {new Date(r.createdAt).toLocaleString()} · {clock(Math.floor(Number(r.duration) || 0))}
                  </p>
                  <p className="line-clamp-2 text-xs text-base-content/70">
                    {r.topic || r.prompt || 'Speaking practice'}
                  </p>
                  {r.notes && (
                    <p className="recording-card-notes line-clamp-2">
                      <span className="font-semibold">Notes:</span> {r.notes}
                    </p>
                  )}
                  <div className="card-actions recording-card-actions mt-2">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setSelected(r)}
                      aria-label={'View recording ' + r.title}
                    >
                      View feedback <ArrowRight size={14} />
                    </button>
                    <details className="dropdown dropdown-end video-card-menu" onKeyDown={e=>{if(e.key==='Escape'){e.currentTarget.removeAttribute('open');e.currentTarget.querySelector('summary')?.focus();}}}><summary className="btn btn-ghost btn-sm" aria-label={'More actions for '+r.title}>•••</summary><div className="dropdown-content video-card-actions-menu"><button type="button" onClick={e => { e.currentTarget.closest('details')?.removeAttribute('open'); onEdit(r); }} aria-label={'Edit recording '+r.title}><Pencil size={14}/> Edit details</button>{r.driveUrl && <a href={r.driveUrl} target="_blank" rel="noopener noreferrer" aria-label={'Open '+r.title+' in Google Drive'}><ExternalLink size={14}/> Open in Drive</a>}<button type="button" className="text-error" onClick={e => { e.currentTarget.closest('details')?.removeAttribute('open'); onDelete(r); }} aria-label={'Delete recording '+r.title}><Trash2 size={14}/> Delete</button></div></details>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
          {displayed.length > visibleCount && (
            <div className="text-center mt-7">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setVisibleCount((v) => v + 12)}
              >
                Load more recordings
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="card border border-dashed border-base-300 bg-base-100">
          <div className="card-body items-center text-center py-14">
            <EmptyIcon size={33} className="text-primary mb-2" />
            <h3 className="card-title">
              {search || feedback !== 'all'
                ? 'No matching recordings'
                : audioPage
                  ? 'Your audio library is ready'
                  : 'Your video library is ready'}
            </h3>
            <p className="text-sm text-base-content/60">
              {search
                ? 'Try a different search term.'
                : status?.connected
                  ? audioPage
                    ? 'Record your first voice session to see it here.'
                    : 'Record your first video session to see it here.'
                  : 'Sign in with an approved Google account to view recordings.'}
            </p>
            <div className="card-actions mt-3">
              <button
                type="button"
                className="btn btn-primary"
                onClick={status?.connected ? onCreate : () => navigate('studio')}
              >
                {status?.connected ? (audioPage ? 'Record audio' : 'Record video') : 'Open studio'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
