import React from 'react';
import { UserRound, ShieldCheck, LogOut } from 'lucide-react';
import DriveAccessStatus from '../../components/DriveAccessStatus.jsx';

export default function AccountSettings({ status, onSignOut }) {
  return (
      <div className="card bg-base-100 border border-base-300 p-4 sm:p-5 gap-4 ui-reveal">
        <div className="flex items-center gap-3">
          <span className="settings-section-icon">
            <UserRound size={19} />
          </span>
          <div>
            <h2 className="font-semibold text-base">Account and privacy</h2>
            <p className="text-xs text-base-content/60 mt-1">
              Your signed-in Google account and personal preferences.
            </p>
          </div>
        </div>
        <div className="settings-account-identity">
          {status?.user?.picture ? (
            <img
              src={status.user.picture}
              alt=""
              referrerPolicy="no-referrer"
              className="h-10 w-10 rounded-full"
            />
          ) : (
            <UserRound size={23} className="text-primary" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">
              {status?.user?.name || 'Not signed in'}
            </p>
            <p className="text-xs text-base-content/60 truncate">
              {status?.user?.email || 'Connect your Google account to save preferences.'}
            </p>
          </div>
          {status?.connected && (
            <span className="badge badge-success badge-outline gap-1">
              <ShieldCheck size={13} /> Connected
            </span>
          )}
        </div>
        <p className="text-xs text-base-content/60 leading-5">
          Your recordings remain private in Google Drive. Your learning pop-up preferences are saved
          to your account in Firestore and sync across signed-in devices. Saved topic bookmarks stay
          on this device.
        </p>
        <div className="divider my-0" aria-hidden="true" />
        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-base-content/75">Google Drive permissions</h3>
          <p className="text-xs text-base-content/55">
            Munnicato checks Drive permissions when you save a recording. You can also test your
            access manually here; opening Studio or Voice Recorder never starts a check.
          </p>
          <DriveAccessStatus connected={status?.connected} />
        </div>
        {status?.connected && (
          <button type="button" className="btn btn-outline btn-sm self-start" onClick={onSignOut}>
            <LogOut size={15} /> Sign out of Munnicato
          </button>
        )}
      </div>
  );
}
