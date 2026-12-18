import { useState } from 'react';

export function BrandLogo({ inverse = false, compact = false, tagline = false, logoUrl = '', className = '' }: { inverse?: boolean; compact?: boolean; tagline?: boolean; logoUrl?: string; className?: string }) {
  const textColor = inverse ? '#fff' : '#022b60';
  const [logoFailed, setLogoFailed] = useState(false);
  return (
    <span className={`brand-lockup ${compact ? 'brand-lockup--compact' : ''} ${className}`} aria-label="MON RÉSEAU — Agence immobilière">
      {logoUrl && !logoFailed ? <img className="brand-mark brand-mark--custom" src={logoUrl} alt="" onError={() => setLogoFailed(true)} /> : <svg className="brand-mark" viewBox="0 0 56 56" role="img" aria-hidden="true">
        <path d="M8 26.4 28 9l20 17.4v19.3H8V26.4Z" fill="none" stroke="#f97d1b" strokeWidth="3.1" strokeLinejoin="round" />
        <path d="M20 45.7V30.5h16v15.2M8 26.4h8.1M39.9 26.4H48" fill="none" stroke={textColor} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="8" cy="26.4" r="3.3" fill="#f97d1b" /><circle cx="48" cy="26.4" r="3.3" fill="#f97d1b" />
        <circle cx="28" cy="9" r="3.2" fill="#f97d1b" />
      </svg>}
      <span className="brand-copy">
        <strong style={{ color: textColor }}>MON <em>RÉSEAU</em></strong>
        {tagline && <small>AGENCE IMMOBILIÈRE</small>}
      </span>
    </span>
  );
}
