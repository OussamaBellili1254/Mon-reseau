import React from 'react';

export function SectionHeading({ eyebrow, title, description, align = 'center', className = '' }: { eyebrow?: string; title: string; description?: string; align?: 'center' | 'left'; className?: string }) {
  return <div className={`section-heading section-heading--${align} ${className}`}>{eyebrow && <span className="eyebrow"><span />{eyebrow}</span>}<h2>{title}</h2>{description && <p>{description}</p>}</div>;
}
