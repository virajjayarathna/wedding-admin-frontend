import Image from 'next/image';
import type { WelcomeTemplate } from '../schema';

/**
 * Still of each template's opening screen, drawn at phone size (440 wide,
 * full 956 tall — the status bar floats over it) from the form's current,
 * unsaved values. It is a poster, not a copy of the guest page: same layout,
 * copy and artwork, no motion. "Play live" shows the real thing.
 *
 * Colours come from the theme variables the phone frame sets (themeStyle in
 * src/lib/theme.ts): --gold, --seal, --envelope-paper, --bg-ivory and the
 * three font stacks.
 */
export interface PosterContent {
  guestName: string;
  names: [string, string];
  monogram: string;
}

const caps: React.CSSProperties = {
  fontFamily: 'var(--font-sans)',
  fontSize: 12,
  letterSpacing: '0.32em',
  textTransform: 'uppercase',
};

export function TemplatePoster({ template, content }: { template: WelcomeTemplate; content: PosterContent }) {
  switch (template) {
    case 'garden':
      return <GardenPoster {...content} />;
    case 'heirloom':
      return <HeirloomPoster {...content} />;
    case 'pavilion':
      return <PavilionPoster {...content} />;
    case 'crimson':
      return <CrimsonPoster {...content} />;
    case 'lantern':
      return <LanternPoster {...content} />;
    case 'snowglobe':
      return <SnowglobePoster {...content} />;
    case 'enchanted':
      return <EnchantedPoster {...content} />;
    case 'silk':
      return <SilkPoster {...content} />;
    default:
      return <EnvelopePoster {...content} />;
  }
}

function Fill({ background, children }: { background: string; children: React.ReactNode }) {
  return (
    <div className="relative size-full overflow-hidden" style={{ background }}>
      {children}
    </div>
  );
}

/* ── Template 1 ─────────────────────────────────────────────────────────── */

function EnvelopePoster({ guestName, monogram }: PosterContent) {
  return (
    <Fill background="var(--bg-ivory)">
      <div className="absolute inset-x-0 top-[150px] px-10 text-center" style={{ color: 'var(--charcoal)' }}>
        <div className="mx-auto w-[300px] border-t pt-6" style={{ borderColor: 'color-mix(in srgb, var(--gold) 60%, transparent)' }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: 18, color: 'var(--earth-brown)' }}>A special invitation for</p>
          <p className="mt-2 [overflow-wrap:anywhere]" style={{ fontFamily: 'var(--font-serif)', fontSize: guestName.length > 22 ? 34 : 42, lineHeight: 1.05 }}>
            {guestName}
          </p>
        </div>
      </div>
      <svg viewBox="0 0 340 230" className="absolute top-[440px] left-1/2 w-[340px] -translate-x-1/2" aria-hidden="true">
        <defs>
          <filter id="ps-env-shadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodOpacity="0.14" />
          </filter>
        </defs>
        <g filter="url(#ps-env-shadow)">
          <rect x="10" y="10" width="320" height="200" rx="6" style={{ fill: 'var(--envelope-paper)' }} />
        </g>
        <path d="M10 210 L150 112 M330 210 L190 112" stroke="rgba(0,0,0,0.12)" strokeWidth="1.2" fill="none" />
        <path d="M10 14 L170 128 L330 14" style={{ fill: 'var(--envelope-paper)' }} stroke="rgba(0,0,0,0.16)" strokeWidth="1.2" />
        <circle cx="170" cy="124" r="30" style={{ fill: 'var(--seal)' }} />
        <circle cx="170" cy="124" r="21" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
        <text x="170" y="132" textAnchor="middle" fontSize="22" fill="rgba(255,255,255,0.85)" style={{ fontFamily: 'var(--font-serif)' }}>
          {monogram}
        </text>
      </svg>
      <p className="absolute inset-x-0 bottom-[110px] text-center" style={{ ...caps, color: 'var(--earth-brown)' }}>
        Tap to open
      </p>
    </Fill>
  );
}

/* ── Template 2 ─────────────────────────────────────────────────────────── */

