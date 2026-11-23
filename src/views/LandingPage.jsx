import React, { useEffect, useLayoutEffect, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock3,
  GraduationCap,
  Headphones,
  Lightbulb,
  LockKeyhole,
  Mic2,
  Menu,
  X,
  PanelTop,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Video,
  WandSparkles,
} from 'lucide-react';
import GradientText from '../components/reactbits/GradientText.jsx';
import Magnet from '../components/reactbits/Magnet.jsx';
import Strands from '../components/reactbits/Strands.jsx';
import { AnimatedContent, SplitText } from '../components/landing/LandingMotionBits.jsx';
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

const highlights = [
  {
    icon: Video,
    heading: 'Video Studio',
    text: 'Practice in front of your camera. Replay and review how you deliver each idea.',
  },
  {
    icon: Mic2,
    heading: 'Voice Recorder',
    text: 'Keep the camera off and work on articulation, pacing and vocal clarity.',
  },
  {
    icon: GraduationCap,
    heading: 'Focused Coach',
    text: 'Pick one improvement target and follow an actionable speaking drill.',
  },
  {
    icon: BookOpen,
    heading: 'Daily Vocabulary',
    text: 'Hear useful words, make your own sentences and revisit them.',
  },
  {
    icon: Lightbulb,
    heading: 'Speaking Topics',
    text: 'Explore conversation prompts and talk through them for five minutes.',
  },
  {
    icon: TrendingUp,
    heading: 'Progress & Insights',
    text: 'Review your own sessions and track your practice over time.',
  },
];

const questions = [
  {
    q: 'Do I need a camera to practice?',
    a: 'No. Munnicato has a dedicated voice-only recorder as well as the video studio.',
  },
  {
    q: 'Where are recordings stored?',
    a: 'Approved users save their recordings privately in their connected Google Drive account.',
  },
  {
    q: 'Is AI transcription always enabled?',
    a: 'No. AI transcription and speech feedback are optional and require your consent on the recording.',
  },
  {
    q: 'Can anyone open the private workspace?',
    a: 'The studio requires a Google account authorized for the Munnicato workspace. The public landing page does not expose your recordings.',
  },
];

