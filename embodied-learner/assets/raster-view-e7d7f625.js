// Display-only raster renderer. Every tick uses an actual HH spike timestamp.
export const RASTER_WINDOWS = [0.1, 0.25, 0.5, 1, 3];

export function rasterWindowSeconds() {
  const value = Number(document.getElementById('raster-window')?.value);
  return RASTER_WINDOWS.includes(value) ? value : 0.5;
}

export function drawSpikeRaster(canvas, raster, {
  windowSeconds = 0.5,
  selectedNeuron = 0,
  population = 'motor',
} = {}) {
  if (!canvas) return 0;
  const duration = RASTER_WINDOWS.includes(windowSeconds) ? windowSeconds : 0.5;
  const supplied = Array.isArray(raster?.trains) ? raster.trains : [];
  const rows = supplied.length ? supplied : Array.from(
    { length: population === 'motor' ? 16 : 1 },
    (_, index) => ({ index, times: [] }),
  );
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  const pixelWidth = Math.round(width * dpr);
  const pixelHeight = Math.round(height * dpr);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const end = Number.isFinite(raster?.endTime) ? raster.endTime : 0;
  const start = Math.max(0, end - duration);
  const right = Math.max(duration, end);
  const left = population === 'motor'
    ? (width < 390 ? 108 : 118)
    : (width < 390 ? 137 : 161);
  const top = 12;
  const bottom = 31;
  const plotWidth = Math.max(1, width - left - 16);
  const plotHeight = Math.max(rows.length, height - top - bottom);
  const rowHeight = plotHeight / rows.length;
  const x = time => left + (time - start) / (right - start) * plotWidth;
  const palette = population === 'motor'
    ? ['#087d80', '#376da1', '#8262a6', '#b47a24']
    : population === 'sensory' ? ['#317aa5', '#6c9ab7']
    : population === 'spinal' ? ['#8970a8', '#b09ac7']
    : ['#25846f', '#71ac9b'];

  ctx.textBaseline = 'middle';
  rows.forEach((row, index) => {
    ctx.fillStyle = row.index === selectedNeuron ? '#e3f0f1'
      : index % 2 ? '#f4f8fa' : '#fbfcfd';
    ctx.fillRect(0, top + index * rowHeight, width, rowHeight);
  });

  // Short windows need decimal precision; compact panels need fewer labels.
  const divisions = Math.max(1, Math.min(6, Math.floor(plotWidth / 72)));
  const decimals = duration < 0.5 ? 3 : duration < 3 ? 2 : 1;
  ctx.font = '12px "DM Sans", sans-serif';
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#e1e9ee';
  for (let index = 0; index <= divisions; index++) {
    const time = start + index * duration / divisions;
    const px = x(time);
    ctx.beginPath();
    ctx.moveTo(px, top);
    ctx.lineTo(px, height - bottom);
    ctx.stroke();
    ctx.fillStyle = '#738996';
    ctx.textAlign = index === divisions ? 'right' : index === 0 ? 'left' : 'center';
    ctx.fillText(time.toFixed(decimals), px, height - 14);
  }

  let count = 0;
  const legNames = ['FL', 'FR', 'RL', 'RR'];
  rows.forEach((row, rowIndex) => {
    const index = row.index ?? rowIndex;
    const selected = index === selectedNeuron;
    const cy = top + (rowIndex + 0.5) * rowHeight;
    const label = (population === 'motor'
      ? `${legNames[Math.floor(index / 4)]} ${index % 4 < 2 ? 'hip' : 'knee'} ${index % 2 ? '−' : '+'}`
      : row.shortLabel || row.label || row.id || `Neuron ${index + 1}`)
      .replace(/forward velocity/ig, 'forward v')
      .replace(/lateral velocity/ig, 'sideways v');
    ctx.fillStyle = selected ? '#105b68' : '#566f7d';
    ctx.font = `${selected ? '600' : '400'} 12px "DM Sans", sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(label, left - 10, cy, left - 14);
    ctx.strokeStyle = palette[(population === 'motor' ? Math.floor(index / 4) : rowIndex) % palette.length];
    ctx.lineWidth = selected ? 1.1 : 0.8;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    for (const time of row.times || []) {
      if (!Number.isFinite(time) || time < start || time > end) continue;
      const px = x(time);
      // A fresh subpath for every event: never join separate spikes.
      ctx.moveTo(px, cy - rowHeight * 0.31);
      ctx.lineTo(px, cy + rowHeight * 0.31);
      count++;
    }
    ctx.stroke();
    if (population === 'motor' && rowIndex > 0 && rowIndex % 4 === 0) {
      ctx.strokeStyle = '#cbd9e1';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, top + rowIndex * rowHeight);
      ctx.lineTo(width, top + rowIndex * rowHeight);
      ctx.stroke();
    }
  });
  if (end < duration) {
    ctx.strokeStyle = '#607f8e';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(x(end), top);
    ctx.lineTo(x(end), height - bottom);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (!count && end === 0) {
    ctx.fillStyle = '#7a919c';
    ctx.textAlign = 'center';
    ctx.font = '12px "DM Sans", sans-serif';
    ctx.fillText('Waiting for recorded spikes', left + plotWidth / 2, top + plotHeight / 2);
  }
  return count;
}