function GardenPoster({ guestName, names }: PosterContent) {
  return (
    <Fill background="#f4efe4">
      <Image src="/templates/posters/garden.webp" alt="" fill sizes="440px" className="object-cover object-[50%_40%]" priority />
      <div className="absolute inset-x-0 bottom-0 h-[520px]" style={{ background: 'linear-gradient(to top, rgba(20,24,16,0.82), rgba(20,24,16,0.35) 55%, transparent)' }} />
      <div className="absolute inset-x-0 bottom-[118px] px-8 text-center text-white">
        <p style={{ ...caps, color: 'rgba(255,255,255,0.8)' }}>A special invitation for</p>
        <p className="mt-2 [overflow-wrap:anywhere]" style={{ fontFamily: 'var(--font-serif)', fontSize: guestName.length > 22 ? 26 : 32, lineHeight: 1.15 }}>
          {guestName}
        </p>
        <p className="mt-7" style={{ fontFamily: 'var(--font-serif)', fontSize: 30 }}>
          {names[0]} <span style={{ fontStyle: 'italic', fontSize: 18, opacity: 0.85 }}>&amp;</span> {names[1]}
        </p>
        <span
          className="mt-7 inline-flex h-12 items-center rounded-full px-8"
          style={{ ...caps, fontSize: 12, color: '#fff', border: '1px solid rgba(255,255,255,0.55)', background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(6px)' }}
        >
          Open invitation
        </span>
      </div>
    </Fill>
  );
}

/* ── Template 3 ─────────────────────────────────────────────────────────── */

function GoldDefs({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#f3e3b3" />
      <stop offset="0.5" style={{ stopColor: 'var(--gold)' }} />
      <stop offset="1" stopColor="#8a6a22" />
    </linearGradient>
  );
}

function DearGuest({ guestName, prompt, color, top }: { guestName: string; prompt: string; color: string; top: number }) {
  return (
    <div className="absolute inset-x-0 px-10 text-center" style={{ top }}>
      <p
        className="[overflow-wrap:anywhere]"
        style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: guestName.length > 24 ? 26 : 31, lineHeight: 1.25, color }}
      >
        Dear {guestName}
      </p>
      <p className="mt-4" style={{ ...caps, fontSize: 11.5, color: 'color-mix(in srgb, var(--charcoal) 62%, transparent)' }}>
        {prompt}
      </p>
    </div>
  );
}

function HeirloomPoster({ guestName }: PosterContent) {
  const lobes = Array.from({ length: 12 }, (_, i) => (i * 30 * Math.PI) / 180);
  return (
    <Fill background="#f5e6dc">
      <svg viewBox="0 0 440 956" className="absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <GoldDefs id="ps-hl-gold" />
        </defs>
        <path d="M0 0 H440 V360 L220 450 L0 360 Z" fill="#f9eee6" />
        <path d="M0 360 L220 450 L440 360" fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth="1.4" />
        {lobes.map((a) => (
          <circle key={a} cx={220 + 52 * Math.cos(a)} cy={450 + 52 * Math.sin(a)} r="17" fill="url(#ps-hl-gold)" />
        ))}
        <circle cx="220" cy="450" r="54" fill="#fbf6ea" stroke="url(#ps-hl-gold)" strokeWidth="3" />
        <path
          d="M220 438 C 215 427, 196 429, 196 444 C 196 456, 209 465, 220 474 C 231 465, 244 456, 244 444 C 244 429, 225 427, 220 438 Z"
          fill="url(#ps-hl-gold)"
        />
      </svg>
      <DearGuest guestName={guestName} prompt="Tap the seal to open" color="color-mix(in srgb, var(--gold) 70%, #5a4210)" top={560} />
    </Fill>
  );
}

/* ── Template 4 ─────────────────────────────────────────────────────────── */

