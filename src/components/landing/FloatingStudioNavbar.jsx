import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import Logo from '../Logo.jsx';

const links = [
  { label: 'Platform', target: 'landing-features' },
  { label: 'Experience', target: 'landing-experience' },
  { label: 'How it works', target: 'landing-pipeline' },
  { label: 'FAQ', target: 'landing-faq' },
];

export default function FloatingStudioNavbar({ connected, onOpenWorkspace, scrollTo }) {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const [compact, setCompact] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useMotionValueEvent(scrollY, 'change', (position) => {
    setCompact((current) => {
      if (position > 90) return true;
      if (position < 35) return false;
      return current;
    });
  });

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileOpen]);

  const activate = (target) => {
    setMobileOpen(false);
    scrollTo(target);
  };
  return (
    <header className={'ml-header ml-floating-header' + (compact ? ' is-compact' : '')}>
      <motion.div
        className="ml-floating-navbar ml-header-inner"
        initial={false}
        animate={{ minHeight: compact ? 56 : 66, maxWidth: compact ? 1040 : 1190 }}
        transition={{ duration: reduced ? 0 : .3, ease: [0.2, .8, .2, 1] }}
      >
        <button className="ml-brand" type="button"
          aria-label="Munnicato, back to top"
          onClick={() => { setMobileOpen(false); window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' }); }}>
          <Logo />
        </button>
        <nav className="ml-nav ml-floating-links" aria-label="Website navigation">
          {links.map(({ label, target }) => (
            <button type="button" className="btn btn-ghost btn-sm" key={target}
              onClick={() => activate(target)}>{label}</button>
          ))}
        </nav>
        <div className="ml-floating-actions">
          <button type="button" className="btn btn-primary ml-header-cta"
            onClick={onOpenWorkspace}>
            {connected ? 'Open workspace' : 'Get started'}
            <ArrowUpRight size={15} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-ghost ml-navbar-menu-toggle"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen} aria-controls="ml-mobile-nav"
            onClick={() => setMobileOpen((value) => !value)}>
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </motion.div>
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.nav
            id="ml-mobile-nav" aria-label="Mobile website navigation"
            className="ml-floating-mobile-menu"
            initial={reduced ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: reduced ? 0 : .2 }}
          >
            {links.map(({ label, target }) => (
              <button key={target} type="button" onClick={() => activate(target)}>{label}</button>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
