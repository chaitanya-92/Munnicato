import '../styles/landing-route.css';
import {LandingMotion,Reveal,MaskedText,ScaleReveal,ScrollProgress} from '../components/landing/LandingMotion.jsx';
import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import useLandingAnimationBudget from '../hooks/useLandingAnimationBudget.js';
import { useReducedMotion } from 'motion/react';
import LandingHeader from '../components/landing/LandingHeader.jsx';
import HeroVoiceOrb from '../components/landing/HeroVoiceOrb.jsx';
import {
  ArrowRight,
  AudioLines,
  ChevronDown,
  Clock3,
  Headphones,
  HardDrive,
  Mic2,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import Magnet from '../components/reactbits/Magnet.jsx';
import Logo from '../components/Logo.jsx';
import { MobileProductOverview } from '../components/MobileProductOverview.jsx';
const ProductWalkthrough = React.lazy(() => import('../components/ProductWalkthrough.jsx'));
const PracticeWithAI = React.lazy(() => import('../components/PracticeWithAI.jsx'));
const LandingBody = React.lazy(() => import('../components/landing/LandingBody.jsx'));

export default function LandingPage({
  onOpenWorkspace,
  onOpenVoice,
  onOpenDestination,
  connected = false,
}) {
  const root = useRef(null);
  const [bodyReady, setBodyReady] = useState(false);
  const [tourOpen,setTourOpen]=useState(false);
  const [assistantOpen,setAssistantOpen]=useState(false);
  useLandingAnimationBudget(root, bodyReady);
  const pendingScroll = useRef(null);
  const reduced = useReducedMotion();
  const openDestination = useCallback(
    (destination) => {
      if (onOpenDestination) onOpenDestination(destination);
      else if (destination === 'voice') onOpenVoice();
      else onOpenWorkspace();
    },
    [onOpenDestination, onOpenVoice, onOpenWorkspace],
  );
  useLayoutEffect(() => {
    // Direct navigation and reload of #welcome should start at the hero,
    // not halfway through with the sticky nav clipping the headline.
    const oldRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    const frame = window.requestAnimationFrame(() => window.scrollTo(0, 0));
    return () => {
      window.cancelAnimationFrame(frame);
      window.history.scrollRestoration = oldRestoration;
    };
  }, []);
  const scrollTo = useCallback(
    (target) => {
      const element = document.getElementById(target);
      if (!element) {
        pendingScroll.current = target;
        return;
      }
      pendingScroll.current = null;
      element.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
    },
    [reduced],
  );
  const onBodyReady = useCallback(() => {
    setBodyReady(true);
    if (pendingScroll.current) scrollTo(pendingScroll.current);
  }, [scrollTo]);
  return (
    <LandingMotion><div ref={root} className="ml-page" data-testid="landing-page">
      <LandingHeader connected={connected} onOpenWorkspace={onOpenWorkspace} scrollTo={scrollTo} />
      <ScrollProgress/><main>
        <section className="ml-hero" aria-labelledby="landing-main-title">
          <div className="ml-hero-orb ml-orb-one" aria-hidden="true" />
          <div className="ml-hero-orb ml-orb-two" aria-hidden="true" />
          <div className="ml-hero-inner">
            <div className="ml-hero-text">
              <Reveal className="ml-eyebrow">
                <span className="ml-editorial-line" aria-hidden="true" /> YOUR COMMUNICATION TRAINING PLATFORM
              </Reveal>
              <MaskedText as="h1" id="landing-main-title" delay={.08}>
                <span className="ml-hero-headline-line">Speak with clarity.</span>
                <span className="ml-hero-headline-line">
                  <span className="ml-critical-gradient">Make it count.</span>
                </span>
              </MaskedText>
              <Reveal as="p" delay={.16}>
                Build a personalized communication routine. Learn vocabulary, pronunciation, listening, body language and presentation skills, then record, review and improve through guided practice.
              </Reveal>
              <Reveal className="ml-hero-actions" delay={.32}>
                <Magnet
                  padding={92}
                  magnetStrength={7}
                  maxOffset={12}
                  wrapperClassName="ml-hero-magnet"
                >
                  <button
                    type="button"
                    className="btn btn-primary ml-btn-main"
                    onClick={onOpenWorkspace}
                  >
                    <Mic2 size={18} aria-hidden="true" /> Start your learning journey{' '}
                    <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </Magnet>
                <button
                  type="button"
                  className="btn btn-outline ml-btn-main ml-btn-secondary"
                  onClick={() => setTourOpen(true)}
                >
                  See how it works <ChevronDown size={18} aria-hidden="true" />
                </button>
              </Reveal>
              <Reveal className="ml-hero-trust" delay={.4}>
                <ShieldCheck size={16} aria-hidden="true" /> Private by design <i />{' '}
                <HardDrive size={16} aria-hidden="true" /> Recordings in your Google Drive
              </Reveal>
              <MobileProductOverview onTour={()=>setTourOpen(true)}/>
            </div>
            <ScaleReveal className="ml-hero-visual" delay={.22}>
              <div
                className="ml-hero-preview ml-voice-canvas"
                role="img"
                aria-label="Munnicato voice studio illustration, ready to practice, with a voice orb and a record reflect improve sequence"
              >
                <div className="ml-voice-canvas-header">
                  <span className="ml-voice-canvas-brand">
                    <AudioLines size={15} /> MUNNICATO VOICE STUDIO
                  </span>
                  <span className="ml-voice-canvas-ready">
                    <i /> SESSION READY
                  </span>
                </div>
                <div className="ml-voice-canvas-core">
                  <HeroVoiceOrb />
                  <strong>Make every word matter.</strong>
                  <p>Practice with intention. Speak with presence.</p>
                  <div className="ml-voice-wave" aria-hidden="true">
                    {Array.from({ length: 39 }, (_, index) => (
                      <i
                        key={index}
                        style={{ height: 7 + ((index * 13 + (index % 6) * 11) % 31) + 'px' }}
                      />
                    ))}
                  </div>
                </div>
                <div className="ml-voice-canvas-footer">
                  <span>
                    <Clock3 size={14} /> Five-minute sessions
                  </span>
                  <span>
                    <ShieldCheck size={14} /> Private by design
                  </span>
                </div>
                <div className="ml-voice-journey" aria-label="Practice journey">
                  <span>
                    <Mic2 size={15} />
                    <strong>Record</strong>
                    <small>Find your voice</small>
                  </span>
                  <span>
                    <Headphones size={15} />
                    <strong>Reflect</strong>
                    <small>Hear your delivery</small>
                  </span>
                  <span>
                    <TrendingUp size={15} />
                    <strong>Improve</strong>
                    <small>Grow with practice</small>
                  </span>
                </div>
              </div>
            </ScaleReveal>
          </div>
          <div className="ml-hero-bottom">
            <span>YOUR VOICE IS WORTH WORKING ON</span>
            <button
              type="button"
              className="ml-hero-scroll ml-scroll-cue"
              onClick={() => scrollTo('landing-features')}
              aria-label="Scroll to explore the platform"
            >
              <span className="ml-scroll-cue-line" aria-hidden="true" />
              <span>EXPLORE PLATFORM</span>
            </button>
          </div>
        </section>

        <React.Suspense fallback={null}>
          <LandingBody
            connected={connected}
            onOpenWorkspace={onOpenWorkspace}
            onOpenVoice={onOpenVoice}
            openDestination={openDestination}
            onReady={onBodyReady}
          />
        </React.Suspense>
      </main>
      <React.Suspense fallback={null}>{tourOpen&&<ProductWalkthrough onClose={()=>setTourOpen(false)} onFinish={()=>setTourOpen(false)} onNavigate={target=>{setTourOpen(false);openDestination(target);}} onPractice={()=>{setTourOpen(false);setAssistantOpen(true);}}/>}
      {assistantOpen&&<PracticeWithAI onClose={()=>setAssistantOpen(false)}/>}</React.Suspense>
      <footer className="ml-footer">
        <div>
          <Logo />
          <span>Speak with purpose. Improve with practice.</span>
        </div>
        <small>© Munnicato · Private communication studio · <a className="link" href="/privacy.html">Privacy notice</a></small>
      </footer>
    </div></LandingMotion>
  );
}
