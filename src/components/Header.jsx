import React from 'react';
import { ArrowRight, LogOut, Menu } from 'lucide-react';
import Logo from './Logo.jsx';
function Header({ status, logout, navigate, openSidebar }) {
  return (
    <header className="workspace-topbar sticky top-0 z-40 navbar min-h-16 h-16 bg-base-100/95 backdrop-blur border-b border-base-300 px-3 sm:px-4 md:px-5">
      <div className="w-full flex items-center justify-between gap-2 sm:gap-3">
        <button
          type="button"
          className="btn btn-ghost btn-sm btn-square md:hidden"
          onClick={openSidebar}
          aria-label="Open navigation sidebar"
        >
          <Menu size={19} />
        </button>
        <button
          type="button"
          onClick={() => navigate('studio')}
          className="logo-link inline-flex items-center px-0 bg-transparent border-0 shadow-none md:hidden"
        >
          <Logo />
        </button>
        <div className="flex-1" />
        {status?.connected ? (
          <div className="flex items-center gap-2">
            <span className="badge badge-success badge-outline hidden md:inline-flex">
              Drive connected
            </span>
            {status.user?.picture && (
              <img
                src={status.user.picture}
                referrerPolicy="no-referrer"
                alt=""
                className="w-8 h-8 rounded-lg"
              />
            )}
            <button
              type="button"
              className="btn btn-ghost btn-sm btn-square"
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : status && !status.oauthConfigured ? (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled
            title="Google OAuth is not configured"
          >
            Sign in <ArrowRight size={15} />
          </button>
        ) : (
          <a href="/auth/google" className="btn btn-primary btn-sm">
            Sign in <ArrowRight size={15} />
          </a>
        )}
      </div>
    </header>
  );
}

export default Header;
