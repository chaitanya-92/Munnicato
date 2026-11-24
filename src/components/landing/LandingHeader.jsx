import React, { memo, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Menu, X, Moon, Sun } from 'lucide-react';
import Logo from '../Logo.jsx';
import { useLandingTheme } from './LandingShell.jsx';
import { AnimatedNavGroup } from '../motion/PremiumMotion.jsx';
import { landingLinks } from '../../config/landingContent.js';

function LandingHeader({ connected, onOpenWorkspace, scrollTo }) {
  const reduced = useReducedMotion();
  const {theme,toggleTheme}=useLandingTheme();
  const dark=theme==='munnicato';
  const [navCompact, setNavCompact] = useState(false);
  const [activeSection, setActiveSection] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);
  useEffect(() => {
    // Scroll spy is derived from current document geometry, not button click state.
    // It also responds to browser scroll restoration and keyboard navigation.
    let raf = 0;
    const update = () => {
      raf = 0;
      const scroll = window.scrollY;
      setNavCompact((old) => (scroll > 32 ? true : scroll < 14 ? false : old));
      if (!window.matchMedia('(min-width: 981px)').matches) return;
      let current = null,
        nearest = -Infinity;
      for (const item of landingLinks) {
        const top = document.getElementById(item.value)?.getBoundingClientRect().top;
        if (typeof top === 'number' && top <= 185 && top > nearest) {
          nearest = top;
          current = item.value;
        }
      }
      setActiveSection((prev) => (prev === current ? prev : current));
    };
    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);
  const scrollFromMobile = (target) => {
    setMobileMenuOpen(false);
    scrollTo(target);
  };
  return (
    <header className={'ml-header ml-floating-header' + (navCompact ? ' is-compact' : '')}>
      <motion.div
        layout={!reduced && window.matchMedia('(min-width: 800px) and (pointer: fine)').matches}
        transition={{ duration: reduced ? 0 : 0.38, ease: [0.16, 1, 0.3, 1] }}
        className="ml-header-inner"
      >
        <button
          type="button"
          className="ml-brand"
          aria-label="Munnicato, back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })}
        >
          <Logo />
        </button>
        <AnimatedNavGroup
          className="ml-nav ml-pill-navigation"
          ariaLabel="Website navigation"
          items={landingLinks}
          value={activeSection}
          onChange={scrollTo}
          itemClassName="btn btn-ghost btn-sm"
        />
        <button
          type="button"
          className="ml-mobile-menu-toggle"
          aria-controls="landing-mobile-nav"
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
        {mobileMenuOpen ? (
          <nav
            id="landing-mobile-nav"
            className="ml-mobile-menu"
            aria-label="Mobile website navigation"
          >
            {[
              ['Platform', 'landing-features'],
              ['Experience', 'landing-experience'],
              ['How it works', 'landing-pipeline'],
              ['FAQ', 'landing-faq'],
            ].map(([label, id]) => (
              <button key={id} type="button" onClick={() => scrollFromMobile(id)}>
                {label}
              </button>
            ))}
            <button type="button" className="ml-mobile-theme" onClick={toggleTheme}>{dark?<Sun size={16}/>:<Moon size={16}/>} {dark?'Light appearance':'Dark appearance'}</button>
          </nav>
        ) : null}
        <div className="ml-header-actions"><button type="button" className="btn btn-ghost btn-square ml-theme-toggle" aria-label={dark?'Switch landing to light theme':'Switch landing to dark theme'} onClick={toggleTheme}>{dark?<Sun size={17}/>:<Moon size={17}/>}</button>
        <button type="button" className="btn btn-primary ml-header-cta" onClick={onOpenWorkspace}>
          {connected ? 'Open workspace' : 'Get started'}{' '}
          <ArrowUpRight size={16} aria-hidden="true" />
        </button></div>
      </motion.div>
    </header>
  );
}
export default memo(LandingHeader);
