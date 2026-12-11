function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toDataUri(svg) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`;
}

const MOTIFS = {
  code: (accent) => `
    <rect x="330" y="55" width="270" height="190" rx="14" fill="rgba(10,12,20,0.82)" stroke="${accent}" stroke-opacity="0.55" stroke-width="2"/>
    <circle cx="352" cy="75" r="5" fill="#ff5f56"/>
    <circle cx="370" cy="75" r="5" fill="#ffbd2e"/>
    <circle cx="388" cy="75" r="5" fill="#27c93f"/>
    <rect x="352" y="102" width="120" height="10" rx="5" fill="${accent}" opacity="0.9"/>
    <rect x="372" y="124" width="175" height="9" rx="4.5" fill="#ffffff" opacity="0.65"/>
    <rect x="372" y="144" width="140" height="9" rx="4.5" fill="#94a3b8" opacity="0.65"/>
    <rect x="352" y="166" width="95" height="10" rx="5" fill="#38bdf8" opacity="0.85"/>
    <rect x="372" y="188" width="190" height="9" rx="4.5" fill="#ffffff" opacity="0.5"/>
    <rect x="352" y="210" width="75" height="10" rx="5" fill="${accent}" opacity="0.7"/>
  `,
  music: (accent) => `
    <g opacity="0.92">
      <rect x="355" y="140" width="14" height="75" rx="7" fill="${accent}"/>
      <rect x="380" y="95" width="14" height="120" rx="7" fill="#ffffff"/>
      <rect x="405" y="120" width="14" height="95" rx="7" fill="${accent}"/>
      <rect x="430" y="68" width="14" height="147" rx="7" fill="#ffffff"/>
      <rect x="455" y="108" width="14" height="107" rx="7" fill="${accent}"/>
      <rect x="480" y="84" width="14" height="131" rx="7" fill="#ffffff"/>
      <rect x="505" y="132" width="14" height="83" rx="7" fill="${accent}"/>
      <rect x="530" y="100" width="14" height="115" rx="7" fill="#ffffff"/>
      <rect x="555" y="148" width="14" height="67" rx="7" fill="${accent}"/>
    </g>
    <circle cx="465" cy="245" r="80" fill="${accent}" opacity="0.18"/>
  `,
  gaming: (accent) => `
    <polygon points="465,48 575,112 575,238 465,302 355,238 355,112" fill="rgba(0,0,0,0.45)" stroke="${accent}" stroke-width="3"/>
    <polygon points="465,84 542,128 542,218 465,262 388,218 388,128" fill="${accent}" opacity="0.22"/>
    <circle cx="435" cy="175" r="18" fill="none" stroke="#ffffff" stroke-width="5"/>
    <path d="M490 162 L516 188 M516 162 L490 188" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
  `,
  tech: (accent) => `
    <rect x="360" y="65" width="215" height="225" rx="28" fill="rgba(15,23,42,0.85)" stroke="${accent}" stroke-width="3"/>
    <rect x="382" y="95" width="171" height="165" rx="16" fill="${accent}" opacity="0.18"/>
    <circle cx="467" cy="177" r="44" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.9"/>
    <circle cx="467" cy="177" r="22" fill="${accent}" opacity="0.85"/>
    <circle cx="467" cy="80" r="4" fill="#ffffff" opacity="0.7"/>
  `,
  design: (accent) => `
    <circle cx="435" cy="145" r="68" fill="${accent}" opacity="0.78"/>
    <rect x="455" y="128" width="115" height="115" rx="22" fill="rgba(255,255,255,0.18)" stroke="#ffffff" stroke-width="2.5"/>
    <polygon points="435,235 495,140 555,235" fill="rgba(15,15,25,0.55)" stroke="${accent}" stroke-width="2"/>
  `,
  science: (accent) => `
    <circle cx="470" cy="175" r="22" fill="${accent}"/>
    <ellipse cx="470" cy="175" rx="115" ry="42" fill="none" stroke="#ffffff" stroke-width="2.5" opacity="0.85" transform="rotate(-25 470 175)"/>
    <ellipse cx="470" cy="175" rx="115" ry="42" fill="none" stroke="${accent}" stroke-width="2.5" opacity="0.9" transform="rotate(35 470 175)"/>
    <ellipse cx="470" cy="175" rx="115" ry="42" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.5" transform="rotate(90 470 175)"/>
    <circle cx="565" cy="126" r="7" fill="#ffffff"/>
    <circle cx="385" cy="222" r="6" fill="${accent}"/>
  `,
  cooking: (accent) => `
    <circle cx="470" cy="185" r="88" fill="rgba(255,255,255,0.14)" stroke="#ffffff" stroke-width="3"/>
    <circle cx="470" cy="185" r="62" fill="${accent}" opacity="0.82"/>
    <circle cx="452" cy="170" r="14" fill="#fef08a" opacity="0.9"/>
    <circle cx="490" cy="196" r="18" fill="#86efac" opacity="0.85"/>
    <circle cx="478" cy="162" r="10" fill="#fca5a5" opacity="0.9"/>
  `,
  cinema: (accent) => `
    <rect x="345" y="78" width="245" height="190" rx="16" fill="rgba(0,0,0,0.65)" stroke="${accent}" stroke-width="2.5"/>
    <circle cx="468" cy="173" r="46" fill="rgba(255,255,255,0.12)" stroke="#ffffff" stroke-width="3"/>
    <polygon points="456,151 494,173 456,195" fill="#ffffff"/>
    <rect x="357" y="92" width="18" height="14" rx="2" fill="#ffffff" opacity="0.5"/>
    <rect x="357" y="118" width="18" height="14" rx="2" fill="#ffffff" opacity="0.5"/>
    <rect x="357" y="144" width="18" height="14" rx="2" fill="#ffffff" opacity="0.5"/>
    <rect x="357" y="170" width="18" height="14" rx="2" fill="#ffffff" opacity="0.5"/>
    <rect x="357" y="196" width="18" height="14" rx="2" fill="#ffffff" opacity="0.5"/>
    <rect x="357" y="222" width="18" height="14" rx="2" fill="#ffffff" opacity="0.5"/>
  `,
  travel: (accent) => `
    <circle cx="525" cy="95" r="34" fill="${accent}" opacity="0.9"/>
    <path d="M320 275 L425 130 L500 225 L545 165 L625 275 Z" fill="rgba(15,23,42,0.82)"/>
    <path d="M360 275 L465 155 L560 275 Z" fill="${accent}" opacity="0.38"/>
  `,
  ai: (accent) => `
    <g stroke="${accent}" stroke-width="2" opacity="0.7">
      <line x1="370" y1="110" x2="465" y2="95"/>
      <line x1="370" y1="110" x2="465" y2="175"/>
      <line x1="370" y1="230" x2="465" y2="175"/>
      <line x1="370" y1="230" x2="465" y2="255"/>
      <line x1="465" y1="95" x2="565" y2="145"/>
      <line x1="465" y1="175" x2="565" y2="145"/>
      <line x1="465" y1="175" x2="565" y2="215"/>
      <line x1="465" y1="255" x2="565" y2="215"/>
    </g>
    <circle cx="370" cy="110" r="11" fill="#ffffff"/>
    <circle cx="370" cy="230" r="11" fill="#ffffff"/>
    <circle cx="465" cy="95" r="13" fill="${accent}"/>
    <circle cx="465" cy="175" r="18" fill="#ffffff"/>
    <circle cx="465" cy="255" r="13" fill="${accent}"/>
    <circle cx="565" cy="145" r="12" fill="${accent}"/>
    <circle cx="565" cy="215" r="12" fill="#ffffff"/>
  `,
};

export function createThumbnailDataUri({
  kicker = 'FEATURED',
  headline = 'Video Title',
  subline = '',
  from = '#0f172a',
  to = '#1e293b',
  accent = '#ef4444',
  motif = 'cinema',
  badge = '',
}) {
  const motifSvg = (MOTIFS[motif] || MOTIFS.cinema)(accent);
  const words = headline.split(' ');
  const line1 = words.slice(0, 3).join(' ');
  const line2 = words.slice(3, 6).join(' ');

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${from}"/>
        <stop offset="100%" stop-color="${to}"/>
      </linearGradient>
      <radialGradient id="glow" cx="75%" cy="35%" r="60%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.38"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="vignette" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="rgba(0,0,0,0.52)"/>
        <stop offset="55%" stop-color="rgba(0,0,0,0.12)"/>
        <stop offset="100%" stop-color="rgba(0,0,0,0.2)"/>
      </linearGradient>
    </defs>
    <rect width="640" height="360" fill="url(#bg)"/>
    <rect width="640" height="360" fill="url(#glow)"/>
    <g opacity="0.08">
      <line x1="0" y1="90" x2="640" y2="90" stroke="#fff" stroke-width="1"/>
      <line x1="0" y1="180" x2="640" y2="180" stroke="#fff" stroke-width="1"/>
      <line x1="0" y1="270" x2="640" y2="270" stroke="#fff" stroke-width="1"/>
      <line x1="160" y1="0" x2="160" y2="360" stroke="#fff" stroke-width="1"/>
      <line x1="320" y1="0" x2="320" y2="360" stroke="#fff" stroke-width="1"/>
      <line x1="480" y1="0" x2="480" y2="360" stroke="#fff" stroke-width="1"/>
    </g>
    ${motifSvg}
    <rect width="640" height="360" fill="url(#vignette)"/>
    <rect x="34" y="42" width="${Math.min(200, kicker.length * 10 + 28)}" height="28" rx="6" fill="${accent}"/>
    <text x="48" y="61" fill="#ffffff" font-family="Roboto, Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="1.2">${escapeXml(kicker.toUpperCase())}</text>
    <text x="34" y="138" fill="#ffffff" font-family="Roboto, Arial, sans-serif" font-size="38" font-weight="800">${escapeXml(line1)}</text>
    ${line2 ? `<text x="34" y="186" fill="#ffffff" font-family="Roboto, Arial, sans-serif" font-size="38" font-weight="800">${escapeXml(line2)}</text>` : ''}
    ${subline ? `<text x="34" y="${line2 ? 228 : 182}" fill="rgba(255,255,255,0.82)" font-family="Roboto, Arial, sans-serif" font-size="18" font-weight="500">${escapeXml(subline)}</text>` : ''}
    ${badge ? `<rect x="34" y="294" width="${badge.length * 10 + 24}" height="28" rx="6" fill="rgba(0,0,0,0.65)" stroke="rgba(255,255,255,0.28)"/><text x="46" y="313" fill="#ffffff" font-family="Roboto, Arial, sans-serif" font-size="13" font-weight="700">${escapeXml(badge)}</text>` : ''}
  </svg>`;

  return toDataUri(svg);
}