function PavilionPoster({ guestName, names }: PosterContent) {
  const petals = Array.from({ length: 16 }, (_, i) => i * 22.5);
  return (
    <Fill background="#efe6d6">
      <svg viewBox="0 0 440 956" className="absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <GoldDefs id="ps-pv-gold" />
        </defs>
        <rect x="16" y="70" width="203" height="840" fill="#fbf8f1" />
        <rect x="221" y="70" width="203" height="840" fill="#fbf8f1" />
        <rect x="28" y="82" width="384" height="816" fill="none" style={{ stroke: 'var(--gold)' }} strokeWidth="1" />
        <rect x="34" y="88" width="372" height="804" fill="none" style={{ stroke: 'var(--gold)' }} strokeOpacity="0.4" strokeWidth="0.8" />
        <line x1="220" y1="70" x2="220" y2="910" stroke="url(#ps-pv-gold)" strokeWidth="1.6" />
        <g transform="translate(220 540)">
          {petals.map((deg) => (
            <path key={deg} d="M0 -50 C -10 -42, -10 -32, 0 -24 C 10 -32, 10 -42, 0 -50 Z" transform={`rotate(${deg})`} fill="url(#ps-pv-gold)" />
          ))}
          <circle r="30" fill="url(#ps-pv-gold)" />
          <circle r="26" fill="#fbf6ea" />
          <path d="M0 -14 C -6 -6, -6 2, 0 10 C 6 2, 6 -6, 0 -14 Z M0 10 C -10 8, -15 2, -16 -4 C -9 -3, -4 2, 0 10 Z M0 10 C 10 8, 15 2, 16 -4 C 9 -3, 4 2, 0 10 Z" fill="url(#ps-pv-gold)" />
        </g>
      </svg>
      <div className="absolute inset-x-0 top-[150px] px-12 text-center" style={{ color: 'var(--charcoal)' }}>
        <p style={{ ...caps, fontSize: 11 }}>Together with our families</p>
        <p className="mt-5 [overflow-wrap:anywhere]" style={{ fontFamily: 'var(--font-script)', fontSize: 50, lineHeight: 1, color: 'color-mix(in srgb, var(--gold) 75%, #4a3510)' }}>
          {names[0]}
        </p>
        <p style={{ fontFamily: 'var(--font-script)', fontSize: 36, lineHeight: 1.1, color: 'color-mix(in srgb, var(--gold) 75%, #4a3510)' }}>&amp;</p>
        <p className="[overflow-wrap:anywhere]" style={{ fontFamily: 'var(--font-script)', fontSize: 50, lineHeight: 1, color: 'color-mix(in srgb, var(--gold) 75%, #4a3510)' }}>
          {names[1]}
        </p>
        <p className="mt-5" style={{ ...caps, fontSize: 11 }}>You are invited</p>
      </div>
      <DearGuest guestName={guestName} prompt="Tap the medallion to open" color="var(--charcoal)" top={640} />
    </Fill>
  );
}

/* ── Template 5 ─────────────────────────────────────────────────────────── */

function CrimsonPoster({ guestName }: PosterContent) {
  const petals: Array<[number, number, number, number]> = [
    [62, 150, -30, 1],
    [372, 210, 25, 0.8],
    [96, 760, 50, 0.9],
    [356, 820, -20, 1.1],
    [300, 120, 70, 0.7],
    [40, 560, 15, 0.8],
  ];
  return (
    <Fill background="#f3ece0">
      <svg viewBox="0 0 440 956" className="absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <radialGradient id="ps-cr-wax" cx="0.36" cy="0.3" r="0.85">
            <stop offset="0" style={{ stopColor: 'var(--seal-light)' }} />
            <stop offset="0.55" style={{ stopColor: 'var(--seal)' }} />
            <stop offset="1" style={{ stopColor: 'var(--seal-dark)' }} />
          </radialGradient>
        </defs>
        <path d="M0 0 H440 V360 L220 470 L0 360 Z" fill="#faf5ec" />
        <path d="M0 360 L220 470 L440 360" fill="none" style={{ stroke: 'var(--gold)' }} strokeWidth="1.6" />
        <path
          d="M220 392 C 252 386, 276 402, 284 430 C 294 456, 280 496, 248 506 C 216 520, 172 512, 158 480 C 144 448, 160 410, 220 392 Z"
          fill="url(#ps-cr-wax)"
        />
        <circle cx="220" cy="452" r="40" fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="2.5" />
        <path d="M220 442 C 215 431, 197 433, 197 447 C 197 458, 209 467, 220 475 C 231 467, 243 458, 243 447 C 243 433, 225 431, 220 442 Z" fill="#fff" fillOpacity="0.32" />
        {petals.map(([x, y, r, s]) => (
          <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={11 * s} ry={6 * s} style={{ fill: 'var(--seal)' }} opacity="0.35" transform={`rotate(${r} ${x} ${y})`} />
        ))}
      </svg>
      <DearGuest guestName={guestName} prompt="Tap the seal to open" color="color-mix(in srgb, var(--gold) 70%, #5a4210)" top={580} />
    </Fill>
  );
}

