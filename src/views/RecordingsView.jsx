import React from 'react';
import { Search, RefreshCw, Video, Mic, ArrowRight, ExternalLink, X } from 'lucide-react';
import Heading from '../components/Heading.jsx';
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
  setSelected,
  navigate,
}) {
  return (
    <section id="library" className="mt-5 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <Heading
          small={null}
          title="Recordings"
          detail="Replay audio and video sessions and review your speaking feedback."
        />
        <div className="flex flex-wrap gap-2 items-center">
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
                title="Clear search"
                onClick={() => {
                  setSearch('');
                  setVisibleCount(12);
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>
          {status?.connected && (
            <button type="button" onClick={load} className="btn btn-outline btn-sm">
              <RefreshCw size={15} /> Refresh
            </button>
          )}
        </div>
      </div>
      {filteredRecords.length ? (
        <>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {filteredRecords.slice(0, visibleCount).map((r) => (
              <article
                key={r.id}
                className="card bg-base-100 border border-base-300 overflow-hidden"
              >
                {r.kind === 'audio' || r.mime?.startsWith('audio/') ? (
                  <div className="aspect-video bg-base-200 flex flex-col justify-center items-center gap-5 p-5">
                    <div className="rounded-full p-4 bg-base-100 text-primary">
                      <Mic size={28} />
                    </div>
                    <audio
                      src={'/api/recordings/' + r.id + '/media'}
                      preload="metadata"
                      controls
                      className="w-full"
                      aria-label={'Play voice recording: ' + r.title}
                    />
                  </div>
                ) : (
                  <div className="relative aspect-video bg-[#211b24]">
                    <video
                      src={'/api/recordings/' + r.id + '/media'}
                      preload="metadata"
                      controls
                      playsInline
                      className="h-full w-full"
                      aria-label={'Play video recording: ' + r.title}
                    />
                  </div>
                )}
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
                    {r.prompt || 'Speaking practice'}
                  </p>
                  <div className="card-actions mt-2">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setSelected(r)}
                    >
                      View feedback <ArrowRight size={14} />
                    </button>
                    <a
                      className="btn btn-ghost btn-sm"
                      href={r.driveUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Drive <ExternalLink size={14} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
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
            <Video size={33} className="text-primary mb-2" />
            <h3 className="card-title">
              {search ? 'No matching recordings' : 'Your recording library is ready'}
            </h3>
            <p className="text-sm text-base-content/60">
              {search
                ? 'Try a different search term.'
                : status?.connected
                  ? 'Record your first session to see it here.'
                  : 'Sign in with an approved Google account to view recordings.'}
            </p>
            <div className="card-actions mt-3">
              <button type="button" className="btn btn-primary" onClick={() => navigate('studio')}>
                Open studio
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
