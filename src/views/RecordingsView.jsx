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
import CountUp from '../components/reactbits/CountUp.jsx';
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
              <Plus size={15} /> {audioPage ? 'Record audio' : 'New video'}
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
      ) : filteredRecords.length ? (
        <>
          <div className="recordings-grid grid sm:grid-cols-2 xl:grid-cols-3 gap-3 ui-cascade">
            {filteredRecords.slice(0, visibleCount).map((r) => (
              <motion.article
                key={r.id}
                layoutId={reduced ? undefined : 'recording-review-' + r.id}
                transition={{ duration: reduced ? 0 : 0.22 }}
                className="card bg-base-100 border border-base-300 overflow-hidden"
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
                    {new Date(r.createdAt).toLocaleString()} · {clock(r.duration || 0)}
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
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onEdit(r)}
                      aria-label={'Edit recording ' + r.title}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-error btn-sm recording-card-delete"
                      onClick={() => onDelete(r)}
                      aria-label={'Delete recording ' + r.title}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                    <a
                      className="btn btn-ghost btn-sm"
                      href={r.driveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={'Open ' + r.title + ' in Google Drive'}
                    >
                      Drive <ExternalLink size={14} />
                    </a>
                  </div>
                </div>
              </motion.article>
            ))}
            {filteredRecords.length < 3 && (
              <aside
                className={
                  'recordings-overview-card card border border-base-300 ' +
                  (filteredRecords.length === 1 ? 'xl:col-span-2' : '')
                }
              >
                <div className="card-body gap-4">
                  <div>
                    <h3 className="text-base font-semibold">
                      Your {audioPage ? 'voice' : 'video'} library
                    </h3>
                    <p className="text-xs text-base-content/60 mt-1">
                      Review sessions, practise again, and monitor your progress.
                    </p>
                  </div>
                  <div className="recordings-overview-metrics">
                    <div>
                      <strong aria-label={records.length + ' sessions'}>
                        <CountUp to={records.length} duration={1.15} />
                      </strong>
                      <span>{audioPage ? 'Voice sessions' : 'Video sessions'}</span>
                    </div>
                    <div>
                      <strong
                        aria-label={
                          Math.round(
                            records.reduce(
                              (total, item) => total + (Number(item.duration) || 0),
                              0,
                            ) / 60,
                          ) + ' minutes'
                        }
                      >
                        <CountUp
                          to={Math.round(
                            records.reduce(
                              (total, item) => total + (Number(item.duration) || 0),
                              0,
                            ) / 60,
                          )}
                          duration={1.15}
                          suffix=" min"
                        />
                      </strong>
                      <span>Practice time</span>
                    </div>
                    <div>
                      <strong
                        aria-label={
                          records.filter((item) => item.analysis).length + ' analysed sessions'
                        }
                      >
                        <CountUp
                          to={records.filter((item) => item.analysis).length}
                          duration={1.15}
                        />
                      </strong>
                      <span>Analysed</span>
                    </div>
                  </div>
                  <p className="text-xs text-base-content/65 leading-relaxed">
                    Your recordings are stored privately in Google Drive. Open a session to review
                    it or manage its details.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm self-start"
                    onClick={onCreate}
                  >
                    <Plus size={15} /> {audioPage ? 'Record audio' : 'New video'}
                  </button>
                </div>
              </aside>
            )}
          </div>
          {filteredRecords.length > visibleCount && (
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
              {search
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