/* ── Template 6 ─────────────────────────────────────────────────────────── */

function LanternPoster({ guestName }: PosterContent) {
  return (
    <Fill background="#120f1c">
      <Image src="/templates/posters/lantern.webp" alt="" fill sizes="440px" className="object-cover opacity-[0.12]" />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 50% 36%, rgba(255,196,110,0.22), transparent 42%)' }} />
      <svg viewBox="0 0 440 600" className="absolute top-0 left-0 w-full" aria-hidden="true">
        <defs>
          <radialGradient id="ps-ln-glow" cx="0.5" cy="0.55" r="0.6">
            <stop offset="0" stopColor="#fff6d8" />
            <stop offset="0.45" stopColor="#f5c76a" />
            <stop offset="1" stopColor="#b5762a" stopOpacity="0.2" />
          </radialGradient>
        </defs>
        <line x1="220" y1="0" x2="220" y2="236" stroke="#b9a27a" strokeOpacity="0.6" strokeWidth="1.5" />
        <path d="M200 236 h40 l6 12 h-52 Z" fill="#b48a45" />
        <path d="M194 248 h52 l-4 104 h-44 Z" fill="url(#ps-ln-glow)" stroke="#b48a45" strokeWidth="2" />
        <path d="M206 248 v104 M220 248 v104 M234 248 v104" stroke="#8a6630" strokeOpacity="0.45" strokeWidth="1.4" />
        <path d="M198 352 h44 l-6 12 h-32 Z" fill="#b48a45" />
        <ellipse cx="220" cy="300" rx="9" ry="14" fill="#fffbe9" opacity="0.9" />
      </svg>
      <p className="absolute inset-x-0 top-[418px] text-center" style={{ ...caps, fontSize: 11, color: 'rgba(255,236,200,0.75)' }}>
        Light the lantern
      </p>
      <div className="absolute inset-x-0 bottom-[130px] px-10 text-center" style={{ color: '#f3ead8' }}>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 15, opacity: 0.8 }}>An invitation for</p>
        <p className="mt-1 [overflow-wrap:anywhere]" style={{ fontFamily: "'Playfair Display', serif", fontSize: guestName.length > 22 ? 30 : 36, lineHeight: 1.15 }}>
          {guestName}
        </p>
      </div>
    </Fill>
  );
}

/* ── Template 7 ─────────────────────────────────────────────────────────── */

const SNOW = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 97) % 440,
  y: (i * 211) % 956,
  r: 1 + ((i * 7) % 3) * 0.7,
}));

