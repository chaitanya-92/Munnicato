import React, { useLayoutEffect, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Headphones,
  LockKeyhole,
  Mic2,
  PanelTop,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import GradientText from '../components/reactbits/GradientText.jsx';
import Logo from '../components/Logo.jsx';
import { InstrumentDial, ParticleChart, SimpleGraph } from '../components/landing/DataMediaBasics.jsx';
import { WaveformPlayer } from '../components/landing/DataMediaScenes.jsx';
import MagicPracticeTransform from '../components/landing/MagicPracticeTransform.jsx';
import SpeakingParallaxPills from '../components/landing/SpeakingParallaxPills.jsx';
import SpeakingPipeline from '../components/landing/SpeakingPipeline.jsx';
import CommunicationLogoLoop from '../components/landing/CommunicationLogoLoop.jsx';
import VoicePill from '../components/landing/VoicePill.jsx';
import SplitText from '../components/reactbits/SplitText.jsx';
import AnimatedContent from '../components/reactbits/AnimatedContent.jsx';
import Magnet from '../components/reactbits/Magnet.jsx';
import StudioStrands from '../components/reactbits/StudioStrands.jsx';
import MagicBento from '../components/landing/MagicBento.jsx';
import CommunicationJourney from '../components/landing/CommunicationJourney.jsx';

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

export default function LandingPage({ onOpenWorkspace, onOpenVoice, onOpenFeature, connected = false }) {
  const reduced = useReducedMotion();
  const reveal = useReveal(reduced);
  const { scrollY, scrollYProgress } = useScroll();
  const [navCondensed, setNavCondensed] = useState(false);
  useMotionValueEvent(scrollY, 'change', (latest) => {
    setNavCondensed((previous) => {
      const next = latest > 72;
      return next === previous ? previous : next;
    });
  });
  const progressScale = useSpring(scrollYProgress, { stiffness: 110, damping: 32, mass: 0.25 });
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
  return (
    <div className="ml-page" data-testid="landing-page">
      <motion.header className={'ml-header' + (navCondensed ? ' is-condensed' : '')} layout="position">
        <motion.div
          className="ml-scroll-progress"
          style={{ scaleX: progressScale }}
          aria-hidden="true"
        />
        <div className="ml-header-inner">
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
          <button type="button" className="btn btn-primary ml-header-cta" onClick={onOpenWorkspace}>
            {connected ? 'Open workspace' : 'Get started'}{' '}
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </div>
      </motion.header>

      <main>
        <section className="ml-hero" aria-labelledby="landing-main-title">
          <div className="ml-hero-orb ml-orb-one" aria-hidden="true" />
          <div className="ml-hero-orb ml-orb-two" aria-hidden="true" />
          <div className="ml-hero-inner">
            <motion.div {...reveal} className="ml-hero-text">
              <div className="ml-eyebrow">
                <span className="ml-pulse-dot" /> YOUR COMMUNICATION, REIMAGINED
              </div>
              <h1 id="landing-main-title" aria-label="Speak with clarity. Make it count.">
                <span className="ml-line-clip"><SplitText text="Speak with clarity." delay={0.16} /></span>
                <span className="ml-line-clip">
                  <GradientText colors={['#efa8d3','#cab6ec','#f1b1d3']} animationSpeed={10}>
                    Make it count.
                  </GradientText>
                </span>
              </h1>
              <p>
                Build a voice people remember. Record yourself, practice deliberately, and turn
                everyday conversations into a skill you can strengthen.
              </p>
              <div className="ml-hero-actions">
                <Magnet>
                  <button type="button" className="btn btn-primary ml-btn-main" onClick={onOpenWorkspace}>
                    <Mic2 size={18} aria-hidden="true" /> Start your first session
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
            </motion.div>
            <AnimatedContent className="ml-hero-visual" distance={20}>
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
                    <StudioStrands />
                    <div className="ml-window-record">
                      <span /> SESSION READY
                    </div>
                    <div className="ml-window-stage-center">
                      <div className="ml-window-mic">
                        <Mic2 size={35} strokeWidth={1.7} />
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
            </AnimatedContent>
          </div>
          <div className="ml-hero-bottom">
            <span>YOUR VOICE IS WORTH WORKING ON</span>
            <button type="button" className="ml-hero-scroll ml-scroll-indicator" onClick={() => scrollTo('landing-features')} aria-label="Scroll to Platform section">
              <span className="ml-scroll-line" aria-hidden="true" /> Explore the platform
            </button>
          </div>
        </section>

        <CommunicationJourney />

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
          <MagicBento onOpenFeature={onOpenFeature} />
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
