/* ===========================================================
   Zoi — lightweight SVG charts (no dependencies)
   Each function returns an HTML/SVG markup string.
   Sizing strategy:
     • ring & doughnut  -> fixed px size (square)
     • bars & line      -> width:100%, fixed px height, x-labels as HTML
     • heatmap          -> width:100% (uniform scale), capped by max-width
   =========================================================== */
const Charts = {
  // progress ring; pct 0..1
  ring(pct, {size=120, stroke=12, track='var(--surface-3)', label=''}={}){
    const r = (size - stroke)/2;
    const c = 2*Math.PI*r;
    const off = c * (1 - Math.max(0,Math.min(1,pct)));
    const cx = size/2;
    const gid = 'rg'+Math.random().toString(36).slice(2,6);
    return `<svg class="chart-svg" viewBox="0 0 ${size} ${size}" style="width:${size}px;height:${size}px">
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="var(--accent)"/><stop offset="1" stop-color="var(--accent-2)"/>
      </linearGradient></defs>
      <circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${track}" stroke-width="${stroke}"/>
      <circle class="ring-fill" cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="url(#${gid})" stroke-width="${stroke}"
        stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}"
        transform="rotate(-90 ${cx} ${cx})" style="--circ:${c.toFixed(1)};--off:${off.toFixed(1)}"/>
      <text x="${cx}" y="${cx-2}" text-anchor="middle" dominant-baseline="middle" font-size="${size*0.22}" font-weight="800" fill="var(--text)">${Math.round(pct*100)}%</text>
      ${label?`<text x="${cx}" y="${cx+size*0.18}" text-anchor="middle" font-size="${size*0.1}" fill="var(--muted)">${label}</text>`:''}
    </svg>`;
  },

  // bars: data = [{label, value, color?}]
  bars(data, {height=190, max=null, fmt=(v)=>v}={}){
    if (!data.length) return Charts._empty(height);
    const W = 300, top = 6, bottom = 4;
    const mx = max != null ? max : Math.max(1, ...data.map(d=>d.value));
    const n = data.length;
    const gap = Math.min(8, W*0.02);
    const bw = (W - gap*(n-1)) / n;
    let bars = '';
    data.forEach((d,i)=>{
      const h = mx ? (d.value/mx) * (height-top-bottom) : 0;
      const x = i*(bw+gap);
      const y = height - bottom - h;
      const col = d.color || 'url(#barG)';
      bars += `<rect class="bar-rect" style="animation-delay:${i*55}ms" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(h,1).toFixed(1)}" rx="4" fill="${col}"><title>${d.label}: ${fmt(d.value)}</title></rect>`;
    });
    const svg = `<svg class="chart-svg" viewBox="0 0 ${W} ${height}" preserveAspectRatio="none" style="width:100%;height:${height}px;display:block">
      <defs><linearGradient id="barG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="var(--accent)"/><stop offset="1" stop-color="var(--accent-2)" stop-opacity=".7"/>
      </linearGradient></defs>${bars}</svg>`;
    const labels = `<div class="x-labels">${data.map(d=>`<span>${d.label}</span>`).join('')}</div>`;
    return `<div class="chart-box">${svg}${labels}</div>`;
  },

  // line: data = [{label, value}]; value normalized by max
  line(data, {height=200, max=1, fmt=(v)=>Math.round(v*100)+'%', showArea=true}={}){
    if (data.length < 2) return Charts._empty(height);
    const W = 300, padL = 2, padR = 2, top = 8, bottom = 8;
    const n = data.length;
    const innerW = W - padL - padR;
    const innerH = height - top - bottom;
    const X = i => padL + (i/(n-1))*innerW;
    const Y = v => top + (1 - Math.min(1, v/max)) * innerH;
    const pts = data.map((d,i)=>[X(i), Y(d.value)]);
    // smooth-ish polyline
    const path = pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
    const area = `${path} L ${pts[n-1][0].toFixed(1)} ${height-bottom} L ${pts[0][0].toFixed(1)} ${height-bottom} Z`;
    let grid='';
    for (let g=0; g<=4; g++){ const y=top+(g/4)*innerH; grid+=`<line x1="${padL}" y1="${y}" x2="${W-padR}" y2="${y}" stroke="var(--border)" stroke-width="1" vector-effect="non-scaling-stroke"/>`; }
    const dots = pts.map((p,i)=>`<circle class="line-dot" style="animation-delay:${700+i*22}ms" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3" fill="var(--accent-2)" vector-effect="non-scaling-stroke"><title>${data[i].label}: ${fmt(data[i].value)}</title></circle>`).join('');
    const svg = `<svg class="chart-svg" viewBox="0 0 ${W} ${height}" preserveAspectRatio="none" style="width:100%;height:${height}px;display:block">
      <defs><linearGradient id="lineArea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="var(--accent)" stop-opacity=".35"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/>
      </linearGradient></defs>
      ${grid}
      ${showArea?`<path class="line-area" d="${area}" fill="url(#lineArea)"/>`:''}
      <path class="line-draw" pathLength="1" d="${path}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
      ${dots}</svg>`;
    // sparse HTML labels
    const step = Math.ceil(n/6);
    const labs = data.map((d,i)=> (i%step===0||i===n-1) ? `<span>${d.label}</span>`:'').filter(Boolean);
    return `<div class="chart-box">${svg}<div class="x-labels spread">${labs.join('')}</div></div>`;
  },

  // doughnut: segments = [{label, value, color}]
  doughnut(segments, {size=150, stroke=22}={}){
    const total = segments.reduce((s,x)=>s+x.value,0);
    if (!total) return Charts._empty(size);
    const r = (size-stroke)/2, cx=size/2, c=2*Math.PI*r;
    let off = 0, arcs='';
    segments.forEach(s=>{
      const len = (s.value/total)*c;
      arcs += `<circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${s.color}" stroke-width="${stroke}"
        stroke-dasharray="${len.toFixed(2)} ${(c-len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 ${cx} ${cx})">
        <title>${s.label}: ${s.value}</title></circle>`;
      off += len;
    });
    return `<svg class="chart-svg" viewBox="0 0 ${size} ${size}" style="width:${size}px;height:${size}px;flex:0 0 auto">
      ${arcs}
      <text x="${cx}" y="${cx-1}" text-anchor="middle" dominant-baseline="middle" font-size="${size*0.2}" font-weight="800" fill="var(--text)">${total}</text>
      <text x="${cx}" y="${cx+size*0.15}" text-anchor="middle" font-size="${size*0.085}" fill="var(--muted)">total</text>
    </svg>`;
  },

  /* heatmap (GitHub-style). getIntensity(dateKey,date) -> 0..1 (or -1 = not scheduled). */
  heatmap(getIntensity, {weeks=18, weekStart=1, cell=13, gap=3, color='124,92,255'}={}){
    const today = new Date(); today.setHours(0,0,0,0);
    const start = D.startOfWeek(D.addDays(today, -7*(weeks-1)), weekStart);
    const cols = weeks;
    const W = 22 + cols*(cell+gap);
    const H = 16 + 7*(cell+gap);
    let cells='', monthLabels='', lastMonth=-1;
    for (let c=0;c<cols;c++){
      for (let r=0;r<7;r++){
        const date = D.addDays(start, c*7+r);
        if (date > today) continue;
        const key = D.key(date);
        const intensity = getIntensity(key, date);
        const x = 20 + c*(cell+gap);
        const y = 13 + r*(cell+gap);
        let fill;
        if (intensity < 0) fill = 'var(--surface-2)';
        else if (intensity === 0) fill = 'var(--surface-3)';
        else fill = `rgba(${color},${(0.28 + intensity*0.72).toFixed(2)})`;
        cells += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${fill}"><title>${D.shortDate(date)}${intensity>0?' · done':''}</title></rect>`;
        if (r===0){ const m=date.getMonth(); if(m!==lastMonth){ monthLabels+=`<text x="${x}" y="8" font-size="8" fill="var(--faint)">${date.toLocaleDateString(undefined,{month:'short'})}</text>`; lastMonth=m; } }
      }
    }
    let dowL='';
    for (let r=1;r<7;r+=2){ dowL += `<text x="0" y="${13 + r*(cell+gap)+cell-3}" font-size="8" fill="var(--faint)">${DOW_LABELS[(weekStart+r)%7]}</text>`; }
    return `<svg class="chart-svg heat" viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;max-width:${W*1.25}px">${monthLabels}${dowL}${cells}</svg>`;
  },

  _empty(h){
    return `<div class="chart-box" style="height:${h}px;display:grid;place-items:center;color:var(--faint);font-size:13px">Not enough data yet</div>`;
  }
};
window.Charts = Charts;