function SnowglobePoster({ guestName }: PosterContent) {
  return (
    <Fill background="linear-gradient(180deg, #1c2550 0%, #141a33 46%, #0d1124 100%)">
      <svg viewBox="0 0 440 956" className="absolute inset-0 size-full" aria-hidden="true">
        {SNOW.map((s) => (
          <circle key={`${s.x}-${s.y}`} cx={s.x} cy={s.y} r={s.r} fill="#eef3ff" opacity="0.7" />
        ))}
        <path d="M0 840 C 70 800, 130 810, 200 830 S 340 850, 440 806 V 956 H 0 Z" fill="#2a3466" />
        <path d="M0 890 C 60 862, 150 866, 230 884 S 350 896, 440 874 V 956 H 0 Z" fill="#141a33" />
      </svg>
      <div className="absolute inset-x-0 top-[150px] px-10 text-center" style={{ color: '#f2f5fd' }}>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 17, opacity: 0.85 }}>An invitation for</p>
        <p className="mt-1 [overflow-wrap:anywhere]" style={{ fontFamily: 'var(--font-script)', fontSize: guestName.length > 26 ? 36 : 48, lineHeight: 1.08 }}>
          {guestName}
        </p>
      </div>
      {/* The globe: the chapel scene seen through glass, on a metal base. */}
      <div className="absolute top-[380px] left-1/2 w-[290px] -translate-x-1/2">
        <div
          className="relative mx-auto size-[260px] overflow-hidden rounded-full"
          style={{ boxShadow: '0 24px 50px -10px rgba(0,0,0,0.55), inset 0 0 0 2px rgba(226,234,255,0.35)' }}
        >
          <Image src="/templates/posters/snowglobe-globe.webp" alt="" fill sizes="260px" className="scale-110 object-cover" />
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                'radial-gradient(circle at 32% 24%, rgba(255,255,255,0.55) 0 7%, transparent 18%), radial-gradient(circle at 50% 50%, transparent 58%, rgba(10,14,40,0.45) 100%)',
            }}
          />
        </div>
        <svg viewBox="0 0 290 70" className="-mt-[14px] block w-full" aria-hidden="true">
          <defs>
            <linearGradient id="ps-sg-metal" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" style={{ stopColor: 'color-mix(in srgb, var(--gold) 35%, #3a4470)' }} />
              <stop offset="0.45" style={{ stopColor: 'color-mix(in srgb, var(--gold) 25%, #eef2ff)' }} />
              <stop offset="1" style={{ stopColor: 'color-mix(in srgb, var(--gold) 35%, #2a3360)' }} />
            </linearGradient>
          </defs>
          <path d="M70 6 H220 L240 52 H50 Z" fill="url(#ps-sg-metal)" />
          <rect x="40" y="50" width="210" height="14" rx="4" fill="url(#ps-sg-metal)" />
        </svg>
      </div>
      <p className="absolute inset-x-0 bottom-[128px] text-center" style={{ ...caps, fontSize: 11, color: 'rgba(226,234,255,0.78)' }}>
        Shake the snow globe
      </p>
    </Fill>
  );
}

/* ── Template 8 ─────────────────────────────────────────────────────────── */

const IVORY = '#fbf6ec';
const IVORY_SHADOW = '0 1px 12px rgba(26,12,6,0.9)';

function EnchantedPoster({ guestName, names }: PosterContent) {
  const long = names.join('').length > 22;
  return (
    <Fill background="#2a1712">
      <Image src="/templates/posters/enchanted-door.webp" alt="" fill sizes="440px" className="object-cover object-[50%_30%]" priority />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(26,14,8,0.55), transparent 22%), linear-gradient(to top, rgba(22,10,8,0.92) 2%, rgba(26,12,8,0.55) 34%, transparent 58%)',
        }}
      />
      <p className="absolute inset-x-0 top-[92px] text-center" style={{ ...caps, fontSize: 11.5, fontWeight: 600, letterSpacing: '0.42em', color: IVORY, textShadow: IVORY_SHADOW }}>
        An invitation
      </p>
      <div className="absolute inset-x-0 bottom-[96px] px-8 text-center" style={{ color: IVORY }}>
        <p
          className="[overflow-wrap:anywhere]"
          style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontSize: guestName.length > 28 ? 18 : 21, lineHeight: 1.35, textShadow: IVORY_SHADOW }}
        >
          Dear {guestName},
        </p>
        <p
          className="mt-2 flex flex-wrap items-baseline justify-center gap-x-[0.35em] [overflow-wrap:anywhere]"
          style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 500, fontSize: long ? 36 : 48, lineHeight: 1.15, textShadow: IVORY_SHADOW }}
        >
          <span>{names[0]}</span>
          <span style={{ fontFamily: 'var(--font-script)', fontStyle: 'normal', fontSize: '0.8em', color: '#f08a7a' }}>&amp;</span>
          <span>{names[1]}</span>
        </p>
        <span
          className="mt-7 inline-flex h-12 min-w-[224px] items-center justify-center rounded-full px-8"
          style={{
            ...caps,
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: '0.24em',
            color: '#3b1018',
            background: 'linear-gradient(135deg, #b48a3c, #f0dca0 45%, #cfa555 70%, #a9803a)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.55), 0 14px 26px -12px rgba(120,84,20,0.75)',
          }}
        >
          Tap to enter
        </span>
      </div>
    </Fill>
  );
}

