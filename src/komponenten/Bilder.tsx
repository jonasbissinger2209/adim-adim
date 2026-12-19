// Illustrationen: Szenen (mit kleinen Animationen) und Wortbilder.
// In den JSON-Dateien wird ein Bild über seinen Namen angesprochen (z. B. "bild": "katze").
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { Figur, Katze } from './Figur'

const F = {
  tuerkis: '#0f8b8d',
  tuerkisHell: '#5fc4c4',
  terra: '#e07a5f',
  sand: '#f2cc8f',
  creme: '#fbf6ec',
  nacht: '#1d3557',
  salbei: '#81b29a',
  himmel: '#cfeef3',
  meer: '#3aa7c4',
}

/* ---------------- Szenen ---------------- */

function Skyline({ y = 150, farbe = '#a9d3d6' }: { y?: number; farbe?: string }) {
  return (
    <g fill={farbe}>
      <rect x="20" y={y - 20} width="50" height="20" />
      <path d={`M30 ${y - 20} Q45 ${y - 48} 60 ${y - 20} Z`} />
      <rect x="22" y={y - 62} width="4" height="42" />
      <path d={`M21 ${y - 62} L24 ${y - 72} L27 ${y - 62} Z`} />
      <rect x="64" y={y - 62} width="4" height="42" />
      <path d={`M63 ${y - 62} L66 ${y - 72} L69 ${y - 62} Z`} />
      <rect x="300" y={y - 26} width="70" height="26" />
      <path d={`M310 ${y - 26} Q335 ${y - 62} 360 ${y - 26} Z`} />
      <rect x="296" y={y - 76} width="5" height="50" />
      <path d={`M295 ${y - 76} L298.5 ${y - 88} L302 ${y - 76} Z`} />
      <rect x="370" y={y - 70} width="5" height="44" />
      <path d={`M369 ${y - 70} L372.5 ${y - 82} L376 ${y - 70} Z`} />
      <rect x="230" y={y - 40} width="16" height="40" />
      <path d={`M227 ${y - 40} L238 ${y - 58} L249 ${y - 40} Z`} />
    </g>
  )
}

function Wolke({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#ffffff" opacity="0.9">
      <ellipse cx="0" cy="0" rx="22" ry="10" />
      <ellipse cx="14" cy="-6" rx="14" ry="10" />
      <ellipse cx="-12" cy="-4" rx="11" ry="8" />
    </g>
  )
}

function Flugzeug({ farbe = '#ffffff' }: { farbe?: string }) {
  return (
    <g>
      <ellipse cx="0" cy="0" rx="34" ry="7" fill={farbe} stroke="#cbd5e1" />
      <path d="M-6 -2 L-22 -22 L-12 -22 L10 -2 Z" fill={F.terra} />
      <path d="M-6 2 L-18 16 L-10 16 L8 2 Z" fill={F.terra} />
      <path d="M-30 -2 L-38 -16 L-30 -16 L-22 -4 Z" fill={F.terra} />
      {[-14, -6, 2, 10, 18].map((x) => (
        <circle key={x} cx={x} cy="-1.5" r="1.6" fill={F.tuerkis} />
      ))}
      <path d="M30 -3 Q36 0 30 3 Z" fill={F.nacht} opacity="0.6" />
    </g>
  )
}

