import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  Check,
  ChevronDown,
  GraduationCap,
  Headphones,
  LockKeyhole,
  Mic2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Video,
  WandSparkles,
} from 'lucide-react';
import GradientText from '../components/reactbits/GradientText.jsx';
import CountUp from '../components/reactbits/CountUp.jsx';
import Logo from '../components/Logo.jsx';

const FEATURES = [
  {
    icon: Video,
    overline: '01 / STUDIO',
    title: 'Speak. Replay. Improve.',
    text: 'Practice on camera, review your take and build better delivery one session at a time.',
    accent: 'video',
  },
  {
    icon: AudioLines,
    overline: '02 / VOICE',
    title: 'Find your speaking rhythm.',
    text: 'Practice with only your microphone, revisit recordings and focus on how you sound.',
    accent: 'voice',
  },
  {
    icon: GraduationCap,
    overline: '03 / COACH',
    title: 'One skill at a time.',
    text: 'Explore articulation, pacing, storytelling and listening exercises with clear next steps.',
    accent: 'coach',
  },
  {
    icon: BookOpen,
    overline: '04 / LEARNING',
    title: 'New words. Real conversations.',
    text: 'Build your vocabulary and turn useful phrases into speaking practice.',
    accent: 'words',
  },
];

const reveal = (reduce, offset = 18) => ({
  initial: reduce ? false : { opacity: 0, y: offset },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.25 },
  transition: { duration: reduce ? 0 : 0.65, ease: [0.2, 1, 0.25, 1] },
});

