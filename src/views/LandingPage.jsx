import '../styles/landing-route.css';
import React, { useCallback, useLayoutEffect, useRef } from 'react';
import useLandingAnimationBudget from '../hooks/useLandingAnimationBudget.js';
import { motion, useReducedMotion } from 'motion/react';
import LandingHeader from '../components/landing/LandingHeader.jsx';
import HeroVoiceOrb from '../components/landing/HeroVoiceOrb.jsx';
import {
  ArrowRight,
  AudioLines,
  ChevronDown,
  Clock3,
  Headphones,
  LockKeyhole,
  Mic2,
  PanelTop,
  ShieldCheck,
  TrendingUp,
  Video,
} from 'lucide-react';
import Magnet from '../components/reactbits/Magnet.jsx';
import MagicBentoGrid from '../components/landing/MagicBentoGrid.jsx';
import CommunicationFlow from '../components/landing/CommunicationFlow.jsx';
import Logo from '../components/Logo.jsx';
import {
  InstrumentDial,
  ParticleChart,
  SimpleGraph,
} from '../components/landing/DataMediaBasics.jsx';
import { WaveformPlayer } from '../components/landing/DataMediaScenes.jsx';
import MagicPracticeTransform from '../components/landing/MagicPracticeTransform.jsx';
import SpeakingParallaxPills from '../components/landing/SpeakingParallaxPills.jsx';
import SpeakingPipeline from '../components/landing/SpeakingPipeline.jsx';
import CommunicationLogoLoop from '../components/landing/CommunicationLogoLoop.jsx';
import VoicePill from '../components/landing/VoicePill.jsx';

import { highlights, questions } from '../config/landingContent.js';

import {
  useReveal,
  SectionIntro,
  ShowcaseFeature,
} from '../components/landing/LandingSections.jsx';

