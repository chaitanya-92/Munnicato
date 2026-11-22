import React from 'react';

function RecordingSkeletonCard() {
  return (
    <div className="recording-skeleton-card" aria-hidden="true">
      <div className="recording-skeleton-preview">
        <div className="recording-skeleton-play" />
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

export default function RecordingsSkeleton() {
  return (
    <div
      className="recordings-loading"
      role="status"
      aria-label="Loading your recordings"
      aria-live="polite"
    >
      <span className="sr-only">Loading your recordings from Google Drive.</span>
      <div className="recordings-skeleton-grid">
        {Array.from({ length: 3 }, (_, index) => (
          <RecordingSkeletonCard key={index} />
        ))}
      </div>
    </div>
  );
}
