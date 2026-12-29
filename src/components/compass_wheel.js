/**
 * Archetypal Compass — Visual Compass Wheel ("Roda Arquetípica") Component (Sub-Module 6.4)
 */

// 12 Spoke Radial Geometry Definitions (0° = North / 12A, clockwise at 30° intervals)
const SPOKES = [
  { code: '12A', name: 'Sage', angleDeg: 0, quadrant: 'Regularity', color: '#06B6D4' },
  { code: '01A', name: 'Alchemist', angleDeg: 30, quadrant: 'Singularity', color: '#6366F1' },
  { code: '02A', name: 'Brave', angleDeg: 60, quadrant: 'Singularity', color: '#6366F1' },
  { code: '03A', name: 'Artist', angleDeg: 90, quadrant: 'Singularity', color: '#6366F1' },
  { code: '04A', name: 'Walker', angleDeg: 120, quadrant: 'Liberty', color: '#F59E0B' },
  { code: '05A', name: 'Rebel', angleDeg: 150, quadrant: 'Liberty', color: '#F59E0B' },
  { code: '06A', name: 'Comedian', angleDeg: 180, quadrant: 'Liberty', color: '#F59E0B' },
  { code: '07A', name: 'Enthusiast', angleDeg: 210, quadrant: 'Collectivity', color: '#10B981' },
  { code: '08A', name: 'Altruist', angleDeg: 240, quadrant: 'Collectivity', color: '#10B981' },
  { code: '09A', name: 'Inhabitant', angleDeg: 270, quadrant: 'Collectivity', color: '#10B981' },
  { code: '10A', name: 'Idealist', angleDeg: 300, quadrant: 'Regularity', color: '#06B6D4' },
  { code: '11A', name: 'Ruler', angleDeg: 330, quadrant: 'Regularity', color: '#06B6D4' }
];