export default function LandingPage({
  onOpenWorkspace,
  onOpenVoice,
  onOpenDestination,
  connected = false,
}) {
  const root = useRef(null);
  useLandingAnimationBudget(root);
  const reduced = useReducedMotion();
  const reveal = useReveal(reduced);
  const openDestination = (destination) => {
    if (onOpenDestination) onOpenDestination(destination);
    else if (destination === 'voice') onOpenVoice();
    else onOpenWorkspace();
  };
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
  const scrollTo = useCallback((target) =>
    document.getElementById(target)?.scrollIntoView({
      behavior: reduced ? 'instant' : 'smooth',
      block: 'start',
    }), [reduced]);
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
    <div ref={root} className="ml-page" data-testid="landing-page">
      <LandingHeader connected={connected} onOpenWorkspace={onOpenWorkspace} scrollTo={scrollTo} />
      <main>
        <section className="ml-hero" aria-labelledby="landing-main-title">
          <div className="ml-hero-orb ml-orb-one" aria-hidden="true" />
          <div className="ml-hero-orb ml-orb-two" aria-hidden="true" />
          <div className="ml-hero-inner">
            <div className="ml-hero-text">
              <div className="ml-eyebrow">
                <span className="ml-editorial-line" aria-hidden="true" /> THE ART OF SPEAKING
              </div>
              <h1 id="landing-main-title">
                <span className="ml-hero-headline-line">
                  Speak with clarity.
                </span>
                <span className="ml-hero-headline-line">
                  <span className="ml-critical-gradient">Make it count.</span>
                </span>
              </h1>
              <p>
                Build a voice people remember. Record yourself, practice deliberately, and turn
                everyday conversations into a skill you can strengthen.
              </p>
              <div className="ml-hero-actions">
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
                    <Mic2 size={18} aria-hidden="true" /> Start your first session{' '}
                    <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </Magnet>
                <button
                  type="button"
                  className="btn btn-outline ml-btn-main ml-btn-secondary"
                  onClick={() => scrollTo('landing-pipeline')}
                >
                  See how it works <ChevronDown size={18} aria-hidden="true" />
                </button>
              </div>
              <div className="ml-hero-trust">
                <ShieldCheck size={16} aria-hidden="true" /> Private by design <i />{' '}
                <LockKeyhole size={16} aria-hidden="true" /> Invite-only workspace
              </div>
            </div>
            <div className="ml-hero-visual">
              <div
                className="ml-hero-preview ml-voice-canvas"
                role="img"
                aria-label="Munnicato voice studio illustration, ready to practice, with an animated voice orb and a record reflect improve sequence"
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
            </div>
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

        <CommunicationFlow />
        <CommunicationLogoLoop />

        <section id="landing-features" className="ml-overview">
          <motion.div {...reveal}>
            <SectionIntro
              overline="THE PLATFORM"
              icon={AudioLines}
              title={
                <>
                  A complete studio for <em>better conversations.</em>
                </>
              }
              text="Everything connects: thoughtful prompts, clear recording tools, focused feedback and a simple routine you can return to."
            />
          </motion.div>
          <MagicBentoGrid items={highlights} onOpenDestination={openDestination} />
        </section>

        <SpeakingPipeline onOpenWorkspace={onOpenWorkspace} />
        <MagicPracticeTransform onOpenWorkspace={onOpenWorkspace} />

        <div className="ml-showcase">
          <ShowcaseFeature
            id="landing-experience"
            overline="01 / SPEAKING STUDIO"
            title={
              <>
                See your delivery. <em>Hear your progress.</em>
              </>
            }
            text="Practice on camera or work with just your microphone. A simple five-minute format keeps your attention on the thing that matters: communicating more clearly."
            features={[
              'Video and audio recording modes',
              'Private Google Drive saving for authorized accounts',
              'Optional, consent-based AI speech feedback',
            ]}
            illustrationLabel="Interactive speech waveform player and delivery instrument"
          >
            <VoicePill variant="feature" onOpenVoice={onOpenVoice} />
            <div className="ml-visual-two">
              <WaveformPlayer />
              <InstrumentDial />
            </div>
          </ShowcaseFeature>

          <ShowcaseFeature
            reverse
            overline="02 / CONSISTENCY"
            title={
              <>
                Confidence grows <em>through repetition.</em>
              </>
            }
            text="Review your sessions in Insights, make small improvements and build a repeatable practice habit. There is no magic score to chase—only more intentional practice."
            features={[
              'Five daily speaking sessions as a repeatable routine',
              'Progress from your own saved recordings',
              'Focused coaching for your next practice',
            ]}
            illustrationLabel="Interactive example graph and constellation of skills"
          >
            <div className="ml-visual-two">
              <SimpleGraph />
              <ParticleChart />
            </div>
          </ShowcaseFeature>

          <ShowcaseFeature
            overline="03 / STORYTELLING & PRESENCE"
            title={
              <>
                Make your message <em>stay with people.</em>
              </>
            }
            text="A strong conversation has a beginning, a rhythm and a point. Use short coaching exercises to practice the mechanics instead of merely reading about them."
            features={[
              'Articulation and vocal clarity drills',
              'Pacing, pauses and expressive delivery',
              'Storytelling, listening and questioning exercises',
            ]}
            illustrationLabel="Interactive storytelling skill pills: select a skill to discover an exercise"
          >
            <SpeakingParallaxPills onOpenWorkspace={onOpenWorkspace} />
          </ShowcaseFeature>
        </div>

        <section id="landing-faq" className="ml-faq" aria-labelledby="ml-faq-title">
          <motion.div {...reveal}>
            <span className="ml-kicker">
              <PanelTop size={15} /> GOOD TO KNOW
            </span>
            <h2 id="ml-faq-title">
              Questions before <em>you begin?</em>
            </h2>
            <p>Here's what using Munnicato looks like.</p>
          </motion.div>
          <div className="ml-faq-items">
            {questions.map(({ q, a }) => (
              <details key={q} className="collapse collapse-arrow ml-faq-item">
                <summary className="collapse-title">{q}</summary>
                <div className="collapse-content">{a}</div>
              </details>
            ))}
          </div>
        </section>

        <section className="ml-final-call">
          <motion.div {...reveal}>
            <span className="ml-kicker">
              <Mic2 size={15} /> THE NEXT CONVERSATION IS YOURS
            </span>
            <h2>
              Ready to make your <em>voice count?</em>
            </h2>
            <p>Your first session doesn't need to be perfect. It just needs to begin.</p>
            <button type="button" className="btn btn-primary ml-btn-main" onClick={onOpenWorkspace}>
              {connected ? 'Go to your studio' : 'Enter Munnicato'} <ArrowRight size={18} />
            </button>
          </motion.div>
        </section>
      </main>
      <footer className="ml-footer">
        <div>
          <Logo />
          <span>Speak with purpose. Improve with practice.</span>
        </div>
        <small>© Munnicato · Private communication studio</small>
      </footer>
    </div>
  );
}
