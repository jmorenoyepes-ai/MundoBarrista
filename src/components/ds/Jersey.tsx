import { useId, type CSSProperties } from 'react';
import type { Team } from '@/types/football';
import { crestSrc } from '@/lib/crests';
import { kitOf, type Kit } from '@/lib/kits';
import s from './jersey.module.css';

// Silueta de camiseta (viewBox 200×210)
const SHIRT =
  'M64 18 C78 30 122 30 136 18 L170 30 L198 74 L168 94 L156 82 L156 196 C120 205 80 205 44 196 L44 82 L32 94 L2 74 L30 30 Z';
const BODY = 'M50 24 L64 18 C78 30 122 30 136 18 L150 24 L156 82 L156 196 C120 205 80 205 44 196 L44 82 Z';
const COLLAR_FRONT = 'M64 18 C78 34 122 34 136 18 L127 15 C114 27 86 27 73 15 Z';
const COLLAR_BACK = 'M64 18 C80 25 120 25 136 18 L127 15 C112 21 88 21 73 15 Z';

function Shirt({ kit, uid, side, children }: { kit: Kit; uid: string; side: 'front' | 'back'; children?: React.ReactNode }) {
  const clip = `${uid}-${side}-clip`;
  const bodyClip = `${uid}-${side}-body`;
  const shade = `${uid}-${side}-shade`;
  const checks = `${uid}-${side}-checks`;
  return (
    <svg viewBox="0 0 200 210" aria-hidden>
      <defs>
        <clipPath id={clip}>
          <path d={SHIRT} />
        </clipPath>
        <clipPath id={bodyClip}>
          <path d={BODY} />
        </clipPath>
        {/* Volumen: costados en sombra, centro con luz */}
        <linearGradient id={shade} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".32" />
          <stop offset=".22" stopColor="#000" stopOpacity=".06" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".14" />
          <stop offset=".78" stopColor="#000" stopOpacity=".06" />
          <stop offset="1" stopColor="#000" stopOpacity=".34" />
        </linearGradient>
        {kit.checks && (
          <pattern id={checks} width="24" height="24" patternUnits="userSpaceOnUse">
            <rect width="12" height="12" fill={kit.checks} />
            <rect x="12" y="12" width="12" height="12" fill={kit.checks} />
          </pattern>
        )}
      </defs>
      <path d={SHIRT} fill={kit.sleeves} />
      <path d={BODY} fill={kit.body} />
      {kit.stripes && (
        <g clipPath={`url(#${bodyClip})`} fill={kit.stripes}>
          {[50, 82, 114, 146].map((x) => (
            <rect key={x} x={x} y="0" width="16" height="210" />
          ))}
        </g>
      )}
      {kit.checks && <path d={BODY} fill={`url(#${checks})`} />}
      {kit.band && (
        <g clipPath={`url(#${bodyClip})`}>
          <rect x="0" y="78" width="200" height="30" fill={kit.trim} />
          <rect x="0" y="82" width="200" height="22" fill={kit.band} />
        </g>
      )}
      {/* Puños */}
      <path d="M2 74 L32 94 M198 74 L168 94" stroke={kit.trim} strokeWidth="8" />
      <path d={side === 'front' ? COLLAR_FRONT : COLLAR_BACK} fill={kit.trim} />
      <g clipPath={`url(#${clip})`}>
        <rect width="200" height="210" fill={`url(#${shade})`} />
        {/* Pliegues suaves de la tela */}
        <path d="M70 60 C76 110 72 150 78 198" stroke="#000" strokeOpacity=".08" strokeWidth="6" fill="none" />
        <path d="M128 70 C124 120 130 160 124 198" stroke="#fff" strokeOpacity=".08" strokeWidth="6" fill="none" />
      </g>
      {children}
    </svg>
  );
}

/** Camiseta plana y pequeña con el número al frente (alineaciones en la cancha). */
export function MiniJersey({ team, number, className }: { team: Team; number: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const kit = kitOf(team);
  return (
    <span className={className}>
      <Shirt kit={kit} uid={uid} side="back">
        <text
          x="100"
          y="160"
          fontSize="92"
          textAnchor="middle"
          fill={kit.number}
          // Sobre rayas o cuadros el número lleva un borde grueso del color base, como los dorsales reales
          stroke={kit.stripes || kit.checks ? kit.body : 'rgba(0,0,0,.45)'}
          strokeWidth={kit.stripes || kit.checks ? 14 : 3}
          strokeLinejoin="round"
          paintOrder="stroke"
          style={{ fontFamily: 'var(--font-display), Arial Narrow, sans-serif', fontWeight: 900 }}
        >
          {number}
        </text>
      </Shirt>
    </span>
  );
}

/**
 * Camiseta 3D.
 * - pose "goal": la del goleador (sube, flota y gira para mostrar apellido y número).
 * - pose "showcase": vitrina del club; se balancea mostrando el frente y, con el mouse encima, gira a la espalda.
 */
export function Jersey({
  team,
  number,
  name,
  width,
  pose = 'goal',
}: {
  team: Team;
  number?: number;
  name: string;
  width?: number;
  pose?: 'goal' | 'showcase';
}) {
  const uid = useId().replace(/:/g, '');
  const kit = kitOf(team);
  const crest = crestSrc(team);
  const surname = pose === 'showcase' ? name.trim().toUpperCase() : name.trim().split(/\s+/).pop()!.toUpperCase();
  return (
    <div
      className={pose === 'showcase' ? `${s.stage} ${s.showcase}` : s.stage}
      style={width ? ({ '--jersey-w': `${width}px` } as CSSProperties) : undefined}
    >
      <div className={s.rise}>
        <div className={s.float}>
          <div className={s.spin}>
          <div className={s.turn}>
            <div className={s.face}>
              <Shirt kit={kit} uid={uid} side="front">
                {crest && <image href={crest} x="112" y="44" width="26" height="26" preserveAspectRatio="xMidYMid meet" />}
              </Shirt>
            </div>
            <div className={`${s.face} ${s.back}`}>
              <Shirt kit={kit} uid={uid} side="back">
                <g
                  fill={kit.number}
                  stroke="rgba(0,0,0,.45)"
                  strokeWidth="1.5"
                  paintOrder="stroke"
                  textAnchor="middle"
                  style={{ fontFamily: 'var(--font-display), Arial Narrow, sans-serif', fontWeight: 900 }}
                >
                  <text x="100" y="68" fontSize="24" letterSpacing="1" textLength={surname.length > 8 ? 104 : undefined} lengthAdjust="spacingAndGlyphs">
                    {surname}
                  </text>
                  {number != null && (
                    <text x="100" y="174" fontSize="100" strokeWidth="3">
                      {number}
                    </text>
                  )}
                </g>
              </Shirt>
            </div>
          </div>
          </div>
        </div>
        <div className={s.shadow} />
      </div>
    </div>
  );
}