function useReveal(reduced) {
  return {
    initial: reduced ? false : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.16 },
    transition: { duration: reduced ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] },
  };
}
function SectionIntro({ overline, title, text, icon: Icon }) {
  return (
    <div className="ml-section-intro">
      <span className="ml-kicker">
        {Icon && <Icon size={15} aria-hidden="true" />}
        {overline}
      </span>
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  );
}
function ShowcaseFeature({
  overline,
  title,
  text,
  features,
  children,
  reverse = false,
  id,
  illustrationLabel,
}) {
  const reduced = useReducedMotion();
  const reveal = useReveal(reduced);
  return (
    <section
      id={id}
      className={'ml-feature-row' + (reverse ? ' is-reverse' : '')}
      aria-label={overline}
    >
      <motion.div {...reveal} className="ml-feature-copy">
        <span className="ml-kicker">
          <span className="ml-kicker-line" />
          {overline}
        </span>
        <h2>{title}</h2>
        <p>{text}</p>
        <ul className="ml-feature-list">
          {features.map((point) => (
            <li key={point}>
              <CheckCircle2 size={16} aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
      </motion.div>
      <motion.div {...reveal} className="ml-feature-visual" aria-label={illustrationLabel}>
        {children}
      </motion.div>
    </section>
  );
}

export default function LandingPage({
  onOpenWorkspace,
  onOpenVoice,
  onOpenDestination,
  connected = false,
}) {
  const reduced = useReducedMotion();
  const reveal = useReveal(reduced);
  const { scrollY } = useScroll();
  const [navCompact, setNavCompact] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);
  useMotionValueEvent(scrollY, 'change', (y) =>
    setNavCompact((old) => (y > 32 ? true : y < 14 ? false : old)),
  );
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
  const scrollTo = (target) =>
    document.getElementById(target)?.scrollIntoView({
      behavior: reduced ? 'instant' : 'smooth',
      block: 'start',
    });
  const scrollFromMobile = (target) => {
    setMobileMenuOpen(false);
    scrollTo(target);
  };
  return (
    <div className="ml-page" data-testid="landing-page">
      <header className={'ml-header ml-floating-header' + (navCompact ? ' is-compact' : '')}>
        <motion.div
          layout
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
          <nav className="ml-nav" aria-label="Website navigation">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => scrollTo('landing-features')}
            >
              Platform
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => scrollTo('landing-experience')}
            >
              Experience
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => scrollTo('landing-pipeline')}
            >
              How it works
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => scrollTo('landing-faq')}
            >
              FAQ
            </button>
          </nav>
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
            </nav>
          ) : null}
          <button type="button" className="btn btn-primary ml-header-cta" onClick={onOpenWorkspace}>
            {connected ? 'Open workspace' : 'Get started'}{' '}
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </motion.div>
      </header>

      <main>
        <section className="ml-hero" aria-labelledby="landing-main-title">
          <div className="ml-hero-orb ml-orb-one" aria-hidden="true" />
          <div className="ml-hero-orb ml-orb-two" aria-hidden="true" />
          <div className="ml-hero-inner">
            <AnimatedContent className="ml-hero-text" delay={0.08}>
              <div className="ml-eyebrow">
                <span className="ml-pulse-dot" /> YOUR COMMUNICATION, REIMAGINED
              </div>
              <h1 id="landing-main-title">
                <span className="ml-hero-headline-line">
                  <SplitText text="Speak with clarity." delay={0.12} />
                </span>
                <span className="ml-hero-headline-line">
                  <GradientText
                    colors={['#ef9dca', '#c3b7ff', '#f3a0c8', '#f6c1de']}
                    animationSpeed={7}
                  >
                    <SplitText text="Make it count." delay={0.35} />
                  </GradientText>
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
            </AnimatedContent>
            <div className="ml-hero-visual">
              <motion.div
                {...reveal}
                whileHover={reduced ? undefined : { y: -6, transition: { duration: 0.24 } }}
                className="ml-hero-preview"
                role="img"
                aria-label="Illustration of the Munnicato video recording studio"
              >
                <div className="ml-window-toolbar">
                  <div className="ml-window-dots">
                    <i />
                    <i />
                    <i />
                  </div>
                  <span>MUNNICATO / STUDIO</span>
                  <span className="ml-window-badge">PRODUCT PREVIEW</span>
                </div>
                <div className="ml-window-body">
                  <div className="ml-window-stage">
                    <div className="ml-window-record">
                      <span /> SESSION READY
                    </div>
                    <div className="ml-window-stage-center">
                      <div className="ml-window-strands" aria-hidden="true">
                        {!reduced ? (
                          <Strands
                            colors={['#eca2cd', '#be9bf0', '#f8c7e0']}
                            count={3}
                            speed={0.56}
                            glow={0.45}
                            energy={0.45}
                            glassSize={0.92}
                            interactive={false}
                            clickPulse={false}
                            maxDevicePixelRatio={1.25}
                          />
                        ) : (
                          <Mic2 size={44} strokeWidth={1.4} />
                        )}
                      </div>
                      <strong>Own the conversation.</strong>
                      <p>Record · Reflect · Improve</p>
                    </div>
                    <div className="ml-window-audio" aria-hidden="true">
                      {Array.from({ length: 35 }, (_, i) => (
                        <i
                          key={i}
                          style={{
                            height: 10 + ((i * 13 + (i % 7) * 9) % 30) + 'px',
                            animationDelay: -i * 0.08 + 's',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="ml-window-bottom">
                    <span>
                      <Clock3 size={15} /> Five-minute focus
                    </span>
                    <span className="ml-window-status">
                      <CheckCircle2 size={15} /> Ready to begin
                    </span>
                  </div>
                  <div className="ml-window-progress">
                    <div>
                      <span>01 / CAPTURE</span>
                      <strong>Record your take</strong>
                    </div>
                    <div>
                      <span>02 / REVISIT</span>
                      <strong>Watch and listen</strong>
                    </div>
                    <div>
                      <span>03 / GROW</span>
                      <strong>Practice again</strong>
                    </div>
                  </div>
                </div>
              </motion.div>
              <span className="ml-hero-float ml-hero-float-top" aria-hidden="true">
                <AudioLines size={15} /> Voice clarity
              </span>
              <span className="ml-hero-float ml-hero-float-bottom" aria-hidden="true">
                <Sparkles size={15} /> Practice with intention
              </span>
              <VoicePill variant="hero" onOpenVoice={onOpenVoice} />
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
              icon={Sparkles}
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
