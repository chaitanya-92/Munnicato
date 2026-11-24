import React from 'react';

function RecordingSkeletonCard({ mediaType }) {
  return (
    <div className="recording-skeleton-card" aria-hidden="true">
      <div className={'recording-skeleton-preview ' + (mediaType === 'audio' ? 'is-audio' : '')}>
        {mediaType === 'audio' ? (
          <span className="loading loading-bars loading-lg text-primary" aria-hidden="true" />
        ) : (
          <div className="recording-skeleton-play" />
        )}
      </div>
      <div className="recording-skeleton-body">
        <div className="recording-skeleton-line title" />
        <div className="recording-skeleton-line date" />
        <div className="recording-skeleton-line description" />
        <div className="recording-skeleton-actions">
          <div className="recording-skeleton-button primary" />
          <div className="recording-skeleton-button secondary" />
        </div>
      </div>
    </div>
  );
}

export default function RecordingsSkeleton({ mediaType = 'video' }) {
  return (
    <div
      className="recordings-loading"
      role="status"
      aria-label={mediaType === 'audio' ? 'Loading your voice recordings' : 'Loading your recordings'}
      aria-live="polite"
    >
      <div className="flex items-center gap-2 text-xs text-base-content/60 mb-3">
        <span className="loading loading-dots loading-sm text-primary" aria-hidden="true" />
        Loading {mediaType === 'audio' ? 'audio sessions' : 'video sessions'}…
      </div>
      <div className="recordings-skeleton-grid">
        {Array.from({ length: 3 }, (_, index) => (
          <RecordingSkeletonCard key={index} mediaType={mediaType} />
        ))}
      </div>
    </div>
  );
}