/* ── Template 9 ─────────────────────────────────────────────────────────── */

const SILK_MUTED = '#5f655c';
const GOLD_INK = '#8a6a2a';

function SilkPoster({ guestName, names }: PosterContent) {
  const long = names.join('').length > 22;
  return (
    <Fill background="linear-gradient(168deg, #fafbfc 0%, #eef0f2 38%, #e6e8eb 70%, #fafbfc 100%)">
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(112deg, transparent 18%, rgba(255,255,255,0.9) 25%, transparent 33%), linear-gradient(116deg, transparent 38%, rgba(160,166,176,0.28) 46%, transparent 55%), linear-gradient(110deg, transparent 58%, rgba(255,255,255,0.95) 65%, transparent 72%)',
        }}
      />
      <div className="absolute inset-x-0 top-[150px] px-8 text-center">
        <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 13, fontWeight: 600, letterSpacing: '0.42em', textTransform: 'uppercase', color: SILK_MUTED }}>
          You are invited
        </p>
        <p className="mt-2 [overflow-wrap:anywhere]" style={{ fontFamily: 'var(--font-script)', fontSize: long ? 32 : 40, lineHeight: 1.2, color: GOLD_INK }}>
          {names[0]} &amp; {names[1]}
        </p>
      </div>
      <div className="absolute top-[400px] left-1/2 w-[340px] -translate-x-1/2" style={{ aspectRatio: '300 / 212' }}>
        <svg viewBox="0 0 300 212" className="absolute inset-0 size-full" aria-hidden="true">
          <defs>
            <radialGradient id="ps-silk-wax" cx="0.36" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#f3dfa6" />
              <stop offset="0.5" stopColor="#c9a24a" />
              <stop offset="1" stopColor="#8a6a26" />
            </radialGradient>
            <filter id="ps-silk-shadow" x="-10%" y="-10%" width="120%" height="140%">
              <feDropShadow dx="0" dy="10" stdDeviation="10" floodOpacity="0.2" />
            </filter>
          </defs>
          <g filter="url(#ps-silk-shadow)">
            <rect width="300" height="212" rx="3" fill="#7f8a74" />
          </g>
          <path d="M0 0 L153 117 L0 212 Z" fill="#8a957e" />
          <path d="M300 0 L147 117 L300 212 Z" fill="#8a957e" />
          <path d="M0 212 L150 100 L300 212 Z" fill="#919b85" />
          <path d="M0 0 H300 L150 134 Z" fill="#949e88" stroke="rgba(60,70,50,0.25)" strokeWidth="1" />
          <circle cx="150" cy="134" r="31" fill="url(#ps-silk-wax)" />
          <circle cx="150" cy="134" r="22" fill="none" stroke="rgba(120,90,30,0.55)" strokeWidth="1.4" />
          <path d="M150 152 C 149 140, 150 128, 152 114" stroke="rgba(110,82,30,0.8)" strokeWidth="1.5" fill="none" />
        </svg>
        <p
          className="absolute inset-x-6 top-[30px] text-center [overflow-wrap:anywhere]"
          style={{ fontFamily: 'var(--font-script)', fontSize: guestName.length > 26 ? 20 : 25, lineHeight: 1.2, color: '#fbfaf6' }}
        >
          Dear {guestName}
        </p>
      </div>
      <p
        className="absolute inset-x-0 bottom-[90px] text-center"
        style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 12.5, fontWeight: 600, letterSpacing: '0.36em', textTransform: 'uppercase', color: SILK_MUTED }}
      >
        Tap the seal to open
      </p>
    </Fill>
  );
}
