// Íconos pequeños de eventos de partido (SVG propio; lucide no trae balón ni tarjetas).

export function BallIcon({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}>
      <circle cx="12" cy="12" r="10.5" fill="var(--surface)" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 7.2l4.3 3.1-1.6 5h-5.4l-1.6-5z" fill="currentColor" />
      <path
        d="M12 7.2V2.5M16.3 10.3l4.4-1.6M14.7 15.3l2.8 3.9M9.3 15.3l-2.8 3.9M7.7 10.3L3.3 8.7"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}

export function CardIcon({ color, size = 16, className }: { color: 'yellow' | 'red' | 'second'; size?: number; className?: string }) {
  const fill = color === 'yellow' ? '#F5C518' : '#D92D26';
  return (
    <svg width={size * 0.75} height={size} viewBox="0 0 12 16" aria-hidden className={className}>
      {color === 'second' && <rect x="3" y="0" width="9" height="13" rx="1.5" fill="#F5C518" />}
      <rect x={color === 'second' ? 0 : 1.5} y={color === 'second' ? 3 : 1.5} width="9" height="13" rx="1.5" fill={fill} />
    </svg>
  );
}

export function SubIcon({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className} fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 20V5M3.5 9.5L8 5l4.5 4.5" stroke="var(--win)" />
      <path d="M16 4v15M11.5 14.5L16 19l4.5-4.5" stroke="var(--loss)" />
    </svg>
  );
}
