import {Reveal,MaskedText,ScaleReveal,ReversibleReveal,useLandingReveal} from './LandingMotion.jsx';
import React from 'react';

import { CheckCircle2 } from 'lucide-react';

export function useReveal() { return useLandingReveal('up'); }
export function SectionIntro({ overline, title, text, icon: Icon, className = 'ml-section-intro', id, ...props }) {
  return <div {...props} className={'muni-section-heading '+className}><Reveal className="ml-kicker">{Icon&&<Icon size={15} aria-hidden="true"/>}{overline}</Reveal><MaskedText as="h2" id={id} delay={.08}>{title}</MaskedText><Reveal as="p" delay={.16}>{text}</Reveal></div>;
}
export function ShowcaseFeature({
  overline,
  title,
  text,
  features,
  children,
  reverse = false,
  id,
  illustrationLabel,
}) {
  return (
    <section
      id={id}
      className={'ml-feature-row' + (reverse ? ' is-reverse' : '')}
      aria-label={overline}
    >
      <div className="ml-feature-copy">
        <Reveal as="span" className="ml-kicker">
          <span className="ml-kicker-line" />
          {overline}
        </Reveal>
        <MaskedText as="h2" delay={.08}>{title}</MaskedText>
        <Reveal as="p" delay={.16}>{text}</Reveal>
        <ul className="ml-feature-list">
          {features.map((point,i) => (
            <Reveal as="li" key={point} delay={.22+i*.07}>
              <CheckCircle2 size={16} aria-hidden="true" />
              {point}
            </Reveal>
          ))}
        </ul>
      </div>
      <Reveal kind={reverse?"left":"right"} delay={.22} className="ml-feature-visual" aria-label={illustrationLabel}>
        <ReversibleReveal>{children}</ReversibleReveal>
      </Reveal>
    </section>
  );
}