export function createShortPosterDataUri({
  headline = 'Short',
  tag = '#shorts',
  from = '#18181b',
  to = '#312e81',
  accent = '#f43f5e',
}) {
  const words = headline.split(' ');
  const line1 = words.slice(0, 3).join(' ');
  const line2 = words.slice(3, 6).join(' ');

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 640" width="360" height="640">
    <defs>
      <linearGradient id="sbg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${from}"/>
        <stop offset="100%" stop-color="${to}"/>
      </linearGradient>
      <radialGradient id="sglow" cx="50%" cy="38%" r="55%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="360" height="640" fill="url(#sbg)"/>
    <rect width="360" height="640" fill="url(#sglow)"/>
    <circle cx="180" cy="240" r="95" fill="rgba(255,255,255,0.08)" stroke="${accent}" stroke-width="2.5"/>
    <polygon points="164,205 224,240 164,275" fill="#ffffff" opacity="0.92"/>
    <rect x="28" y="390" width="${Math.min(180, tag.length * 10 + 26)}" height="28" rx="14" fill="${accent}"/>
    <text x="42" y="409" fill="#ffffff" font-family="Roboto, Arial, sans-serif" font-size="13" font-weight="700">${escapeXml(tag)}</text>
    <text x="28" y="460" fill="#ffffff" font-family="Roboto, Arial, sans-serif" font-size="28" font-weight="800">${escapeXml(line1)}</text>
    ${line2 ? `<text x="28" y="496" fill="#ffffff" font-family="Roboto, Arial, sans-serif" font-size="28" font-weight="800">${escapeXml(line2)}</text>` : ''}
  </svg>`;

  return toDataUri(svg);
}

export function createAvatarDataUri(initials = 'YT', from = '#ef4444', to = '#991b1b') {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
    <defs>
      <linearGradient id="ag" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${from}"/>
        <stop offset="100%" stop-color="${to}"/>
      </linearGradient>
    </defs>
    <rect width="96" height="96" rx="48" fill="url(#ag)"/>
    <circle cx="72" cy="24" r="24" fill="rgba(255,255,255,0.12)"/>
    <text x="48" y="57" text-anchor="middle" fill="#ffffff" font-family="Roboto, Arial, sans-serif" font-size="34" font-weight="700">${escapeXml(initials.slice(0, 2).toUpperCase())}</text>
  </svg>`;
  return toDataUri(svg);
}

export function createBannerDataUri({ title = 'Channel', subtitle = '', from = '#0f172a', to = '#1e1b4b', accent = '#38bdf8' }) {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 260" width="1280" height="260">
    <defs>
      <linearGradient id="bbg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${from}"/>
        <stop offset="100%" stop-color="${to}"/>
      </linearGradient>
      <radialGradient id="bglow" cx="80%" cy="50%" r="48%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="260" fill="url(#bbg)"/>
    <rect width="1280" height="260" fill="url(#bglow)"/>
    <circle cx="1050" cy="130" r="145" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="2"/>
    <circle cx="1050" cy="130" r="95" fill="none" stroke="#ffffff" stroke-opacity="0.2" stroke-width="2"/>
    <text x="84" y="132" fill="#ffffff" font-family="Roboto, Arial, sans-serif" font-size="52" font-weight="800">${escapeXml(title)}</text>
    <text x="84" y="176" fill="rgba(255,255,255,0.78)" font-family="Roboto, Arial, sans-serif" font-size="22" font-weight="400">${escapeXml(subtitle)}</text>
  </svg>`;
  return toDataUri(svg);
}
