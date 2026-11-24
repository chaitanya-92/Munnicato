import { PanelRow } from '../components/ui/Panel.jsx';
import RecordingLibraryTabs from '../features/recordings/RecordingLibraryTabs.jsx';
import RecordingLibraryStats from '../features/recordings/RecordingLibraryStats.jsx';
import { RecordingSearch, RecordingSort, RecordingRefresh } from '../features/recordings/RecordingLibraryControls.jsx';
import LoadMore from '../components/ui/LoadMore.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import SelectControl from '../components/ui/SelectControl.jsx';
import FormField from '../components/ui/FormField.jsx';
import { RECORDING_PAGE_SIZE, RECORDING_FEEDBACK_OPTIONS, sortRecordings } from '../config/recordingFilters.js';
import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Video,
  Mic2,
  ArrowRight,
  Plus,
} from 'lucide-react';
import Heading from '../components/Heading.jsx';
import VideoSessionMenu from '../features/recordings/VideoSessionMenu.jsx';
import VoiceLibrary from '../features/recordings/VoiceLibrary.jsx';
import RecordingMedia from '../components/RecordingMedia.jsx';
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
  const displayed = React.useMemo(() => sortRecordings(filteredRecords.filter(r => feedback === 'all' || (feedback === 'available' ? totalScore(r.analysis) != null : totalScore(r.analysis) == null)),sort),[filteredRecords,sort,feedback]);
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
      <PanelRow as="header" inset={false} className="recording-library-heading mb-4">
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
          <RecordingSearch className="w-full sm:w-60" {...{search,setSearch,setVisibleCount}}/>
          {(status?.connected || loadingRecords) && <RecordingRefresh load={load} loading={loadingRecords}/>}
        </div>
      </PanelRow>
      <RecordingLibraryTabs value={audioPage?'audio-recordings':'recordings'} onChange={navigate}/>
      <RecordingLibraryStats records={records} loading={loadingRecords}/>
      <div className="video-library-filters">
        <FormField label="Sort"><RecordingSort {...{sort,setSort,setVisibleCount}}/></FormField>
        <FormField label="Feedback"><SelectControl size="small" label="Filter by feedback" value={feedback} options={RECORDING_FEEDBACK_OPTIONS} onChange={value=>{setFeedback(value);setVisibleCount(RECORDING_PAGE_SIZE);}}/></FormField>
        {(search || feedback!=='all' || sort!=='newest') && <button type="button" className="btn btn-ghost btn-sm" onClick={()=>{setSearch('');setFeedback('all');setSort('newest');setVisibleCount(RECORDING_PAGE_SIZE);}}>Reset filters</button>}
      </div>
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
                      {r.analysis ? 'View feedback' : 'Review recording'} <ArrowRight size={14} />
                    </button>
                    <VideoSessionMenu record={r} onEdit={onEdit} onDelete={onDelete} />
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
          <LoadMore total={displayed.length} visible={visibleCount} onMore={()=>setVisibleCount(value=>value+RECORDING_PAGE_SIZE)} label="Load more recordings" wrapperClassName="text-center mt-7"/>
        </>
      ) : (
        <div className="card border border-dashed border-base-300 bg-base-100">
          <div className="card-body items-center text-center py-14">
            <EmptyState heading icon={EmptyIcon} iconSize={33} title={search || feedback!=='all'?'No matching recordings':'Your video library is ready'} description={search || feedback!=='all'?'Try a different search term or feedback filter.':status?.connected?'Record your first video session to see it here.':'Sign in with an approved Google account to view recordings.'}>
              <button type="button" className="btn btn-primary" onClick={status?.connected?onCreate:()=>navigate('studio')}>{status?.connected?'Record video':'Open studio'}</button>
            </EmptyState>
          </div>
        </div>
      )}
    </section>
  );
}
