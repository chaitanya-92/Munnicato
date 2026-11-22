import React from 'react';
import { ArrowRight, LogOut, Menu } from 'lucide-react';
import Logo from './Logo.jsx';
function Header({ status, logout, navigate, openSidebar }) {
  return (
    <header className="sticky top-0 z-30 navbar bg-base-100/95 backdrop-blur border-b border-base-300 px-4 md:px-6">
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('studio')}
          className="logo-link inline-flex items-center px-0 bg-transparent border-0 shadow-none"
        >
          <Logo />
        </button>
        <div className="flex-1" />
        <button
          type="button"
          className="btn btn-ghost btn-sm btn-square md:hidden"
          onClick={openSidebar}
          aria-label="Open navigation sidebar"
        >
          <Menu size={19} />
        </button>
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
            <button className="btn btn-ghost btn-sm" onClick={logout} title="Sign out">
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <a
            href="/auth/google"
            className={
              'btn btn-primary btn-sm ' + (status && !status.oauthConfigured ? 'btn-disabled' : '')
            }
          >
            Sign in <ArrowRight size={15} />
          </a>
        )}
      </div>
    </header>
  );
}

export default Header;