function SzeneFlughafen() {
  return (
    <svg viewBox="0 0 400 220" className="w-full h-auto" role="img" aria-label="Flughafen İstanbul">
      <defs>
        <linearGradient id="himmel1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe7f2" />
          <stop offset="1" stopColor="#fbf6ec" />
        </linearGradient>
      </defs>
      <rect width="400" height="220" fill="url(#himmel1)" />
      <circle cx="340" cy="44" r="20" fill="#f6c453" />
      <motion.g animate={{ x: [0, 30, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}>
        <Wolke x={80} y={40} />
        <Wolke x={230} y={28} s={0.8} />
      </motion.g>
      <Skyline y={150} />
      <rect x="0" y="150" width="400" height="70" fill="#e9dcc3" />
      <rect x="110" y="104" width="190" height="56" rx="6" fill="#ffffff" stroke="#d6cbb5" />
      <rect x="110" y="96" width="190" height="14" rx="4" fill={F.tuerkis} />
      <text x="205" y="106.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="#ffffff" letterSpacing="1">
        İSTANBUL HAVALİMANI
      </text>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect key={i} x={118 + i * 22.5} y="116" width="16" height="30" rx="2" fill="#bfe3ea" />
      ))}
      <rect x="0" y="180" width="400" height="6" fill="#d8c7a6" />
      {[20, 80, 140, 200, 260, 320, 380].map((x) => (
        <rect key={x} x={x} y="182" width="24" height="2" fill="#ffffff" />
      ))}
      <motion.g
        initial={{ x: -60, y: 60 }}
        animate={{ x: [-60, 460], y: [60, 10] }}
        transition={{ duration: 9, repeat: Infinity, repeatDelay: 1.5, ease: 'easeOut' }}
      >
        <g transform="rotate(-8)">
          <Flugzeug />
        </g>
      </motion.g>
      <g transform="translate(160 168) scale(0.5)">
        <PersonKlein farbe="#e07a5f" haar="#4a2c2a" lang />
      </g>
      <g transform="translate(190 168) scale(0.5)">
        <PersonKlein farbe="#81b29a" haar="#3d3d3d" />
      </g>
      <motion.g
        initial={{ x: 300 }}
        animate={{ x: [300, 240] }}
        transition={{ duration: 3, ease: 'easeOut' }}
      >
        <g transform="translate(0 168) scale(0.5)">
          <PersonKlein farbe="#3b82c4" haar="#e2b04a" koffer />
        </g>
      </motion.g>
    </svg>
  )
}

function PersonKlein({ farbe, haar, lang, koffer }: { farbe: string; haar: string; lang?: boolean; koffer?: boolean }) {
  return (
    <g>
      {lang && <path d="M-12 -62 Q-12 -80 0 -80 Q12 -80 12 -62 L13 -46 L-13 -46 Z" fill={haar} />}
      <rect x="-12" y="-46" width="24" height="34" rx="9" fill={farbe} />
      <rect x="-9" y="-14" width="7" height="24" rx="3" fill={F.nacht} />
      <rect x="2" y="-14" width="7" height="24" rx="3" fill={F.nacht} />
      <circle cx="0" cy="-58" r="11" fill="#e8b98f" />
      <path d="M-11 -60 Q-10 -72 0 -72 Q10 -72 11 -60 Q6 -66 0 -66 Q-6 -66 -11 -60 Z" fill={haar} />
      {koffer && (
        <g>
          <rect x="16" y="-24" width="20" height="30" rx="4" fill={F.terra} />
          <rect x="22" y="-30" width="8" height="7" rx="2" fill="none" stroke={F.nacht} strokeWidth="2" />
        </g>
      )}
    </g>
  )
}

function Haus({ x, farbe, dach }: { x: number; farbe: string; dach: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="0" y="70" width="62" height="80" fill={farbe} />
      <path d="M-6 72 L31 44 L68 72 Z" fill={dach} />
      {[0, 1].map((r) =>
        [0, 1].map((c) => <rect key={`${r}${c}`} x={10 + c * 26} y={82 + r * 26} width="16" height="18" rx="2" fill="#fbf6ec" stroke="#ffffff" />),
      )}
      <rect x="24" y="128" width="14" height="22" rx="2" fill={F.nacht} opacity="0.75" />
    </g>
  )
}

function Vapur() {
  return (
    <g>
      <path d="M-40 0 L40 0 L32 12 L-32 12 Z" fill="#ffffff" stroke="#cbd5e1" />
      <rect x="-28" y="-12" width="52" height="12" rx="2" fill="#ffffff" stroke="#cbd5e1" />
      {[-22, -12, -2, 8].map((x) => (
        <rect key={x} x={x} y="-9" width="7" height="6" rx="1" fill={F.tuerkisHell} />
      ))}
      <rect x="-4" y="-24" width="8" height="12" fill={F.nacht} />
      <rect x="-4" y="-24" width="8" height="3" fill={F.terra} />
    </g>
  )
}

