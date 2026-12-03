import { Heart } from 'lucide-react';

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`brand ${compact ? 'brand--compact' : ''}`} aria-label="MaaSaathi">
      <span className="brand__mark" aria-hidden="true">
        <svg viewBox="0 0 42 42" role="presentation">
          <path d="M21 34.5C16.2 30.9 7 25.3 7 16.4 7 11.5 10.2 8 14.3 8c2.9 0 5.2 1.6 6.7 4 1.5-2.4 3.8-4 6.7-4C31.8 8 35 11.5 35 16.4c0 8.9-9.2 14.5-14 18.1Z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"/>
          <path d="M11.3 20.5c3.8-1.6 7.1-.8 9.7 2.5 2.4-3.1 5.7-4 9.7-2.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          <path d="M21 13.5c-1.5 1.8-1.5 4.3 0 6.1 1.5-1.8 1.5-4.3 0-6.1Z" fill="currentColor"/>
        </svg>
      </span>
      {!compact && <span className="brand__name">MaaSaathi</span>}
    </span>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <div className="eyebrow"><Heart size={13} strokeWidth={2.3} aria-hidden="true" />{children}</div>;
}
