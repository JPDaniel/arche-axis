/**
 * Archetypal Compass - Share Card Image Generator (Module 7)
 * Generates an ultra-crisp 1080x1920 (9:16 Stories/Status format) social export card.
 */

import { currentLang, getAxisTranslation, getArchetypeTranslation } from '../i18n.js';

const CARD_WIDTH = 1080;
const CARD_HEIGHT = 1920;

const QUADRANT_COLORS = {
  'Singularity': { primary: '#6366F1', deep: '#4F46E5', glow: 'rgba(99, 102, 241, 0.38)' },
  'Liberty': { primary: '#F59E0B', deep: '#D97706', glow: 'rgba(245, 158, 11, 0.38)' },
  'Collectivity': { primary: '#10B981', deep: '#059669', glow: 'rgba(16, 185, 129, 0.38)' },
  'Regularity': { primary: '#06B6D4', deep: '#0891B2', glow: 'rgba(6, 182, 212, 0.38)' }
};

const AXIS_THEMES = {
  identity: { left: '#6366F1', right: '#10B981' },
  order: { left: '#06B6D4', right: '#F59E0B' },
  action: { left: '#EF4444', right: '#3B82F6' },
  cognition: { left: '#06B6D4', right: '#8B5CF6' },
  expression: { left: '#EC4899', right: '#10B981' },
  horizon: { left: '#F59E0B', right: '#6366F1' }
};

/**
 * Renders the 1080x1920 canvas for the 9:16 social diagnosis card.
 * @param {Object} data - { userVector, axisResults, matchResult }
 * @returns {Promise<HTMLCanvasElement>}
 */
