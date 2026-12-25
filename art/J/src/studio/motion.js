"use strict";

// Only the current glyph is changed. Material settings stay editable during playback.
const motion = { mode: "material", time: 0, speed: 1, playing: false };
const conditions={
  Intact:'Целый',Weathered:'Патина',Abandoned:'Покинут',
  Decaying:'Ветшание',Consecrated:'Освящение',Overgrown:'Заросли',
  Corrupted:'Сбой данных',Dissolving:'Распад',Eclipse:'Затмение'
};
const experiments=['off','material','noise','signal','flow','glitch','instability'];
const speeds=[.25,.5,1,1.5,2];
function hasEffects(m){
  if(m.lab!=='off')return true;
  return !!(m.stage&&m.intensity&&m.state!=='Intact'&&(m.transition||m.state!=='Weathered'));
}
function partTime(m,time){
  const elapsed=m.offset+(m.playing?Math.max(0,time-m.epoch)*m.rate:0);
  return m.loop?elapsed:Math.min(6,elapsed);
}
function active(m,t){
  return hasEffects(m)&&m.playing&&(m.loop||partTime(m,t)<6);
}
function setCondition(m,name,t){
  // No residual Lab transforms. Density, brightness and alphabet belong to the substrate.
  Object.assign(m,effectPresets.Stable,{state:name,lab:'off',epoch:t,offset:0,transition:false});
  m.playing=!['Intact','Weathered'].includes(name);
}
function phaseOf(m,t){
  const clock=partTime(m,t);
  const ramp=m.transition?(m.loop?(clock%6)/6:Math.min(1,clock/6)):1;
  return {clock,progress:m.stage*.01*ramp,power:m.intensity*.01};
}
function materialFrame(g, style, col, row, x, y, t) {
  if (!hasEffects(style)) return g;
  const phase = hash32(gridKey(style.effectSeed, col, row)) / uint32Range;
  const strip = Math.floor(row / 2);
  const band = hash32(gridKey(style.effectSeed, 0, strip)) / uint32Range;
  const wave = Math.sin(5.1*t - y*16 + Math.sin(x*5) + band);
  const sweep = ((t*.48 + 1 - y*.78 + x*.09) % 1 + 1) % 1;
  const pulse = Math.max(0, 1 - Math.abs(sweep - .5) * 8);
  const jitter = Math.sin(phase*37 + t*13);
  const strength = Math.min(1,t*5);
  const corrupt = style.shift/100, dissolve = style.fragmentation/100;
  const impulse = Math.max(0, Math.sin(t*5.2 + 17*band)) ** 5;
  g.dx += strength * (corrupt * (band < .5 ? -1 : 1) * (3.4*impulse + pulse)
    + style.jitter*.009*jitter + style.distortion*.006*wave);
  g.dy += strength * (style.jitter*.006*Math.cos(23*phase+t*11) - dissolve*(1+wave)*1.45);
  g.rotation += strength * style.rotation*.006*jitter;
  g.scale *= 1 + strength * style.scale*.0035*wave;
  const energy = Math.max(style.distortion,style.jitter,style.variation,style.shift,style.clusters,style.fragmentation)/100;
  if (phase < energy*(.19 + .56*pulse + corrupt*impulse)) {
    const k=gridKey(style.effectSeed,col,row);
    const step=Math.floor(t*(4+corrupt*9)+band);
    g.text=style.glyphs[hash32(k ^ Math.imul(step,0x9e3779b1)) % style.glyphs.length];
  }
  const gain = Math.max(.06,1+strength*(energy*(2.85*pulse+.26*wave) +
    corrupt*impulse*(phase<.42?-1:2.5) + style.variation*.009*jitter));
  g.color=glyphColor(parseInt(g.color.slice(1,3),16),gain);
  return g;
}
function animateGlyph(g, style, col, row, x, y, playback = motion, seedValue = settings.seed) {
  const { mode, time: t } = playback;
  if (!t || mode === "off") return g;
  if (mode === "material") return materialFrame(g,style,col,row,x,y,t);
  const mix = mode === "instability";
  const key = gridKey(style.effectSeed, col, row);
  const phase = hash32(key) / uint32Range;
  const ramp = Math.min(1, t * 5);
  const weight = style.part === "foundation" || style.part === "frame" ? 0.23 : 1;
  let gain = 1;
  function change(tick) {
    g.text = style.glyphs[hash32(key ^ Math.imul(tick, 0x9e3779b1)) % style.glyphs.length];
  }

  // Each cell has its own update frequency and persistence.
  if (mode === "noise" || mix) {
    const clock = t * (mix ? 1.15 : 1.5) * (0.25 + phase) + phase;
    const tick = Math.floor(clock);
    if (tick && (!mix || phase < 0.27 * weight)) {
      change(tick);
      gain += (mix ? 0.85 : 0.68) * sampleSigned(key, tick) * (1 - (clock - tick));
      if (!mix) g.dy += 0.18 * sampleSigned(key, tick + 9);
    }
  }

  // Slow, staggered signal losses. Positions and sizes stay fixed.
  if (mode === "signal" || mix) {
    const patch = gridKey(style.effectSeed, Math.floor(col / 4), Math.floor(row / 2));
    const clock = t * 0.32 + hash32(patch) / uint32Range;
    const step = Math.floor(clock);
    const envelope = Math.sin(Math.PI * (clock - step)) ** 4;
    const drift = sampleSigned(patch, step + 83) * envelope * weight;
    gain += (mix ? 0.36 : 0.74) * drift;
    if (phase < Math.abs(drift) * (mix ? 0.15 : 0.46)) {
      change(step + 9);
      if (drift < -0.5) gain *= 0.28;
    }
  }

  // Scene coordinates keep the pulse continuous as it crosses face boundaries.
  if (mode === "flow" || mix) {
    const front = (t / (mix ? 5.7 : 2.85)) % 1 * 1.65 - 0.22;
    const distance = y - front + 0.055 * Math.sin(9*x + t) + 0.09*x;
    const pulse = Math.exp(-Math.pow(distance / 0.063, 2)) * (mix ? 0.8 : 1);
    gain += 2.6 * pulse - 0.62 * Math.exp(-Math.pow((distance + 0.11) / 0.085, 2));
    if (!mix) g.dy += 0.52 * pulse;
    if (pulse > 0.22 + 0.28 * phase) change(Math.floor(t * 8));
  }

  if (mode === "glitch" || mix) {
    const interval = mix ? 2.85 : 1.32;
    const event = Math.floor(t / interval);
    const seed = hash32(seedValue ^ Math.imul(event + 1, 0x85ebca77));
    const age = t - event * interval - 0.1 - (interval - 0.5) * seed / uint32Range;
    if (age >= 0 && age < 0.29) {
      const cx = 0.24 * sampleSigned(seed, 17);
      const cy = 0.52 + 0.19 * sampleSigned(seed, 13);
      const width = 0.066 + 0.038 * sampleSigned(seed, 33);
      if (Math.abs(x - cx) < width && Math.abs(y - cy) < 0.024) {
        const strength = weight * Math.sin(Math.PI * age / 0.29);
        const direction = (seed & 1) ? 1 : -1;
        if (seed % 3 !== 0) g.dx += direction * strength * (age < 0.17 ? 0.72 : -0.24);
        gain += strength * (phase < 0.32 ? -0.76 : 1.85);
        change(seed + Math.floor(age * 14));
      }
    }
  }
  if (gain !== 1) g.color = glyphColor(parseInt(g.color.slice(1,3),16), Math.max(0, 1 + ramp * (gain - 1)));
  return g;
}
