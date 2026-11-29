import React from 'react';

/** Shared heading structure; feature-specific typography remains in the caller. */
export default function SectionHeading({
  as: Tag = 'div', level = 'h2', id, eyebrow, title, description, actions,
  className = '', eyebrowClassName = 'muni-page-kicker', titleClassName = '',
  descriptionClassName = '', ...props
}) {
  const HeadingTag = level;
  return <Tag {...props} className={'muni-section-heading '+className}>
    {eyebrow && <div className={eyebrowClassName}>{eyebrow}</div>}
    <HeadingTag id={id} className={titleClassName || undefined}>{title}</HeadingTag>
    {description && <p className={descriptionClassName || undefined}>{description}</p>}
    {actions}
  </Tag>;
}
