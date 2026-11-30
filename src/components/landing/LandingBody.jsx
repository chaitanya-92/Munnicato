import MovementGuide from '../../features/coaching/MovementGuide.jsx';
import React, { memo, useEffect } from 'react';
import {Reveal,MaskedText,ScaleReveal} from './LandingMotion.jsx';
import { ArrowRight, AudioLines, Mic2, PanelTop, ChevronDown } from 'lucide-react';
import MagicBentoGrid from './MagicBentoGrid.jsx';
import CommunicationFlow from './CommunicationFlow.jsx';
import CommunicationLogoLoop from './CommunicationLogoLoop.jsx';
import SpeakingPipeline from './SpeakingPipeline.jsx';
import MagicPracticeTransform from './MagicPracticeTransform.jsx';
import SpeakingParallaxPills from './SpeakingParallaxPills.jsx';
import VoicePill from './VoicePill.jsx';
import { InstrumentDial, ParticleChart, SimpleGraph } from './DataMediaBasics.jsx';
import { WaveformPlayer } from './DataMediaScenes.jsx';
import { highlights, questions } from '../../config/landingContent.js';
import { useReveal, SectionIntro, ShowcaseFeature } from './LandingSections.jsx';

function LandingBody({ connected, onOpenWorkspace, onOpenVoice, openDestination, onReady }) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return (
    <>
      <CommunicationFlow />
      <CommunicationLogoLoop />

      <section id="landing-features" className="ml-overview">
        <div>
          <SectionIntro
            overline="THE PLATFORM"
            icon={AudioLines}
            title={
              <>
                A complete academy for <em>better conversations.</em>
              </>
            }
            text="Start in Overview, follow your personalized journey, explore language and delivery skills, and practise techniques from inspiring speakers. Your saved recordings and insights connect the experience."
          />
        </div>
        <ScaleReveal delay={.24}><MagicBentoGrid items={highlights} onOpenDestination={openDestination} /></ScaleReveal>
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
            'Audio and video originals saved in your own Google Drive',
            'Required transcription with clear consent and text-based coaching',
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
            'Customizable daily goals for speaking and learning',
            'Progress from your own saved recordings',
            'Focused coaching for your next practice',
            '20 curated speaking inspirations with original practice drills',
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
            'Animated body-language and presentation lessons',
            'Storytelling, listening and questioning exercises',
          ]}
          illustrationLabel="Interactive storytelling skill pills: select a skill to discover an exercise"
        >
          <SpeakingParallaxPills onOpenWorkspace={onOpenWorkspace} />
        </ShowcaseFeature>
        <ShowcaseFeature reverse overline="04 / BODY LANGUAGE & PRESENTATION" title={<>Learn the movement. <em>Make it natural.</em></>} text="Observe a guided illustration, rehearse for five minutes and review your own delivery. Learn comfortable gestures, posture and structured presentations." features={['24 body-language and presentation lesson guides','Learn, practice and review in a consistent workspace','Google English reference speech in supported browsers, with preferences in Settings']} illustrationLabel="Illustrative animated open-hand gesture lesson">
          <MovementGuide lessonId="body-hands" />
          <div className="muni-action-group ml-showcase-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={()=>openDestination('body-language')}>Explore Body Language <ArrowRight size={15}/></button>
          <button type="button" className="btn btn-outline btn-sm" onClick={()=>openDestination('presentations')}>Explore Presentation Skills <ArrowRight size={15}/></button>
          </div>
        </ShowcaseFeature>
      </div>

      <section id="landing-faq" className="ml-faq" aria-labelledby="ml-faq-title">
        <div>
          <Reveal as="span" className="ml-kicker">
            <PanelTop size={15} /> GOOD TO KNOW
          </Reveal>
          <MaskedText as="h2" id="ml-faq-title" delay={.08}>
            Questions before <em>you begin?</em>
          </MaskedText>
          <Reveal as="p" delay={.16}>Here's what using Munnicato looks like.</Reveal>
        </div>
        <div className="ml-faq-reserved">
          {[0,1].map(column=><div className="ml-faq-column" key={column}>
            <div className="ml-faq-measure" aria-hidden="true" inert>{questions.filter((_,i)=>i%2===column).map(({q})=><div key={q} className="ml-faq-item"><div className="ml-faq-question">{q}<ChevronDown size={17}/></div></div>)}<div className="ml-faq-answer-budget">{questions.filter((_,i)=>i%2===column).map(({q,a})=><div className="ml-faq-answer" key={q}>{a}</div>)}</div></div>
            <div className="ml-faq-items">{questions.filter((_,i)=>i%2===column).map(({q,a},i)=><Reveal key={q} as="details" delay={.12+i*.05} name="munnicato-faq" className="ml-faq-item"><summary className="ml-faq-question">{q}<ChevronDown size={17} aria-hidden="true"/></summary><div className="ml-faq-answer">{a}</div></Reveal>)}</div>
          </div>)}
        </div>
      </section>

      <section className="ml-final-call">
        <div>
          <Reveal as="span" className="ml-kicker">
            <Mic2 size={15} /> THE NEXT CONVERSATION IS YOURS
          </Reveal>
          <MaskedText as="h2" delay={.08}>
            Ready to make your <em>voice count?</em>
          </MaskedText>
          <Reveal as="p" delay={.16}>Your first session doesn't need to be perfect. It just needs to begin.</Reveal>
          <Reveal as="button" delay={.24} type="button" className="btn btn-primary ml-btn-main" onClick={onOpenWorkspace}>
            {connected ? 'Go to your studio' : 'Enter Munnicato'} <ArrowRight size={18} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
export default memo(LandingBody);
