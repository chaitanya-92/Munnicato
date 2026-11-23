import React, { useLayoutEffect } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  Clock3,
  GraduationCap,
  Headphones,
  Lightbulb,
  LockKeyhole,
  Mic2,
  PanelTop,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Video,
  WandSparkles,
} from 'lucide-react';
import CountUp from '../components/reactbits/CountUp.jsx';
import GradientText from '../components/reactbits/GradientText.jsx';
import Logo from '../components/Logo.jsx';
import {
  Globe,
  InstrumentDial,
  ParticleChart,
  SimpleGraph,
} from '../components/landing/DataMediaBasics.jsx';
import { SignalMap, WaveformPlayer } from '../components/landing/DataMediaScenes.jsx';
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

export default function LandingPage({ onOpenWorkspace, onOpenVoice, connected = false }) {
  const reduced = useReducedMotion();
  const reveal = useReveal(reduced);
  const { scrollYProgress } = useScroll();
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
      <header className="ml-header">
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
      </header>

      <main>
        <section className="ml-hero" aria-labelledby="landing-main-title">
          <div className="ml-hero-orb ml-orb-one" aria-hidden="true" />
          <div className="ml-hero-orb ml-orb-two" aria-hidden="true" />
          <div className="ml-hero-inner">
            <motion.div {...reveal} className="ml-hero-text">
              <div className="ml-eyebrow">
                <span className="ml-pulse-dot" /> YOUR COMMUNICATION, REIMAGINED
              </div>
              <h1 id="landing-main-title">
                <span className="ml-line-clip">
                  <motion.span
                    className="ml-line-content"
                    initial={reduced ? false : { opacity: 0, y: '105%' }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: reduced ? 0 : 0.85,
                      ease: [0.16, 1, 0.3, 1],
                      delay: 0.12,
                    }}
                  >
                    Speak with clarity.
                  </motion.span>
                </span>
                <span className="ml-line-clip">
                  <motion.span
                    className="ml-line-content"
                    initial={reduced ? false : { opacity: 0, y: '105%' }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: reduced ? 0 : 0.95,
                      ease: [0.16, 1, 0.3, 1],
                      delay: 0.3,
                    }}
                  >
                    <GradientText
                      colors={['#ef9dca', '#c3b7ff', '#f3a0c8', '#f6c1de']}
                      animationSpeed={7}
                    >
                      Make it count.
                    </GradientText>
                  </motion.span>
                </span>
              </h1>
              <p>
                Build a voice people remember. Record yourself, practice deliberately, and turn
                everyday conversations into a skill you can strengthen.
              </p>
              <div className="ml-hero-actions">
                <button
                  type="button"
                  className="btn btn-primary ml-btn-main"
                  onClick={onOpenWorkspace}
                >
                  <Mic2 size={18} aria-hidden="true" /> Start your first session{' '}
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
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
            </div>
          </div>
          <div className="ml-hero-bottom">
            <span>YOUR VOICE IS WORTH WORKING ON</span>
            <span className="ml-hero-scroll">
              SCROLL TO EXPLORE <ChevronDown size={15} />
            </span>
          </div>
        </section>

        <section className="ml-metrics" aria-label="What Munnicato offers">
          {[
            { to: 2, label: 'Recording formats', suffix: '' },
            { to: 5, label: 'Minutes per focus session', suffix: '' },
            { to: 3, label: 'Vocabulary cards per day', suffix: '' },
            { to: 5, label: 'Daily practice slots', suffix: '' },
          ].map((item) => (
            <div key={item.label} className="ml-metric">
              <strong>
                <CountUp to={item.to} duration={1.1} suffix={item.suffix} />
              </strong>
              <span>{item.label}</span>
            </div>
          ))}
        </section>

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
          <div className="ml-overview-grid">
            {highlights.map(({ icon: Icon, heading, text }, i) => (
              <motion.article
                {...reveal}
                transition={{ ...reveal.transition, delay: reduced ? 0 : (i % 3) * 0.1 }}
                key={heading}
                className="ml-overview-card"
              >
                <div className="ml-overview-card-top">
                  <span>0{i + 1} / FEATURE</span>
                  <Icon size={20} aria-hidden="true" />
                </div>
                <h3>{heading}</h3>
                <p>{text}</p>
                <span className="ml-overview-arrow">
                  <ArrowUpRight size={18} aria-hidden="true" />
                </span>
              </motion.article>
            ))}
          </div>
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

          <section className="ml-map-section" aria-labelledby="ml-map-title">
            <motion.div {...reveal} className="ml-map-heading">
              <div>
                <span className="ml-kicker">
                  <CircleDot size={15} aria-hidden="true" /> 03 / REAL-LIFE CONFIDENCE
                </span>
                <h2 id="ml-map-title">
                  One voice. <em>Every kind of conversation.</em>
                </h2>
                <p>
                  Interview. Present. Explain. Listen. Build the skills that carry from one
                  conversation to the next.
                </p>
              </div>
              <div className="ml-map-tag">Communication is a skill for every setting.</div>
            </motion.div>
            <motion.div {...reveal} className="ml-wide-visual">
              <SignalMap />
            </motion.div>
          </section>

          <ShowcaseFeature
            overline="04 / STORYTELLING & PRESENCE"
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

          <ShowcaseFeature
            reverse
            overline="05 / YOUR WORLD"
            title={
              <>
                What you practice here <em>travels with you.</em>
              </>
            }
            text="From a classroom explanation to a meeting or a difficult conversation, improve the foundation you bring to every room."
            features={[
              'Speaking prompts for ordinary and professional situations',
              'Three daily vocabulary words with pronunciation',
              'Daily practice without public leaderboards',
            ]}
            illustrationLabel="Animated conceptual globe for practice settings"
          >
            <Globe />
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
