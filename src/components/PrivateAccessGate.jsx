import React from 'react';
import { ArrowRight, ShieldCheck, LoaderCircle, HardDrive } from 'lucide-react';
import Logo from './Logo.jsx';
import { useUiSelector } from '../store/uiStore.js';

export default function PrivateAccessGate({ checking = false, error = '', status, destination = 'studio', retry }) {
  const theme = useUiSelector((state) => state.theme);
  const publicAccess = status?.accessMode === 'public';
  const ownerLogin=destination==='admin';
  const unavailable = status?.oauthConfigured === false;
  const signIn = '/auth/google?' + new URLSearchParams({ next: destination }).toString();
  return (
    <div data-theme={theme} className="private-access-shell">
      <header className="private-access-header">
        <a href="/#welcome" aria-label="Munnicato home"><Logo /></a>
      </header>
      <main className="private-access-main">
        <div className="private-access-card">
          <div className="private-access-icon" aria-hidden="true"><ShieldCheck size={26} /></div>
          <p className="private-access-eyebrow">{ownerLogin?'MUNNICATO / OWNER CONSOLE':publicAccess ? 'YOUR PERSONAL COMMUNICATION STUDIO' : 'INVITE-ONLY WORKSPACE'}</p>
          <h1>{ownerLogin?'Administrator sign in':publicAccess ? 'Your voice. Your space.' : 'Practice privately. Improve confidently.'}</h1>
          <p className="private-access-description">
            {ownerLogin?'Continue with your authorized Google administrator account. No separate password is required.':publicAccess ? 'Sign in or create your account with Google. No separate password required.' : 'Continue with an approved Google account.'}
          </p>
          <div className="alert" style={{ textAlign: 'left', marginBlock: '1rem' }}>
            <HardDrive size={20} aria-hidden="true" />
            <span><strong>Your recordings, your Google Drive.</strong><br />Saved audio and video files live in your connected Drive. Saving requires confirmed transcription. Practice history and feedback are stored separately.</span>
          </div>
          {(error||status?.accessError) && <div className="private-access-error" role="alert">{error||(status.accessError==='ACCOUNT_SUSPENDED'?'This account is suspended. Contact Munnicato support.':'Your session has expired. Sign in again.')}</div>}
          {checking ? (
            <div className="private-access-check" role="status"><LoaderCircle className="animate-spin" size={20} /> Checking your access…</div>
          ) : unavailable ? (
            <button type="button" className="private-access-signin" onClick={retry}>Retry connection <ArrowRight size={18} /></button>
          ) : (
            <a className="private-access-signin" href={signIn}>Continue with Google <ArrowRight size={18} /></a>
          )}
          <p className="private-access-footnote">We request access only to Drive files used with Munnicato.</p>
          <p className="private-access-footnote"><a className="link" href="/privacy.html">Privacy notice</a> · <a className="link" href="/#welcome">Back to home</a></p>
        </div>
      </main>
    </div>
  );
}