function Wellen({ y, farbe = '#ffffff', dauer = 4 }: { y: number; farbe?: string; dauer?: number }) {
  const d = Array.from({ length: 12 }, (_, i) => `M${i * 40 - 20} ${y} q10 -5 20 0 q10 5 20 0`).join(' ')
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={farbe}
      strokeWidth="2"
      opacity="0.7"
      animate={{ x: [0, -40] }}
      transition={{ duration: dauer, repeat: Infinity, ease: 'linear' }}
    />
  )
}

function SzeneKadikoy() {
  return (
    <svg viewBox="0 0 400 220" className="w-full h-auto" role="img" aria-label="Häuser in Kadıköy am Meer">
      <rect width="400" height="220" fill={F.himmel} />
      <circle cx="60" cy="40" r="18" fill="#f6c453" />
      <motion.g animate={{ x: [0, -25, 0] }} transition={{ duration: 20, repeat: Infinity }}>
        <Wolke x={300} y={36} />
      </motion.g>
      <motion.path
        d="M0 0 q6 -6 12 0 q6 -6 12 0"
        fill="none"
        stroke={F.nacht}
        strokeWidth="2"
        initial={{ x: 120, y: 40 }}
        animate={{ x: [120, 220, 120], y: [40, 30, 40] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />
      <Haus x={30} farbe="#f2cc8f" dach={F.terra} />
      <Haus x={110} farbe="#e8a598" dach="#9b4d3a" />
      <Haus x={190} farbe="#a8d5ba" dach={F.tuerkis} />
      <Haus x={270} farbe="#f6e3b4" dach="#c26a4a" />
      <circle cx="360" cy="110" r="24" fill={F.salbei} />
      <rect x="356" y="120" width="8" height="30" fill="#8b5e3c" />
      <rect x="0" y="150" width="400" height="12" fill="#d8c7a6" />
      <g transform="translate(250 136) scale(0.32)">
        <Katze groesse={60} farbe="#ffffff" hintergrund="transparent" />
      </g>
      <rect x="0" y="162" width="400" height="58" fill={F.meer} />
      <Wellen y={178} />
      <Wellen y={200} dauer={6} />
      <motion.g initial={{ x: 420 }} animate={{ x: [420, -60] }} transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}>
        <g transform="translate(0 184)">
          <Vapur />
        </g>
      </motion.g>
    </svg>
  )
}

function SzeneZimmer() {
  return (
    <svg viewBox="0 0 400 220" className="w-full h-auto" role="img" aria-label="Lukas' neues Zimmer">
      <rect width="400" height="220" fill="#f7ead2" />
      <rect x="0" y="170" width="400" height="50" fill="#d9b98c" />
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${190 + i * 100} 30)`}>
          <rect x="0" y="0" width="80" height="80" rx="4" fill={F.himmel} />
          <rect x="0" y="48" width="80" height="32" fill={F.meer} />
          <g clipPath={`url(#fenster${i})`}>
            <Wellen y={60} />
            <Wellen y={72} dauer={5} />
          </g>
          <clipPath id={`fenster${i}`}>
            <rect x="0" y="0" width="80" height="80" />
          </clipPath>
          <rect x="0" y="40" width="80" height="8" fill="#f2cc8f" opacity="0.8" />
          <rect x="0" y="0" width="80" height="80" rx="4" fill="none" stroke="#ffffff" strokeWidth="6" />
          <rect x="38" y="0" width="4" height="80" fill="#ffffff" />
        </g>
      ))}
      <rect x="20" y="120" width="150" height="40" rx="8" fill="#ffffff" />
      <rect x="20" y="132" width="150" height="40" rx="8" fill={F.tuerkis} />
      <rect x="16" y="96" width="14" height="80" rx="4" fill="#8b5e3c" />
      <rect x="28" y="116" width="40" height="18" rx="8" fill="#ffffff" />
      <rect x="300" y="128" width="80" height="8" fill="#8b5e3c" />
      <rect x="306" y="136" width="6" height="40" fill="#8b5e3c" />
      <rect x="368" y="136" width="6" height="40" fill="#8b5e3c" />
      <rect x="310" y="110" width="30" height="8" fill={F.terra} />
      <rect x="312" y="102" width="26" height="8" fill={F.salbei} />
      <rect x="314" y="94" width="22" height="8" fill="#f6c453" />
      <g transform="translate(96 94)">
        <motion.path
          d="M28 26 Q46 20 42 4"
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="6"
          strokeLinecap="round"
          style={{ originX: '28px', originY: '26px' }}
          animate={{ rotate: [0, 18, 0] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        />
        <g transform="scale(0.55)">
          <Katze groesse={60} farbe="#ffffff" hintergrund="transparent" />
        </g>
      </g>
      <g transform="translate(220 140)">
        <motion.path
          d="M28 26 Q46 20 42 4"
          fill="none"
          stroke="#9aa3ad"
          strokeWidth="5"
          strokeLinecap="round"
          style={{ originX: '28px', originY: '26px' }}
          animate={{ rotate: [0, -16, 0] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />
        <g transform="scale(0.45)">
          <Katze groesse={60} farbe="#9aa3ad" hintergrund="transparent" />
        </g>
      </g>
    </svg>
  )
}


/* Tulpenförmiges Teeglas (ince belli bardak) auf Untertasse, mit Dampf. */
function Teeglas({ x, y, s = 1, dampf = true }: { x: number; y: number; s?: number; dampf?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {dampf && (
        <motion.path
          d="M0 -30 q-5 -7 0 -14 q5 -7 0 -14"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinecap="round"
          animate={{ opacity: [0, 0.9, 0], y: [4, -6, -14] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
      <ellipse cx="0" cy="2" rx="13" ry="3.5" fill="#d64545" />
      <path d="M-8 -26 Q-10 -18 -4 -12 Q-8 -4 -6 0 L6 0 Q8 -4 4 -12 Q10 -18 8 -26 Z" fill="#b5451b" opacity="0.92" />
      <path d="M-8 -26 L8 -26" stroke="#ffffff" strokeWidth="1.5" opacity="0.8" />
      <path d="M-5 -22 Q-6 -17 -2 -13" stroke="#ffffff" strokeWidth="1.2" fill="none" opacity="0.6" />
    </g>
  )
}

function SzeneBalkon() {
  return (
    <svg viewBox="0 0 400 220" className="w-full h-auto" role="img" aria-label="Abendtee auf dem Balkon mit Blick aufs Meer">
      <defs>
        <linearGradient id="abendhimmel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b6fa8" />
          <stop offset="0.55" stopColor="#f2a07b" />
          <stop offset="1" stopColor="#f6d39a" />
        </linearGradient>
      </defs>
      <rect width="400" height="220" fill="url(#abendhimmel)" />
      <motion.circle cx="175" cy="84" r="16" fill="#ffd27a" animate={{ cy: [82, 88, 82] }} transition={{ duration: 6, repeat: Infinity }} />
      <Skyline y={108} farbe="#7a6f9b" />
      <rect x="0" y="106" width="400" height="60" fill="#3d7fa8" />
      {[0, 1, 2, 3].map((i) => (
        <motion.rect
          key={i}
          x={160 + (i % 2) * 10}
          y={112 + i * 7}
          width={30 - i * 4}
          height="2.5"
          rx="1.25"
          fill="#ffd27a"
          animate={{ opacity: [0.3, 0.9, 0.3] }}
          transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
        />
      ))}
      <g clipPath="url(#balkonmeer)">
        <Wellen y={122} farbe="#ffe2b0" dauer={6} />
        <Wellen y={138} farbe="#ffe2b0" dauer={7} />
      </g>
      <clipPath id="balkonmeer">
        <rect x="0" y="106" width="400" height="60" />
      </clipPath>
      <motion.g initial={{ x: 60 }} animate={{ x: [60, 150, 60] }} transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}>
        <g transform="translate(0 116) scale(0.5)">
          <Vapur />
        </g>
      </motion.g>
      {/* Balkonboden und Geländer */}
      <rect x="0" y="166" width="400" height="54" fill="#c98f6b" />
      <rect x="0" y="140" width="400" height="5" fill="#ffffff" opacity="0.9" />
      {Array.from({ length: 21 }, (_, i) => (
        <rect key={i} x={i * 20 + 4} y="145" width="3" height="22" fill="#ffffff" opacity="0.75" />
      ))}
      {/* Blumentöpfe */}
      <g transform="translate(20 150)">
        <path d="M0 18 L4 0 L22 0 L26 18 Z" fill={F.terra} transform="translate(0 0)" />
        <circle cx="8" cy="-6" r="9" fill={F.salbei} />
        <circle cx="18" cy="-10" r="10" fill="#5e9c7c" />
        <circle cx="12" cy="-16" r="4" fill="#e85d75" />
        <circle cx="21" cy="-20" r="3.5" fill="#f6c453" />
      </g>
      {/* Tischchen mit Tee */}
      <rect x="140" y="170" width="120" height="8" rx="3" fill="#8b5e3c" />
      <rect x="150" y="178" width="6" height="34" fill="#8b5e3c" />
      <rect x="244" y="178" width="6" height="34" fill="#8b5e3c" />
      {/* Çaydanlık: Teekanne auf Kanne */}
      <g transform="translate(166 132)">
        <rect x="-14" y="18" width="28" height="20" rx="6" fill="#c0c7cf" />
        <rect x="-10" y="2" width="20" height="16" rx="5" fill="#dfe4ea" />
        <rect x="-3" y="-3" width="6" height="5" rx="2" fill="#9aa3ad" />
        <path d="M10 8 Q20 6 22 0" stroke="#dfe4ea" strokeWidth="3" fill="none" />
        <path d="M14 26 Q24 22 26 16" stroke="#c0c7cf" strokeWidth="3.5" fill="none" />
      </g>
      <Teeglas x={200} y={168} />
      <Teeglas x={226} y={168} s={0.9} />
      <Teeglas x={250} y={168} s={0.8} dampf={false} />
      {/* Kaffeetasse für Mehmet */}
      <g transform="translate(140 158)">
        <ellipse cx="0" cy="10" rx="9" ry="2.5" fill="#ffffff" />
        <path d="M-6 0 L6 0 L5 9 L-5 9 Z" fill="#ffffff" stroke="#e5e7eb" />
        <rect x="-6" y="0" width="12" height="2" fill="#4a2c1d" />
      </g>
      {/* Pamuk schläft auf dem Boden */}
      <g transform="translate(300 172)">
        <ellipse cx="20" cy="22" rx="24" ry="11" fill="#ffffff" />
        <circle cx="38" cy="16" r="9" fill="#ffffff" />
        <path d="M32 9 L34 3 L38 9 Z M40 9 L44 3 L45 10 Z" fill="#ffffff" />
        <path d="M35 17 q2 1.5 4 0 M40 17 q2 1.5 4 0" stroke={F.nacht} strokeWidth="1.2" fill="none" />
        <motion.g animate={{ scale: [1, 1.04, 1] }} transition={{ duration: 2.5, repeat: Infinity }} style={{ originX: '20px', originY: '22px' }}>
          <path d="M-2 24 Q-10 18 -4 12" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" fill="none" />
        </motion.g>
        <motion.text x="50" y="0" fontSize="11" fill={F.nacht} animate={{ opacity: [0, 1, 0], y: [0, -8, -14] }} transition={{ duration: 3, repeat: Infinity }}>
          z
        </motion.text>
      </g>
    </svg>
  )
}

const SZENEN: Record<string, () => ReactNode> = {
  flughafen: SzeneFlughafen,
  kadikoy: SzeneKadikoy,
  zimmer: SzeneZimmer,
  balkon: SzeneBalkon,
}

export function Szene({ name }: { name: string }) {
  const S = SZENEN[name]
  if (!S) return <div className="aspect-[400/220] w-full rounded-2xl bg-sand/40" />
  return <S />
}

/* ---------------- Wortbilder ---------------- */

const WORTBILDER: Record<string, ReactNode> = {
  tee: (
    <g transform="translate(50 74) scale(1.9)">
      <Teeglas x={0} y={0} />
    </g>
  ),
  kaffee: (
    <g>
      <motion.path
        d="M44 30 q-5 -7 0 -14 M56 30 q-5 -7 0 -14"
        stroke="#ffffff"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        animate={{ opacity: [0, 1, 0], y: [4, -4, -8] }}
        transition={{ duration: 2.4, repeat: Infinity }}
      />
      <ellipse cx="50" cy="78" rx="30" ry="7" fill="#ffffff" stroke="#e5e7eb" />
      <path d="M30 40 L70 40 L66 74 L34 74 Z" fill="#ffffff" stroke="#e5e7eb" />
      <path d="M30 46 L70 46 L69 52 L31 52 Z" fill={F.tuerkis} />
      <ellipse cx="50" cy="40" rx="20" ry="4" fill="#4a2c1d" />
      <path d="M69 48 Q82 50 78 60 Q74 66 67 64" stroke="#e5e7eb" strokeWidth="5" fill="none" />
    </g>
  ),
  zucker: (
    <g>
      {[
        [26, 52],
        [50, 52],
        [38, 30],
      ].map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width="24" height="24" rx="3" fill="#ffffff" stroke="#e5e7eb" strokeWidth="2" />
          <path d={`M${x} ${y} l6 -6 h24 l-6 6 Z`} fill="#f8fafc" stroke="#e5e7eb" strokeWidth="2" />
          <path d={`M${x + 24} ${y} l6 -6 v24 l-6 6 Z`} fill="#eef2f6" stroke="#e5e7eb" strokeWidth="2" />
        </g>
      ))}
    </g>
  ),
  wasser: (
    <g>
      <path d="M30 22 L70 22 L64 86 L36 86 Z" fill="#e8f6fb" stroke="#bfe3ee" strokeWidth="2.5" />
      <motion.path
        d="M33 46 Q42 42 50 46 T67 46 L64 86 L36 86 Z"
        fill={F.meer}
        opacity="0.8"
        animate={{ d: ['M33 46 Q42 42 50 46 T67 46 L64 86 L36 86 Z', 'M33 46 Q42 50 50 46 T67 46 L64 86 L36 86 Z', 'M33 46 Q42 42 50 46 T67 46 L64 86 L36 86 Z'] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
      <circle cx="44" cy="66" r="2.5" fill="#ffffff" opacity="0.7" />
      <circle cx="56" cy="74" r="2" fill="#ffffff" opacity="0.7" />
    </g>
  ),
  muede: (
    <g>
      <circle cx="46" cy="56" r="26" fill="#f1c27d" />
      <path d="M33 54 q5 4 10 0 M50 54 q5 4 10 0" stroke={F.nacht} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <ellipse cx="46" cy="68" rx="5" ry="6" fill={F.nacht} />
      <motion.g animate={{ opacity: [0, 1, 0], y: [6, -4, -10] }} transition={{ duration: 2.6, repeat: Infinity }}>
        <text x="68" y="34" fontSize="16" fontWeight="700" fill={F.tuerkis}>
          z
        </text>
        <text x="78" y="22" fontSize="12" fontWeight="700" fill={F.tuerkis}>
          z
        </text>
      </motion.g>
    </g>
  ),
  balkon: (
    <g>
      <rect x="10" y="12" width="80" height="44" rx="6" fill="#f2a07b" />
      <rect x="10" y="40" width="80" height="16" fill="#3d7fa8" />
      <circle cx="68" cy="36" r="7" fill="#ffd27a" />
      <rect x="10" y="56" width="80" height="30" fill="#c98f6b" />
      <rect x="10" y="50" width="80" height="4" fill="#ffffff" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={i} x={14 + i * 12} y="54" width="2.5" height="16" fill="#ffffff" />
      ))}
      <path d="M18 86 L21 74 L33 74 L36 86 Z" fill={F.terra} />
      <circle cx="27" cy="70" r="7" fill={F.salbei} />
    </g>
  ),
  winken: (
    <g>
      <motion.g style={{ originX: '50px', originY: '80px' }} animate={{ rotate: [-12, 12, -12] }} transition={{ duration: 1.2, repeat: Infinity }}>
        <rect x="38" y="36" width="24" height="44" rx="10" fill="#f1c27d" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={36 + i * 7.5} y={16 + (i === 0 || i === 3 ? 8 : 0)} width="7" height="28" rx="3.5" fill="#f1c27d" />
        ))}
        <rect x="56" y="48" width="18" height="8" rx="4" fill="#f1c27d" transform="rotate(-35 58 52)" />
      </motion.g>
    </g>
  ),
  flugzeug: (
    <g transform="translate(50 52) rotate(-20) scale(1.1)">
      <Flugzeug />
    </g>
  ),
  tuer: (
    <g>
      <rect x="26" y="14" width="48" height="74" rx="3" fill="#8b5e3c" />
      <path d="M30 18 L58 24 L58 84 L30 86 Z" fill="#c08457" />
      <circle cx="53" cy="54" r="2.5" fill="#f6c453" />
      <rect x="16" y="88" width="68" height="8" rx="3" fill={F.terra} />
    </g>
  ),
  herz: (
    <motion.path
      d="M50 84 C20 64 14 46 22 34 C30 22 46 24 50 36 C54 24 70 22 78 34 C86 46 80 64 50 84 Z"
      fill={F.terra}
      style={{ originX: '50px', originY: '54px' }}
      animate={{ scale: [1, 1.08, 1] }}
      transition={{ duration: 1, repeat: Infinity }}
    />
  ),
  stern: (
    <g>
      <motion.path
        d="M50 12 L60 38 L88 40 L66 58 L74 86 L50 70 L26 86 L34 58 L12 40 L40 38 Z"
        fill="#f6c453"
        style={{ originX: '50px', originY: '50px' }}
        animate={{ rotate: [0, 8, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
    </g>
  ),
  haus: (
    <g>
      <rect x="22" y="44" width="56" height="46" fill={F.sand} />
      <path d="M14 48 L50 16 L86 48 Z" fill={F.terra} />
      <rect x="30" y="54" width="14" height="14" rx="2" fill="#ffffff" />
      <rect x="56" y="54" width="14" height="14" rx="2" fill="#ffffff" />
      <rect x="43" y="70" width="14" height="20" rx="2" fill={F.nacht} />
    </g>
  ),
  koffer: (
    <g>
      <rect x="40" y="14" width="20" height="12" rx="4" fill="none" stroke={F.nacht} strokeWidth="5" />
      <rect x="20" y="24" width="60" height="64" rx="10" fill={F.terra} />
      <rect x="34" y="24" width="6" height="64" fill="#c4613f" />
      <rect x="60" y="24" width="6" height="64" fill="#c4613f" />
      <circle cx="30" cy="92" r="4" fill={F.nacht} />
      <circle cx="70" cy="92" r="4" fill={F.nacht} />
    </g>
  ),
  zimmer: (
    <g>
      <rect x="10" y="14" width="80" height="72" rx="6" fill="#f7ead2" />
      <rect x="54" y="22" width="28" height="26" rx="2" fill={F.himmel} stroke="#ffffff" strokeWidth="3" />
      <rect x="54" y="38" width="28" height="10" fill={F.meer} />
      <rect x="16" y="56" width="44" height="16" rx="4" fill={F.tuerkis} />
      <rect x="16" y="50" width="14" height="8" rx="3" fill="#ffffff" />
      <rect x="10" y="78" width="80" height="8" fill="#d9b98c" />
    </g>
  ),
  bett: (
    <g>
      <rect x="10" y="34" width="10" height="54" rx="3" fill="#8b5e3c" />
      <rect x="80" y="50" width="10" height="38" rx="3" fill="#8b5e3c" />
      <rect x="16" y="56" width="70" height="18" rx="4" fill="#ffffff" />
      <rect x="34" y="52" width="52" height="24" rx="6" fill={F.tuerkis} />
      <rect x="20" y="46" width="20" height="12" rx="5" fill="#ffffff" stroke="#e5e7eb" />
    </g>
  ),
  tisch: (
    <g>
      <rect x="12" y="40" width="76" height="10" rx="3" fill="#8b5e3c" />
      <rect x="18" y="50" width="7" height="38" fill="#8b5e3c" />
      <rect x="75" y="50" width="7" height="38" fill="#8b5e3c" />
      <path d="M42 40 L44 26 L56 26 L58 40 Z" fill={F.tuerkisHell} />
    </g>
  ),
  fenster: (
    <g>
      <rect x="18" y="14" width="64" height="72" rx="4" fill={F.himmel} />
      <rect x="18" y="56" width="64" height="30" fill={F.meer} />
      <rect x="18" y="14" width="64" height="72" rx="4" fill="none" stroke="#ffffff" strokeWidth="6" />
      <rect x="47" y="14" width="6" height="72" fill="#ffffff" />
      <rect x="18" y="47" width="64" height="6" fill="#ffffff" />
      <rect x="12" y="84" width="76" height="6" rx="2" fill="#d9b98c" />
    </g>
  ),
  meer: (
    <g>
      <rect x="6" y="10" width="88" height="80" rx="12" fill={F.himmel} />
      <circle cx="72" cy="30" r="9" fill="#f6c453" />
      <rect x="6" y="50" width="88" height="40" rx="0" fill={F.meer} />
      <clipPath id="meerclip">
        <rect x="6" y="10" width="88" height="80" rx="12" />
      </clipPath>
      <g clipPath="url(#meerclip)">
        <Wellen y={62} />
        <Wellen y={76} dauer={5} />
      </g>
    </g>
  ),
  buch: (
    <g>
      <rect x="18" y="60" width="64" height="14" rx="2" fill={F.terra} />
      <rect x="22" y="46" width="56" height="14" rx="2" fill={F.salbei} />
      <rect x="26" y="32" width="48" height="14" rx="2" fill="#f6c453" />
      <rect x="18" y="74" width="64" height="12" rx="2" fill={F.tuerkis} />
      <rect x="22" y="78" width="40" height="2" fill="#ffffff" opacity="0.7" />
    </g>
  ),
}

const FIGUR_BILDER: Record<string, string> = { oma: 'fatma', kind: 'can', mutter: 'ayse' }

export function Wortbild({ name, groesse = 96, text }: { name?: string; groesse?: number; text?: string }) {
  if (name === 'katze') return <Katze groesse={groesse} />
  if (name && FIGUR_BILDER[name]) return <Figur id={FIGUR_BILDER[name]} groesse={groesse} />
  const inhalt = name ? WORTBILDER[name] : undefined
  return (
    <svg viewBox="0 0 100 100" width={groesse} height={groesse} aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill="#f3ead8" />
      {inhalt ?? (
        <text x="50" y="62" textAnchor="middle" fontSize="38" fontWeight="700" fill={F.tuerkis}>
          {(text ?? '?').slice(0, 1).toLocaleUpperCase('tr-TR')}
        </text>
      )}
    </svg>
  )
}
