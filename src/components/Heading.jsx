import React from 'react';
import SectionHeading from './ui/SectionHeading.jsx';

export default function Heading({ small, title, detail }) {
  return <SectionHeading level="h1" className="mb-4" eyebrow={small} title={title} description={detail}
    eyebrowClassName="muni-page-kicker mb-1" titleClassName="muni-page-heading" descriptionClassName="muni-page-description mt-1"/>;
}
