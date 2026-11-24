import { useEffect } from 'react';

export default function useLandingAnimationBudget(root, bodyReady) {
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const nodes = Array.from(
      element.querySelectorAll(
        '.ml-hero, .ml-skill-marquee, .ml-overview, .ml-pipeline-section, .ml-transform-section, .ml-feature-row, .ml-final-call',
      ),
    );
    const visible = new Set();
    const apply = (node) => {
      if (document.hidden || !visible.has(node)) node.setAttribute('data-animation-paused', '');
      else node.removeAttribute('data-animation-paused');
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
          apply(entry.target);
        }
      },
      { rootMargin: '80px 0px' },
    );
    const onVisibility = () => nodes.forEach(apply);
    nodes.forEach((node) => observer.observe(node));
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      nodes.forEach((node) => node.removeAttribute('data-animation-paused'));
    };
  }, [root, bodyReady]);
}
