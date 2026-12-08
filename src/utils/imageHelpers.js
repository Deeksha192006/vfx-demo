/**
 * Compresses an uploaded/captured image file using HTML5 Canvas so it fits safely in localStorage.
 */
export function compressImageFile(file, maxWidth = 860, quality = 0.78) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file provided'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Generates crisp offline SVG data-URI illustrations for realistic Before/After demo photos.
 * Zero external dependencies and zero broken links.
 */
function encodeSvg(svg) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

export function getSamplePhoto(sceneKey) {
  const scenes = {
    'ac-before': encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1e293b"/>
            <stop offset="100%" stop-color="#334155"/>
          </linearGradient>
        </defs>
        <rect width="640" height="420" fill="url(#bg)"/>
        <rect x="70" y="55" width="500" height="210" rx="14" fill="#cbd5e1" stroke="#64748b" stroke-width="4"/>
        <rect x="95" y="85" width="330" height="145" rx="8" fill="#475569"/>
        <g stroke="#94a3b8" stroke-width="5" stroke-linecap="round">
          <line x1="115" y1="110" x2="405" y2="110"/>
          <line x1="115" y1="135" x2="405" y2="135"/>
          <line x1="115" y1="160" x2="405" y2="160"/>
          <line x1="115" y1="185" x2="405" y2="185"/>
          <line x1="115" y1="210" x2="405" y2="210"/>
        </g>
        <rect x="445" y="90" width="100" height="70" rx="8" fill="#0f172a"/>
        <text x="495" y="128" font-family="monospace" font-size="22" font-weight="bold" fill="#ef4444" text-anchor="middle">28.4°C</text>
        <text x="495" y="148" font-family="sans-serif" font-size="11" fill="#fca5a5" text-anchor="middle">ALARM HIGH</text>
        <circle cx="495" cy="195" r="10" fill="#ef4444"/>
        <!-- Condensation droplets -->
        <path d="M160 265 C155 280 165 288 160 298" stroke="#60a5fa" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M240 265 C235 285 245 295 240 315" stroke="#60a5fa" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M335 265 C330 282 340 292 335 305" stroke="#60a5fa" stroke-width="5" fill="none" stroke-linecap="round"/>
        <ellipse cx="245" cy="355" rx="140" ry="18" fill="#3b82f6" opacity="0.45"/>
        <rect x="20" y="20" width="185" height="32" rx="6" fill="#dc2626"/>
        <text x="112" y="41" font-family="sans-serif" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">BEFORE • HVAC FAULT</text>
        <text x="320" y="395" font-family="sans-serif" font-size="14" fill="#cbd5e1" text-anchor="middle">Render Farm Room B — Chiller Condensation &amp; High Temp</text>
      </svg>
    `),
    'ac-after': encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <defs>
          <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="100%" stop-color="#1e3a8a"/>
          </linearGradient>
        </defs>
        <rect width="640" height="420" fill="url(#bg2)"/>
        <rect x="70" y="55" width="500" height="210" rx="14" fill="#f8fafc" stroke="#93c5fd" stroke-width="4"/>
        <rect x="95" y="85" width="330" height="145" rx="8" fill="#e2e8f0"/>
        <g stroke="#64748b" stroke-width="5" stroke-linecap="round">
          <line x1="115" y1="110" x2="405" y2="110"/>
          <line x1="115" y1="135" x2="405" y2="135"/>
          <line x1="115" y1="160" x2="405" y2="160"/>
          <line x1="115" y1="185" x2="405" y2="185"/>
          <line x1="115" y1="210" x2="405" y2="210"/>
        </g>
        <rect x="445" y="90" width="100" height="70" rx="8" fill="#0f172a"/>
        <text x="495" y="128" font-family="monospace" font-size="22" font-weight="bold" fill="#22c55e" text-anchor="middle">19.2°C</text>
        <text x="495" y="148" font-family="sans-serif" font-size="11" fill="#86efac" text-anchor="middle">OPTIMAL</text>
        <circle cx="495" cy="195" r="10" fill="#22c55e"/>
        <rect x="110" y="330" width="420" height="22" rx="6" fill="#1e293b" opacity="0.6"/>
        <rect x="20" y="20" width="195" height="32" rx="6" fill="#16a34a"/>
        <text x="117" y="41" font-family="sans-serif" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">AFTER • COIL &amp; DRAIN FIXED</text>
        <text x="320" y="395" font-family="sans-serif" font-size="14" fill="#e2e8f0" text-anchor="middle">Drain line cleared, coil sanitized, temp stabilized at 19.2°C</text>
      </svg>
    `),
    'cleaning-before': encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <rect width="640" height="420" fill="#e2e8f0"/>
        <rect x="60" y="210" width="520" height="150" rx="8" fill="#94a3b8"/>
        <rect x="90" y="90" width="190" height="115" rx="6" fill="#1e293b"/>
        <rect x="102" y="102" width="166" height="90" fill="#334155"/>
        <rect x="340" y="90" width="190" height="115" rx="6" fill="#1e293b"/>
        <rect x="352" y="102" width="166" height="90" fill="#334155"/>
        <!-- Spilled coffee & cups -->
        <ellipse cx="285" cy="275" rx="95" ry="34" fill="#78350f" opacity="0.8"/>
        <ellipse cx="325" cy="295" rx="55" ry="20" fill="#92400e" opacity="0.7"/>
        <rect x="195" y="242" width="38" height="26" rx="4" fill="#ffffff" transform="rotate(-28 214 255)"/>
        <rect x="430" y="235" width="44" height="52" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <rect x="455" y="250" width="48" height="36" rx="4" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/>
        <rect x="20" y="20" width="190" height="32" rx="6" fill="#dc2626"/>
        <text x="115" y="41" font-family="sans-serif" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">BEFORE • SPILL &amp; DEBRIS</text>
        <text x="320" y="395" font-family="sans-serif" font-size="14" fill="#334155" text-anchor="middle">Compositing Bay 4 — Coffee Spill Near Dual-Monitor Desk</text>
      </svg>
    `),
    'cleaning-after': encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <rect width="640" height="420" fill="#f1f5f9"/>
        <rect x="60" y="210" width="520" height="150" rx="8" fill="#cbd5e1"/>
        <rect x="90" y="90" width="190" height="115" rx="6" fill="#0f172a"/>
        <rect x="102" y="102" width="166" height="90" fill="#2563eb" opacity="0.85"/>
        <rect x="340" y="90" width="190" height="115" rx="6" fill="#0f172a"/>
        <rect x="352" y="102" width="166" height="90" fill="#2563eb" opacity="0.85"/>
        <rect x="210" y="250" width="210" height="44" rx="6" fill="#1e293b"/>
        <!-- Sparkle clean indicators -->
        <path d="M295 225 L302 242 L320 248 L302 254 L295 272 L288 254 L270 248 L288 242 Z" fill="#22c55e" opacity="0.9"/>
        <rect x="20" y="20" width="195" height="32" rx="6" fill="#16a34a"/>
        <text x="117" y="41" font-family="sans-serif" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">AFTER • SANITIZED DESK</text>
        <text x="320" y="395" font-family="sans-serif" font-size="14" fill="#334155" text-anchor="middle">Surface deep-cleaned, sanitized, cable tray wiped dry</text>
      </svg>
    `),
    'electrical-before': encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <rect width="640" height="420" fill="#0f172a"/>
        <rect x="140" y="70" width="360" height="240" rx="12" fill="#334155" stroke="#64748b" stroke-width="4"/>
        <rect x="175" y="105" width="120" height="170" rx="6" fill="#1e293b"/>
        <rect x="195" y="125" width="80" height="26" rx="4" fill="#22c55e"/>
        <rect x="195" y="165" width="80" height="26" rx="4" fill="#ef4444"/>
        <rect x="195" y="205" width="80" height="26" rx="4" fill="#f59e0b"/>
        <path d="M385 115 L350 185 L395 185 L365 255 L445 165 L395 165 Z" fill="#facc15"/>
        <rect x="20" y="20" width="210" height="32" rx="6" fill="#dc2626"/>
        <text x="125" y="41" font-family="sans-serif" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">BEFORE • TRIPPED BREAKER</text>
        <text x="320" y="390" font-family="sans-serif" font-size="14" fill="#cbd5e1" text-anchor="middle">Motion Capture Stage A — Lighting Rig Circuit Trip</text>
      </svg>
    `),
    'electrical-after': encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <rect width="640" height="420" fill="#0f172a"/>
        <rect x="140" y="70" width="360" height="240" rx="12" fill="#1e293b" stroke="#3b82f6" stroke-width="4"/>
        <rect x="175" y="105" width="120" height="170" rx="6" fill="#0f172a"/>
        <rect x="195" y="125" width="80" height="26" rx="4" fill="#22c55e"/>
        <rect x="195" y="165" width="80" height="26" rx="4" fill="#22c55e"/>
        <rect x="195" y="205" width="80" height="26" rx="4" fill="#22c55e"/>
        <circle cx="400" cy="185" r="52" fill="#16a34a" opacity="0.25"/>
        <path d="M372 185 L392 205 L432 162" stroke="#22c55e" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="20" y="20" width="215" height="32" rx="6" fill="#16a34a"/>
        <text x="127" y="41" font-family="sans-serif" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">AFTER • CIRCUIT RESTORED</text>
        <text x="320" y="390" font-family="sans-serif" font-size="14" fill="#cbd5e1" text-anchor="middle">Replaced faulty 20A relay &amp; balanced stage lighting load</text>
      </svg>
    `),
    'it-before': encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <rect width="640" height="420" fill="#1e293b"/>
        <rect x="110" y="55" width="420" height="280" rx="10" fill="#0f172a" stroke="#475569" stroke-width="4"/>
        <rect x="135" y="85" width="370" height="50" rx="4" fill="#334155"/>
        <rect x="135" y="155" width="370" height="50" rx="4" fill="#334155"/>
        <rect x="135" y="225" width="370" height="50" rx="4" fill="#334155"/>
        <circle cx="165" cy="110" r="8" fill="#ef4444"/>
        <circle cx="195" cy="110" r="8" fill="#f59e0b"/>
        <circle cx="165" cy="180" r="8" fill="#ef4444"/>
        <!-- Tangled cables -->
        <path d="M240 120 C270 230 330 90 360 260" stroke="#f97316" stroke-width="6" fill="none"/>
        <path d="M290 120 C250 220 420 140 450 280" stroke="#38bdf8" stroke-width="6" fill="none"/>
        <rect x="20" y="20" width="215" height="32" rx="6" fill="#dc2626"/>
        <text x="127" y="41" font-family="sans-serif" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">BEFORE • 10G LINK FAULT</text>
        <text x="320" y="390" font-family="sans-serif" font-size="14" fill="#cbd5e1" text-anchor="middle">Server Rack Room — Loose Cat6A Patch &amp; Amber Port Alert</text>
      </svg>
    `),
    'it-after': encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <rect width="640" height="420" fill="#0f172a"/>
        <rect x="110" y="55" width="420" height="280" rx="10" fill="#1e293b" stroke="#2563eb" stroke-width="4"/>
        <rect x="135" y="85" width="370" height="50" rx="4" fill="#334155"/>
        <rect x="135" y="155" width="370" height="50" rx="4" fill="#334155"/>
        <rect x="135" y="225" width="370" height="50" rx="4" fill="#334155"/>
        <circle cx="165" cy="110" r="8" fill="#22c55e"/>
        <circle cx="195" cy="110" r="8" fill="#22c55e"/>
        <circle cx="165" cy="180" r="8" fill="#22c55e"/>
        <circle cx="195" cy="180" r="8" fill="#22c55e"/>
        <line x1="250" y1="120" x2="250" y2="255" stroke="#38bdf8" stroke-width="5"/>
        <line x1="280" y1="120" x2="280" y2="255" stroke="#38bdf8" stroke-width="5"/>
        <line x1="310" y1="120" x2="310" y2="255" stroke="#60a5fa" stroke-width="5"/>
        <rect x="20" y="20" width="225" height="32" rx="6" fill="#16a34a"/>
        <text x="132" y="41" font-family="sans-serif" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">AFTER • 10G PATCH VERIFIED</text>
        <text x="320" y="390" font-family="sans-serif" font-size="14" fill="#cbd5e1" text-anchor="middle">Replaced SFP+ patch cord, dressed rack, 10Gbps green link</text>
      </svg>
    `),
    'plumbing-before': encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <rect width="640" height="420" fill="#e2e8f0"/>
        <rect x="130" y="220" width="380" height="120" rx="10" fill="#94a3b8"/>
        <rect x="170" y="235" width="300" height="75" rx="8" fill="#cbd5e1"/>
        <path d="M320 220 L320 135 Q320 105 350 105 L365 105 Q385 105 385 130" stroke="#475569" stroke-width="18" fill="none" stroke-linecap="round"/>
        <circle cx="385" cy="165" r="9" fill="#2563eb"/>
        <circle cx="385" cy="200" r="10" fill="#3b82f6"/>
        <ellipse cx="340" cy="348" rx="140" ry="20" fill="#3b82f6" opacity="0.5"/>
        <rect x="20" y="20" width="210" height="32" rx="6" fill="#dc2626"/>
        <text x="125" y="41" font-family="sans-serif" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">BEFORE • LEAKING VALVE</text>
        <text x="320" y="395" font-family="sans-serif" font-size="14" fill="#334155" text-anchor="middle">Cafeteria Espresso Lounge — Continuous Faucet &amp; P-Trap Leak</text>
      </svg>
    `),
    'plumbing-after': encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <rect width="640" height="420" fill="#f1f5f9"/>
        <rect x="130" y="220" width="380" height="120" rx="10" fill="#cbd5e1"/>
        <rect x="170" y="235" width="300" height="75" rx="8" fill="#e2e8f0"/>
        <path d="M320 220 L320 135 Q320 105 350 105 L365 105 Q385 105 385 130" stroke="#64748b" stroke-width="18" fill="none" stroke-linecap="round"/>
        <path d="M295 160 L315 180 L355 138" stroke="#16a34a" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="20" y="20" width="215" height="32" rx="6" fill="#16a34a"/>
        <text x="127" y="41" font-family="sans-serif" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">AFTER • SEALED &amp; DRY</text>
        <text x="320" y="395" font-family="sans-serif" font-size="14" fill="#334155" text-anchor="middle">Replaced ceramic cartridge &amp; gasket; zero leak verified</text>
      </svg>
    `),
    'general-before': encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <rect width="640" height="420" fill="#334155"/>
        <rect x="120" y="75" width="400" height="250" rx="8" fill="#475569" stroke="#64748b" stroke-width="3"/>
        <rect x="155" y="110" width="145" height="180" rx="6" fill="#1e293b" transform="rotate(-7 227 200)"/>
        <rect x="340" y="110" width="145" height="180" rx="6" fill="#1e293b"/>
        <rect x="20" y="20" width="225" height="32" rx="6" fill="#dc2626"/>
        <text x="132" y="41" font-family="sans-serif" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">BEFORE • LOOSE PANEL</text>
        <text x="320" y="390" font-family="sans-serif" font-size="14" fill="#cbd5e1" text-anchor="middle">Audio Foley Booth 1 — Detached Acoustic Foam Panel</text>
      </svg>
    `),
    'general-after': encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <rect width="640" height="420" fill="#1e293b"/>
        <rect x="120" y="75" width="400" height="250" rx="8" fill="#334155" stroke="#3b82f6" stroke-width="3"/>
        <rect x="155" y="110" width="145" height="180" rx="6" fill="#0f172a"/>
        <rect x="340" y="110" width="145" height="180" rx="6" fill="#0f172a"/>
        <rect x="20" y="20" width="225" height="32" rx="6" fill="#16a34a"/>
        <text x="132" y="41" font-family="sans-serif" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">AFTER • PANEL SECURED</text>
        <text x="320" y="390" font-family="sans-serif" font-size="14" fill="#cbd5e1" text-anchor="middle">Re-anchored acoustic panel flush with Z-clips &amp; tested seal</text>
      </svg>
    `),
  };
  return scenes[sceneKey] || scenes['general-before'];
}

export function getCategorySamplePhotos(category) {
  switch (category) {
    case 'Cleaning':
      return { before: getSamplePhoto('cleaning-before'), after: getSamplePhoto('cleaning-after') };
    case 'Electrical':
      return { before: getSamplePhoto('electrical-before'), after: getSamplePhoto('electrical-after') };
    case 'AC Maintenance':
      return { before: getSamplePhoto('ac-before'), after: getSamplePhoto('ac-after') };
    case 'Plumbing':
      return { before: getSamplePhoto('plumbing-before'), after: getSamplePhoto('plumbing-after') };
    case 'IT Support':
      return { before: getSamplePhoto('it-before'), after: getSamplePhoto('it-after') };
    default:
      return { before: getSamplePhoto('general-before'), after: getSamplePhoto('general-after') };
  }
}
