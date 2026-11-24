import React from 'react';
import { AudioLines, Clock3 } from 'lucide-react';
import { StatusMark } from '../../components/voice/VoiceCapsuleVisual.jsx';

export default function VoiceStudioHeader({ recording, busy, uploadIssue, uploadSucceeded, workflowStatus, statusText }) {
  return (
        <header className="voice-capsule-header">
          <div className="voice-capsule-header-title">
            <span className="voice-capsule-header-icon">
              <AudioLines size={23} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <div>
              <p className="voice-capsule-kicker">MUNNICATO / AUDIO STUDIO</p>
              <h1>Voice Capsule Studio</h1>
              <p>A focused space to capture, review and refine your voice.</p>
            </div>
          </div>
          <div className="voice-capsule-header-status">
            <span className={'voice-capsule-status-chip' + (recording ? ' is-live' : '')}>
              {busy || uploadIssue || uploadSucceeded ? (
                <StatusMark status={workflowStatus} label={statusText} />
              ) : (
                <>
                  <span className="voice-capsule-status-dot" aria-hidden="true" />
                  <span>{statusText}</span>
                </>
              )}
            </span>
            <span className="voice-capsule-time-chip">
              <Clock3 size={15} aria-hidden="true" /> Five-minute session
            </span>
          </div>
        </header>
  );
}