export async function generateShareCardCanvas({ userVector, axisResults, matchResult }) {
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await document.fonts.ready;
    } catch (_) {}
  }

  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');

  const isPt = currentLang === 'pt';
  const primary = matchResult.primary;
  const dominantSub = matchResult.dominantSubArchetype;
  const shadow = matchResult.shadow;
  const qColor = QUADRANT_COLORS[primary.quadrant] || QUADRANT_COLORS['Singularity'];

  const primaryT = getArchetypeTranslation(primary.id);
  const primaryName = isPt ? (primaryT.name || primary.name) : primary.name;
  const primaryQuadrant = isPt ? (primaryT.quadrant || primary.quadrant) : primary.quadrant;
  const primaryTraits = isPt ? (primaryT.traits || primary.traits) : primary.traits;

  const subT = dominantSub ? getArchetypeTranslation(dominantSub.id) : null;
  const subName = (dominantSub && subT && isPt && subT.name) ? subT.name : (dominantSub ? dominantSub.name : '');

  const shadowT = shadow ? getArchetypeTranslation(shadow.id) : null;
  const shadowName = (shadow && shadowT && isPt && shadowT.name) ? shadowT.name : (shadow ? shadow.name : '');

  // 1. Canvas Background: Deep Obsidian Base & Radiant Radial Aura
  ctx.fillStyle = '#0B0F17';
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  const auraGradient = ctx.createRadialGradient(CARD_WIDTH / 2, 340, 60, CARD_WIDTH / 2, 340, 750);
  auraGradient.addColorStop(0, qColor.glow);
  auraGradient.addColorStop(0.5, 'rgba(11, 15, 23, 0.55)');
  auraGradient.addColorStop(1, 'rgba(11, 15, 23, 0)');
  ctx.fillStyle = auraGradient;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Outer Border Frame
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 3;
  roundRect(ctx, 36, 36, CARD_WIDTH - 72, CARD_HEIGHT - 72, 38);
  ctx.stroke();

  // 2. Header Section
  ctx.textAlign = 'center';
  ctx.fillStyle = qColor.primary;
  ctx.font = '700 20px "Space Mono", monospace';
  ctx.fillText(isPt ? '◆ BÚSSOLA ARQUETÍPICA ◆' : '◆ ARCHETYPAL COMPASS ◆', CARD_WIDTH / 2, 95);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 13px "Inter", sans-serif';
  ctx.fillText(isPt ? 'DIAGNÓSTICO TELEMÉTRICO • ESPECTRO POLAR DE 6 EIXOS' : 'DIAGNOSTIC TELEMETRY • 6-AXIS POLAR SPECTRUM', CARD_WIDTH / 2, 122);

  // Divider Line
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(80, 145);
  ctx.lineTo(CARD_WIDTH - 80, 145);
  ctx.stroke();

  // 3. Hero Master Match Section
  // Spoke Code & Quadrant Pill
  const badgeText = `${primary.code} • ${isPt ? 'QUADRANTE: ' : 'QUADRANT: '}${primaryQuadrant.toUpperCase()}`;
  ctx.font = '700 15px "Space Mono", monospace';
  const badgeWidth = ctx.measureText(badgeText).width + 42;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  roundRect(ctx, (CARD_WIDTH - badgeWidth) / 2, 175, badgeWidth, 34, 17);
  ctx.fill();
  ctx.strokeStyle = qColor.primary;
  ctx.lineWidth = 1.5;
  roundRect(ctx, (CARD_WIDTH - badgeWidth) / 2, 175, badgeWidth, 34, 17);
  ctx.stroke();

  ctx.fillStyle = qColor.primary;
  ctx.fillText(badgeText, CARD_WIDTH / 2, 198);

  // Master Title
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '800 68px "Outfit", sans-serif';
  ctx.fillText(isPt ? `O ${primaryName}` : `The ${primaryName}`, CARD_WIDTH / 2, 280);

  // Compatibility Metric Pill
  ctx.fillStyle = qColor.primary;
  ctx.font = '700 24px "Space Mono", monospace';
  ctx.fillText(`${primary.compatibility}% ${isPt ? 'COMPATIBILIDADE' : 'COMPATIBILITY'}`, CARD_WIDTH / 2, 325);

  // Key Traits
  if (primaryTraits && primaryTraits.length > 0) {
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 16px "Inter", sans-serif';
    ctx.fillText(primaryTraits.join('   •   '), CARD_WIDTH / 2, 362);
  }

  // 4. Dominant Sub-Archetype Spotlight Card
  if (dominantSub) {
    const subBoxWidth = CARD_WIDTH - 160;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    roundRect(ctx, 80, 395, subBoxWidth, 52, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    roundRect(ctx, 80, 395, subBoxWidth, 52, 16);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 13px "Space Mono", monospace';
    ctx.fillText(isPt ? 'ASPECTO DOMINANTE:' : 'DOMINANT ASPECT:', 108, 427);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 18px "Outfit", sans-serif';
    ctx.fillText(isPt ? `O ${subName} (${dominantSub.code})` : `The ${subName} (${dominantSub.code})`, isPt ? 295 : 265, 428);

    ctx.textAlign = 'right';
    ctx.fillStyle = qColor.primary;
    ctx.font = '700 16px "Space Mono", monospace';
    ctx.fillText(`${dominantSub.compatibility}%`, CARD_WIDTH - 108, 427);
  }

  // 5. The Cardinal Astrolabe (Compass Wheel) - 9:16 Scale
  const wheelCx = CARD_WIDTH / 2;
  const wheelCy = 670;
  const wheelR = 175;

  // Concentric Distance Rings
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(wheelCx, wheelCy, wheelR, 0, Math.PI * 2);
  ctx.arc(wheelCx, wheelCy, wheelR * 0.72, 0, Math.PI * 2);
  ctx.arc(wheelCx, wheelCy, wheelR * 0.40, 0, Math.PI * 2);
  ctx.stroke();

  // Cardinal Crosshairs
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.beginPath();
  ctx.moveTo(wheelCx - wheelR - 15, wheelCy);
  ctx.lineTo(wheelCx + wheelR + 15, wheelCy);
  ctx.moveTo(wheelCx, wheelCy - wheelR - 15);
  ctx.lineTo(wheelCx, wheelCy + wheelR + 15);
  ctx.stroke();

  // Cardinal Pole Labels
  ctx.textAlign = 'center';
  ctx.font = '700 12px "Space Mono", monospace';
  ctx.fillStyle = '#6366F1';
  ctx.fillText(isPt ? 'SINGULARIDADE (N)' : 'SINGULARITY (N)', wheelCx, wheelCy - wheelR - 20);
  ctx.fillStyle = '#10B981';
  ctx.fillText(isPt ? 'COLETIVIDADE (S)' : 'COLLECTIVITY (S)', wheelCx, wheelCy + wheelR + 28);

  ctx.fillStyle = '#06B6D4';
  ctx.textAlign = 'right';
  ctx.fillText(isPt ? 'REGULARIDADE (O)' : 'REGULARITY (W)', wheelCx - wheelR - 20, wheelCy + 4);

  ctx.fillStyle = '#F59E0B';
  ctx.textAlign = 'left';
  ctx.fillText(isPt ? 'LIBERDADE (L)' : 'LIBERTY (E)', wheelCx + wheelR + 20, wheelCy + 4);

  // Outer Quadrant Colored Perimeter Arcs
  drawArc(ctx, wheelCx, wheelCy, wheelR, -Math.PI / 2, 0, '#6366F1', 4);
  drawArc(ctx, wheelCx, wheelCy, wheelR, 0, Math.PI / 2, '#F59E0B', 4);
  drawArc(ctx, wheelCx, wheelCy, wheelR, Math.PI / 2, Math.PI, '#10B981', 4);
  drawArc(ctx, wheelCx, wheelCy, wheelR, Math.PI, -Math.PI / 2, '#06B6D4', 4);

  // 12 Radial Spoke Tick Marks
  for (let i = 0; i < 12; i++) {
    const angle = (i * 30 - 90) * (Math.PI / 180);
    const x1 = wheelCx + (wheelR - 12) * Math.cos(angle);
    const y1 = wheelCy + (wheelR - 12) * Math.sin(angle);
    const x2 = wheelCx + wheelR * Math.cos(angle);
    const y2 = wheelCy + wheelR * Math.sin(angle);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Plotted User Reticle Beacon
  if (userVector) {
    const rawX = ((userVector.order ?? 50.0) - 50.0) / 50.0;
    const rawY = ((userVector.identity ?? 50.0) - 50.0) / 50.0;
    const distance = Math.min(1.0, Math.sqrt(rawX * rawX + rawY * rawY));
    const angle = Math.atan2(rawY, rawX);

    const beaconX = wheelCx + distance * wheelR * Math.cos(angle);
    const beaconY = wheelCy + distance * wheelR * Math.sin(angle);

    // Glowing Outer Halo
    ctx.strokeStyle = qColor.primary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(beaconX, beaconY, 16, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = qColor.glow;
    ctx.beginPath();
    ctx.arc(beaconX, beaconY, 16, 0, Math.PI * 2);
    ctx.fill();

    // Solid Center Pip
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(beaconX, beaconY, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. 6-Axis Dual-Pole Meters Section
  const startY = 940;
  const rowHeight = 98;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 18px "Outfit", sans-serif';
  ctx.fillText(isPt ? 'Detalhamento Dimensional de 6 Eixos' : '6-Axis Dimensional Breakdown', 80, startY - 24);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748B';
  ctx.font = '600 13px "Space Mono", monospace';
  ctx.fillText(isPt ? 'PONTO MÉDIO (50%)' : 'MIDPOINT (50%)', CARD_WIDTH - 80, startY - 24);

  axisResults.forEach((res, idx) => {
    const y = startY + idx * rowHeight;
    const isLeftDominant = res.leftPercent >= res.rightPercent;
    const theme = AXIS_THEMES[res.axisId] || { left: '#6366F1', right: '#F59E0B' };

    const axisT = getAxisTranslation(res.axisId);
    const leftPole = isPt ? (axisT.leftPole || res.leftPole) : res.leftPole;
    const rightPole = isPt ? (axisT.rightPole || res.rightPole) : res.rightPole;
    const axisLabel = isPt ? (axisT.label || res.label) : res.label;
    const dominantPole = isLeftDominant ? leftPole : rightPole;

    // Pole Labels & Values
    ctx.textAlign = 'left';
    ctx.font = isLeftDominant ? '700 15px "Inter", sans-serif' : '500 15px "Inter", sans-serif';
    ctx.fillStyle = isLeftDominant ? '#FFFFFF' : '#94A3B8';
    ctx.fillText(`${leftPole} (${res.leftPercent}%)`, 80, y);

    ctx.textAlign = 'center';
    ctx.font = '700 12px "Space Mono", monospace';
    ctx.fillStyle = '#64748B';
    ctx.fillText(axisLabel.toUpperCase(), CARD_WIDTH / 2, y);

    ctx.textAlign = 'right';
    ctx.font = !isLeftDominant ? '700 15px "Inter", sans-serif' : '500 15px "Inter", sans-serif';
    ctx.fillStyle = !isLeftDominant ? '#FFFFFF' : '#94A3B8';
    ctx.fillText(`${rightPole} (${res.rightPercent}%)`, CARD_WIDTH - 80, y);

    // Track Background Pill
    const trackX = 80;
    const trackY = y + 10;
    const trackWidth = CARD_WIDTH - 160;
    const trackHeight = 16;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    roundRect(ctx, trackX, trackY, trackWidth, trackHeight, 8);
    ctx.fill();

    // Left Segment
    const leftWidth = (res.leftPercent / 100.0) * trackWidth;
    if (leftWidth > 0) {
      ctx.fillStyle = theme.left;
      roundRect(ctx, trackX, trackY, leftWidth, trackHeight, 8);
      ctx.fill();
    }

    // Right Segment
    const rightWidth = (res.rightPercent / 100.0) * trackWidth;
    if (rightWidth > 0) {
      ctx.fillStyle = theme.right;
      roundRect(ctx, trackX + trackWidth - rightWidth, trackY, rightWidth, trackHeight, 8);
      ctx.fill();
    }

    // Center Midpoint Divider Line
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(trackX + trackWidth / 2 - 1, trackY - 3, 2, trackHeight + 6);

    // Leaning Tag & Intensity Below Track
    const deviation = Math.abs(res.leftPercent - 50.0).toFixed(1);
    ctx.textAlign = 'left';
    ctx.font = '600 12px "Space Mono", monospace';
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText(isPt ? `+${deviation}% Inclinando para ${dominantPole}` : `+${deviation}% Leaning ${dominantPole}`, 80, trackY + 34);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 12px "Space Mono", monospace';
    ctx.fillText(`[${res.intensity.toUpperCase()}]`, CARD_WIDTH - 80, trackY + 34);
  });

  // 7. Shadow Archetype Note (Blindspot Insight)
  if (shadow) {
    const shadowBoxY = 1580;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    roundRect(ctx, 80, shadowBoxY, CARD_WIDTH - 160, 52, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    roundRect(ctx, 80, shadowBoxY, CARD_WIDTH - 160, 52, 14);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748B';
    ctx.font = '700 12px "Space Mono", monospace';
    ctx.fillText(isPt ? 'PONTO CEGO SOMBRA:' : 'SHADOW BLINDSPOT:', 108, shadowBoxY + 32);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '600 15px "Outfit", sans-serif';
    ctx.fillText(isPt ? `O ${shadowName} (${shadow.code})` : `The ${shadowName} (${shadow.code})`, isPt ? 310 : 275, shadowBoxY + 32);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#64748B';
    ctx.font = '700 13px "Space Mono", monospace';
    ctx.fillText(isPt ? `${shadow.compatibility}% menor alinhamento` : `${shadow.compatibility}% least aligned`, CARD_WIDTH - 108, shadowBoxY + 32);
  }

  // 8. Footer Section
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.moveTo(80, 1800);
  ctx.lineTo(CARD_WIDTH - 80, 1800);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 14px "Inter", sans-serif';
  ctx.fillText(isPt ? 'SISTEMA DE AUTOCONHECIMENTO BÚSSOLA ARQUETÍPICA' : 'ARCHETYPAL COMPASS SELF-KNOWLEDGE SYSTEM', 80, 1845);

  ctx.textAlign = 'right';
  ctx.fillStyle = qColor.primary;
  ctx.font = '700 14px "Space Mono", monospace';
  ctx.fillText(isPt ? 'DESCUBRA SEU ARQUÉTIPO' : 'DISCOVER YOUR ARCHETYPE', CARD_WIDTH - 80, 1845);

  return canvas;
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawArc(ctx, cx, cy, r, startAngle, endAngle, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(cx, cy, r, startAngle, endAngle);
  ctx.stroke();
}

/**
 * Triggers automatic download of the rendered 9:16 card as a PNG image.
 */
export async function downloadShareCard(data) {
  const canvas = await generateShareCardCanvas(data);
  const primaryName = data.matchResult?.primary?.name || 'archetype';
  const fileName = `archetypal-compass-${primaryName.toLowerCase().replace(/\\s+/g, '-')}-story.png`;

  const link = document.createElement('a');
  link.download = fileName;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