export default function LandingPage({ onOpenWorkspace, connected = false }) {
  const reduce = useReducedMotion();
  const seeFeatures = () => {
    document.getElementById('landing-features')?.scrollIntoView({
      behavior: reduce ? 'instant' : 'smooth',
    });
  };
  return (
    <div className="landing-page" data-testid="landing-page">
      <div className="landing-noise" aria-hidden="true" />
      <header className="landing-header">
        <button
          type="button"
          className="landing-logo"
          onClick={() => window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' })}
          aria-label="Munnicato top of page"
        >
          <Logo />
        </button>
        <nav className="landing-header-links" aria-label="Landing navigation">
          <button type="button" className="btn btn-ghost btn-sm" onClick={seeFeatures}>
            Why Munnicato
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm landing-header-cta"
            onClick={onOpenWorkspace}
          >
            {connected ? 'Go to workspace' : 'Enter workspace'}{' '}
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </nav>
      </header>

      <main>
        <section className="landing-hero" aria-labelledby="landing-main-title">
          <div className="landing-aurora landing-aurora-one" aria-hidden="true" />
          <div className="landing-aurora landing-aurora-two" aria-hidden="true" />
          <div className="landing-hero-grid" aria-hidden="true" />
          <div className="landing-hero-inner">
            <motion.div {...reveal(reduce, 12)} className="landing-eyebrow badge badge-outline">
              <span className="landing-eyebrow-dot" /> YOUR PRIVATE COMMUNICATION STUDIO
            </motion.div>
            <motion.h1 id="landing-main-title" {...reveal(reduce, 26)} className="landing-headline">
              Better words.
              <br />
              Stronger voice.
              <br />
              <GradientText
                colors={['#ee72aa', '#f3a6cd', '#a9a7ff', '#f069a9']}
                animationSpeed={6}
              >
                Unmistakably you.
              </GradientText>
            </motion.h1>
            <motion.p {...reveal(reduce, 24)} className="landing-lead">
              A focused space to record, practice, and become a more confident communicator. Build
              the habit of speaking clearly, one purposeful session at a time.
            </motion.p>
            <motion.div {...reveal(reduce, 26)} className="landing-hero-actions">
              <button
                type="button"
                className="btn btn-primary landing-hero-cta"
                onClick={onOpenWorkspace}
              >
                <Mic2 size={18} aria-hidden="true" /> Start practicing{' '}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn btn-outline landing-secondary-cta"
                onClick={seeFeatures}
              >
                Explore the experience <ChevronDown size={17} aria-hidden="true" />
              </button>
            </motion.div>
            <motion.div {...reveal(reduce, 12)} className="landing-trust-row">
              <ShieldCheck size={16} aria-hidden="true" />
              Private Drive storage
              <span aria-hidden="true">•</span>
              Consent-based AI feedback
              <span aria-hidden="true">•</span>
              Invite-only workspace
            </motion.div>
          </div>

          <motion.div
            {...reveal(reduce, 24)}
            className="landing-preview-shell"
            aria-label="Illustration of the Munnicato recording workspace"
          >
            <div className="landing-preview-chrome">
              <span className="landing-chrome-dots">
                <i />
                <i />
                <i />
              </span>
              <span>YOUR NEXT PRACTICE</span>
              <span className="badge badge-outline badge-xs">PREVIEW</span>
            </div>
            <div className="landing-preview-content">
              <div className="landing-preview-main">
                <div className="landing-preview-video">
                  <div className="landing-preview-halo" aria-hidden="true" />
                  <div className="landing-preview-icon">
                    <Mic2 size={32} />
                  </div>
                  <div className="landing-preview-time">
                    <span className="landing-live-dot" /> 00:02 / 05:00
                  </div>
                  <div className="landing-preview-wave" aria-hidden="true">
                    {Array.from({ length: 29 }, (_, i) => (
                      <i
                        key={i}
                        style={{
                          '--wave': ((i * 17 + 24) % 63) + 16,
                          '--delay': (i % 9) * -0.13 + 's',
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div className="landing-preview-footer">
                  <span>
                    <Headphones size={16} /> Articulation & delivery
                  </span>
                  <span className="landing-preview-ready">
                    <Check size={14} /> Practice ready
                  </span>
                </div>
              </div>
              <div className="landing-preview-side">
                <div className="landing-mini-card">
                  <span>
                    <Sparkles size={15} /> TODAY'S FOCUS
                  </span>
                  <strong>Speak with intention.</strong>
                  <p>Slow down. Pause. Make every word count.</p>
                </div>
                <div className="landing-mini-card">
                  <span>
                    <TrendingUp size={15} /> YOUR ROUTINE
                  </span>
                  <strong>5 mindful minutes.</strong>
                  <p>Small, deliberate practice that compounds.</p>
                </div>
              </div>
            </div>
          </motion.div>
          <div className="landing-scroll-cue" aria-hidden="true">
            THE JOURNEY STARTS WITH A SENTENCE <ChevronDown size={15} />
          </div>
        </section>

        <section className="landing-numbers" aria-label="What you can practice">
          {[
            { to: 2, suffix: '', caption: 'recording formats' },
            { to: 3, suffix: '', caption: 'daily vocabulary cards' },
            { to: 5, suffix: ' min', caption: 'focused session format' },
          ].map(({ to, suffix, caption }) => (
            <div className="landing-number" key={caption}>
              <div className="landing-number-value">
                <CountUp to={to} duration={1.3} suffix={suffix} />
              </div>
              <p>{caption}</p>
            </div>
          ))}
        </section>

        <section
          id="landing-features"
          className="landing-feature-section"
          aria-labelledby="landing-feature-title"
        >
          <motion.div {...reveal(reduce)} className="landing-section-heading">
            <span className="landing-kicker">
              <WandSparkles size={15} /> BUILT FOR THE WAY YOU GROW
            </span>
            <h2 id="landing-feature-title">
              A space to find <em>your voice.</em>
            </h2>
            <p>
              No noise. No performance pressure. Just practical tools for becoming a clearer, more
              deliberate speaker.
            </p>
          </motion.div>
          <div className="landing-feature-grid">
            {FEATURES.map(({ icon: Icon, overline, title, text, accent }, index) => (
              <motion.article
                {...reveal(reduce, 12)}
                transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : index * 0.06 }}
                key={overline}
                className={'landing-feature-card landing-accent-' + accent}
              >
                <span className="landing-feature-topline">
                  {overline}
                  <Icon size={21} aria-hidden="true" />
                </span>
                <span className="landing-feature-orb" aria-hidden="true">
                  <Icon size={45} strokeWidth={1.1} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="landing-final-cta">
          <motion.div {...reveal(reduce, 20)}>
            <span className="landing-kicker">
              <LockKeyhole size={15} /> YOUR PRACTICE STAYS YOURS
            </span>
            <h2>
              Make every conversation <em>count.</em>
            </h2>
            <p>Your next confident moment starts with a single recording.</p>
            <button
              type="button"
              className="btn btn-primary landing-hero-cta"
              onClick={onOpenWorkspace}
            >
              Open your studio <ArrowRight size={17} aria-hidden="true" />
            </button>
          </motion.div>
        </section>
      </main>
      <footer className="landing-footer">
        <Logo />
        <span>Practice with intention. Speak with confidence.</span>
        <span>© Munnicato</span>
      </footer>
    </div>
  );
}