export function createCompassWheelSVG(userVector = null, primaryMatch = null) {
  const cx = 200;
  const cy = 200;
  const maxR = 158;

  // Calculate user coordinates if vector is available
  // identity: 0 (Singularity/North) to 100 (Collectivity/South) -> maps to Y
  // order: 0 (Regularity/West) to 100 (Liberty/East) -> maps to X
  let userX = cx;
  let userY = cy;

  if (userVector) {
    const rawX = ((userVector.order ?? 50.0) - 50.0) / 50.0;     // -1 (West) to +1 (East)
    const rawY = ((userVector.identity ?? 50.0) - 50.0) / 50.0;  // -1 (North) to +1 (South)
    
    // Clamp to circle radius
    const distance = Math.min(1.0, Math.sqrt(rawX * rawX + rawY * rawY));
    const angle = Math.atan2(rawY, rawX);

    userX = Math.round((cx + distance * maxR * Math.cos(angle)) * 10) / 10;
    userY = Math.round((cy + distance * maxR * Math.sin(angle)) * 10) / 10;
  }

  const primaryCode = primaryMatch ? primaryMatch.code : null;

  return `
    <div class="relative w-full aspect-square max-w-[360px] mx-auto rounded-3xl bg-surface-glass-subtle backdrop-blur-xl border border-border-glass shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] p-3 flex items-center justify-center overflow-hidden">
      <!-- Background Crosshair Lines -->
      <div class="absolute inset-x-4 top-1/2 h-[1px] bg-white/10 pointer-events-none"></div>
      <div class="absolute inset-y-4 left-1/2 w-[1px] bg-white/10 pointer-events-none"></div>

      <!-- Cardinal Quadrant Labels -->
      <div class="absolute top-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1">
        <span class="font-mono text-[10px] text-quadrant-singularity font-bold tracking-wider">N • SINGULARITY</span>
      </div>
      <div class="absolute right-2.5 top-1/2 -translate-y-1/2 [writing-mode:vertical-rl] flex items-center gap-1 rotate-180">
        <span class="font-mono text-[10px] text-quadrant-liberty font-bold tracking-wider">E • LIBERTY</span>
      </div>
      <div class="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1">
        <span class="font-mono text-[10px] text-quadrant-collectivity font-bold tracking-wider">S • COLLECTIVITY</span>
      </div>
      <div class="absolute left-2.5 top-1/2 -translate-y-1/2 [writing-mode:vertical-rl] flex items-center gap-1">
        <span class="font-mono text-[10px] text-quadrant-regularity font-bold tracking-wider">W • REGULARITY</span>
      </div>

      <!-- Radial Compass SVG -->
      <svg class="w-full h-full" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="glowFilter" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur"></feGaussianBlur>
            <feComposite in="SourceGraphic" in2="blur" operator="over"></feComposite>
          </filter>
          <radialGradient id="beaconGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#F59E0B" stop-opacity="1"></stop>
            <stop offset="40%" stop-color="#6366F1" stop-opacity="0.7"></stop>
            <stop offset="100%" stop-color="#6366F1" stop-opacity="0"></stop>
          </radialGradient>
        </defs>

        <!-- Concentric Distance / Intensity Rings -->
        <circle cx="200" cy="200" r="172" stroke="rgba(255,255,255,0.06)" stroke-width="1"></circle>
        <circle cx="200" cy="200" r="158" stroke="rgba(255,255,255,0.12)" stroke-dasharray="4 3" stroke-width="1.5"></circle>
        <circle cx="200" cy="200" r="118" stroke="rgba(255,255,255,0.08)" stroke-width="1"></circle>
        <circle cx="200" cy="200" r="76" stroke="rgba(255,255,255,0.07)" stroke-dasharray="2 4" stroke-width="1"></circle>
        <circle cx="200" cy="200" r="34" stroke="rgba(255,255,255,0.12)" stroke-width="1"></circle>
        <circle cx="200" cy="200" r="3" fill="rgba(255,255,255,0.4)"></circle>

        <!-- Outer Quadrant Perimeter Colored Arcs -->
        <path d="M 200 42 A 158 158 0 0 1 358 200" fill="none" stroke="#6366F1" stroke-width="2.5" stroke-linecap="round"></path>
        <path d="M 358 200 A 158 158 0 0 1 200 358" fill="none" stroke="#F59E0B" stroke-width="2.5" stroke-linecap="round"></path>
        <path d="M 200 358 A 158 158 0 0 1 42 200" fill="none" stroke="#10B981" stroke-width="2.5" stroke-linecap="round"></path>
        <path d="M 42 200 A 158 158 0 0 1 200 42" fill="none" stroke="#06B6D4" stroke-width="2.5" stroke-linecap="round"></path>

        <!-- 12 Radial Spokes -->
        ${SPOKES.map(spoke => {
          // Convert angle to radians (0° = North = -90° in standard Cartesian)
          const rad = (spoke.angleDeg - 90) * (Math.PI / 180);
          const x2 = Math.round((cx + 154 * Math.cos(rad)) * 10) / 10;
          const y2 = Math.round((cy + 154 * Math.sin(rad)) * 10) / 10;
          const textX = Math.round((cx + 176 * Math.cos(rad)) * 10) / 10;
          const textY = Math.round((cy + 176 * Math.sin(rad) + 3) * 10) / 10;

          const isActive = primaryCode === spoke.code;

          return `
            <g class="spoke-group ${isActive ? 'active-spoke' : ''}">
              <line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" 
                    stroke="${isActive ? spoke.color : 'rgba(255,255,255,0.12)'}" 
                    stroke-width="${isActive ? '2.5' : '1'}" 
                    ${isActive ? 'filter="url(#glowFilter)"' : ''} />
              
              <!-- Sub-archetype node pips along the spoke -->
              <circle cx="${Math.round((cx + 76 * Math.cos(rad)) * 10) / 10}" cy="${Math.round((cy + 76 * Math.sin(rad)) * 10) / 10}" r="2" fill="${isActive ? spoke.color : 'rgba(255,255,255,0.2)'}"></circle>
              <circle cx="${Math.round((cx + 118 * Math.cos(rad)) * 10) / 10}" cy="${Math.round((cy + 118 * Math.sin(rad)) * 10) / 10}" r="2.5" fill="${isActive ? spoke.color : 'rgba(255,255,255,0.25)'}"></circle>
              
              <!-- Outer Node Cap -->
              <circle cx="${x2}" cy="${y2}" r="${isActive ? '4.5' : '2.5'}" fill="${isActive ? spoke.color : 'rgba(255,255,255,0.4)'}" ${isActive ? 'filter="url(#glowFilter)"' : ''}></circle>
              
              <!-- Spoke Code Label -->
              <text x="${textX}" y="${textY}" text-anchor="middle" font-family="Space Mono" font-size="8.5" font-weight="${isActive ? '700' : '400'}" fill="${isActive ? spoke.color : '#94A3B8'}">${spoke.code}</text>
            </g>
          `;
        }).join('')}

        <!-- Active User Computed Coordinate Reticle Beacon -->
        <g class="pulsing-beacon" style="transform-origin: ${userX}px ${userY}px;">
          <circle cx="${userX}" cy="${userY}" r="20" fill="url(#beaconGlow)"></circle>
          <circle cx="${userX}" cy="${userY}" r="12" stroke="#F59E0B" stroke-dasharray="3 3" stroke-width="1.5"></circle>
        </g>
        <circle cx="${userX}" cy="${userY}" r="5" fill="#F8FAFC" stroke="#6366F1" stroke-width="2"></circle>
        <line x1="${userX - 8}" y1="${userY}" x2="${userX + 8}" y2="${userY}" stroke="#F8FAFC" stroke-width="1" stroke-opacity="0.8"></line>
        <line x1="${userX}" y1="${userY - 8}" x2="${userX}" y2="${userY + 8}" stroke="#F8FAFC" stroke-width="1" stroke-opacity="0.8"></line>
      </svg>
    </div>
  `;
}
