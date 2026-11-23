import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { uiStore } from '../store/uiStore.js';

/**
 * Last-resort UI recovery for unexpected rendering failures.
 * This does not replace API error handling, auth checks or recording safeguards.
 * It deliberately avoids revealing error messages, stack traces or user data.
 */
export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
    this.headingRef = React.createRef();
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    // Non-sensitive classification only. Do not log credentials, app state or
    // full error objects here: production errors may contain user data.
    if (import.meta.env.DEV) {
      console.error('[Munnicato] Unhandled UI render error:', error);
    } else {
      console.error('[Munnicato] Unhandled UI render error:', error?.name || 'UnknownError');
    }
    this.headingRef.current?.focus();
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <main
        data-theme={uiStore.getState().theme}
        className="app-recovery-screen"
        role="main"
        aria-labelledby="app-recovery-heading"
      >
        <section className="app-recovery-panel" role="alert">
          <span className="app-recovery-icon" aria-hidden="true">
            <AlertTriangle size={23} />
          </span>
          <p className="app-recovery-brand">Munnicato</p>
          <h1 id="app-recovery-heading" tabIndex={-1} ref={this.headingRef}>
            Something went wrong
          </h1>
          <p>
            The workspace encountered an unexpected error. You can reload to restore the
            application. Your previously saved recordings remain in your account.
          </p>
          <p className="app-recovery-note">
            An unfinished recording or unsaved edit may be lost if you reload.
          </p>
          <button
            type="button"
            className="app-recovery-reload"
            onClick={() => window.location.reload()}
          >
            <RefreshCw size={16} /> Reload Munnicato
          </button>
        </section>
      </main>
    );
  }
}
