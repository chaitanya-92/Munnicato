import React from 'react';
import { ArrowRight, LockKeyhole, ShieldCheck, LoaderCircle } from 'lucide-react';
import Logo from './Logo.jsx';
import { useUiSelector } from '../store/uiStore.js';

/** Public-facing entrance only. The app and every user-data API are private. */
export default function PrivateAccessGate({ checking = false, error = '' }) {
  const theme = useUiSelector((state) => state.theme);
  return (
    <div data-theme={theme} className="private-access-shell">
      <header className="private-access-header">
        <Logo />
      </header>
      <main className="private-access-main">
        <div className="private-access-card">
          <div className="private-access-icon" aria-hidden="true">
            <LockKeyhole size={26} />
          </div>
          <p className="private-access-eyebrow">INVITE-ONLY WORKSPACE</p>
          <h1>Practice privately. Improve confidently.</h1>
          <p className="private-access-description">
            Munnicato is available only to approved Google accounts. Your recordings stay in your
            own Google Drive.
          </p>
          {error && (
            <div className="private-access-error" role="alert">
              {error}
            </div>
          )}
          {checking ? (
            <div className="private-access-check" role="status">
              <LoaderCircle className="animate-spin" size={20} />
              Checking your access…
            </div>
          ) : (
            <a className="private-access-signin" href="/auth/google">
              Continue with Google <ArrowRight size={18} />
            </a>
          )}
          <p className="private-access-footnote">
            <ShieldCheck size={15} /> Only approved people can open the workspace.
          </p>
        </div>
      </main>
    </div>
  );
}
