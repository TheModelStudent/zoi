/* ===========================================================
   Zoi — SVG line icon set (Lucide-style, stroke = currentColor)
   Usage: Icon.svg('name', {size, sw, cls, fill})
   =========================================================== */
const ICONS = {
  // ---- UI / navigation ----
  grid: "<rect x='3' y='3' width='7' height='7' rx='1.5'/><rect x='14' y='3' width='7' height='7' rx='1.5'/><rect x='14' y='14' width='7' height='7' rx='1.5'/><rect x='3' y='14' width='7' height='7' rx='1.5'/>",
  habits: "<circle cx='12' cy='12' r='9'/><path d='M8.5 12.5l2.4 2.4 4.6-5'/>",
  parking: "<rect x='3' y='3' width='18' height='18' rx='4'/><path d='M9.5 17V7h3.6a3 3 0 0 1 0 6H9.5'/>",
  notes: "<path d='M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z'/><path d='M14 3v5h5'/><path d='M9 13h6'/><path d='M9 17h4'/>",
  settings: "<line x1='4' y1='8' x2='13' y2='8'/><circle cx='17' cy='8' r='2.4'/><line x1='20' y1='8' x2='20' y2='8'/><line x1='11' y1='16' x2='20' y2='16'/><circle cx='7' cy='16' r='2.4'/><line x1='4' y1='16' x2='4' y2='16'/>",
  plus: "<line x1='12' y1='5' x2='12' y2='19'/><line x1='5' y1='12' x2='19' y2='12'/>",
  minus: "<line x1='5' y1='12' x2='19' y2='12'/>",
  check: "<polyline points='20 6 9 17 4 12'/>",
  x: "<line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/>",
  search: "<circle cx='11' cy='11' r='7'/><line x1='21' y1='21' x2='16.65' y2='16.65'/>",
  bell: "<path d='M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9'/><path d='M13.7 21a2 2 0 0 1-3.4 0'/>",
  menu: "<line x1='3' y1='6' x2='21' y2='6'/><line x1='3' y1='12' x2='21' y2='12'/><line x1='3' y1='18' x2='21' y2='18'/>",
  chevronLeft: "<polyline points='15 18 9 12 15 6'/>",
  flame: "<path d='M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4.1 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z'/>",
  trophy: "<path d='M6 9H4.5a2.5 2.5 0 0 1 0-5H6'/><path d='M18 9h1.5a2.5 2.5 0 0 0 0-5H18'/><path d='M4 22h16'/><path d='M10 14.7V17c0 .6-.5 1-1 1.2C7.9 18.8 7 20.2 7 22'/><path d='M14 14.7V17c0 .6.5 1 1 1.2 1.1.6 2 2 2 3.8'/><path d='M18 2H6v7a6 6 0 0 0 12 0V2z'/>",
  pencil: "<path d='M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z'/><path d='M15 5l4 4'/>",
  trash: "<polyline points='3 6 5 6 21 6'/><path d='M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6'/><path d='M10 11v6'/><path d='M14 11v6'/><path d='M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2'/>",
  pin: "<line x1='12' y1='17' x2='12' y2='22'/><path d='M9 10.8a2 2 0 0 1-1.1 1.8l-1.8.9A2 2 0 0 0 5 15.2V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.8a2 2 0 0 0-1.1-1.7l-1.8-.9A2 2 0 0 1 15 10.8V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z'/>",
  clock: "<circle cx='12' cy='12' r='9'/><polyline points='12 7 12 12 15 14'/>",
  alert: "<path d='M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z'/><line x1='12' y1='9' x2='12' y2='13'/><line x1='12' y1='17' x2='12.01' y2='17'/>",
  info: "<circle cx='12' cy='12' r='9'/><line x1='12' y1='11' x2='12' y2='16'/><line x1='12' y1='8' x2='12.01' y2='8'/>",
  download: "<path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'/><polyline points='7 10 12 15 17 10'/><line x1='12' y1='15' x2='12' y2='3'/>",
  upload: "<path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'/><polyline points='17 8 12 3 7 8'/><line x1='12' y1='3' x2='12' y2='15'/>",
  rotate: "<polyline points='1 4 1 10 7 10'/><path d='M3.5 15a9 9 0 1 0 2.1-9.4L1 10'/>",
  sparkles: "<path d='M12 3l1.9 5.6L19.5 11l-5.6 1.9L12 19l-1.9-5.6L4.5 11l5.6-1.9z'/>",
  link: "<path d='M10 13a5 5 0 0 0 7.1 0l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7'/><path d='M14 11a5 5 0 0 0-7.1 0l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7'/>",
  calendar: "<rect x='3' y='4' width='18' height='17' rx='2'/><line x1='16' y1='2' x2='16' y2='6'/><line x1='8' y1='2' x2='8' y2='6'/><line x1='3' y1='10' x2='21' y2='10'/>",
  user: "<circle cx='12' cy='8' r='4'/><path d='M4 21a8 8 0 0 1 16 0'/>",
  palette: "<circle cx='13.5' cy='6.5' r='1.2' fill='currentColor' stroke='none'/><circle cx='17.5' cy='10.5' r='1.2' fill='currentColor' stroke='none'/><circle cx='8.5' cy='7.5' r='1.2' fill='currentColor' stroke='none'/><circle cx='6.5' cy='12.5' r='1.2' fill='currentColor' stroke='none'/><path d='M12 2a10 10 0 1 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-.9-.5-1.3-.3-.3-.5-.8-.5-1.2 0-1.1.9-2 2-2h2.4a4.6 4.6 0 0 0 4.6-4.6C22 5.5 17.5 2 12 2z'/>",
  database: "<ellipse cx='12' cy='5' rx='8' ry='3'/><path d='M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5'/><path d='M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6'/>",

  // ---- editor / formatting ----
  bold: "<path d='M6 4h7a4 4 0 0 1 0 8H6z'/><path d='M6 12h8a4 4 0 0 1 0 8H6z'/>",
  italic: "<line x1='19' y1='4' x2='10' y2='4'/><line x1='14' y1='20' x2='5' y2='20'/><line x1='15' y1='4' x2='9' y2='20'/>",
  underline: "<path d='M6 4v6a6 6 0 0 0 12 0V4'/><line x1='4' y1='21' x2='20' y2='21'/>",
  strike: "<path d='M16 4H9a3 3 0 0 0-2.8 4'/><path d='M14 12a4 4 0 0 1 0 8H6'/><line x1='4' y1='12' x2='20' y2='12'/>",
  highlight: "<path d='M9 11l-6 6v3h9l3-3'/><path d='M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4z'/>",
  list: "<line x1='8' y1='6' x2='21' y2='6'/><line x1='8' y1='12' x2='21' y2='12'/><line x1='8' y1='18' x2='21' y2='18'/><circle cx='3.5' cy='6' r='1.1' fill='currentColor' stroke='none'/><circle cx='3.5' cy='12' r='1.1' fill='currentColor' stroke='none'/><circle cx='3.5' cy='18' r='1.1' fill='currentColor' stroke='none'/>",
  listOrdered: "<line x1='10' y1='6' x2='21' y2='6'/><line x1='10' y1='12' x2='21' y2='12'/><line x1='10' y1='18' x2='21' y2='18'/><path d='M4 6h1v4'/><path d='M3.5 18.5c0-1 2-1.2 2-2.2s-1.2-1.1-1.8-.5'/>",
  checkSquare: "<polyline points='9 11 12 14 22 4'/><path d='M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11'/>",
  quote: "<path d='M9 7H5a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h2c0 2-1 3-3 3'/><path d='M20 7h-4a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h2c0 2-1 3-3 3'/>",
  code: "<polyline points='16 18 22 12 16 6'/><polyline points='8 6 2 12 8 18'/>",
  pilcrow: "<path d='M13 4v16'/><path d='M17 4v16'/><path d='M19 4H9.5a4.5 4.5 0 0 0 0 9H13'/>",
  divider: "<line x1='4' y1='12' x2='20' y2='12'/>",

  // ---- habit pictograms ----
  dumbbell: "<rect x='1.5' y='9' width='3' height='6' rx='1'/><rect x='19.5' y='9' width='3' height='6' rx='1'/><rect x='4.5' y='10.2' width='2.3' height='3.6' rx='.6'/><rect x='17.2' y='10.2' width='2.3' height='3.6' rx='.6'/><line x1='6.8' y1='12' x2='17.2' y2='12'/>",
  activity: "<polyline points='22 12 18 12 15 21 9 3 6 12 2 12'/>",
  book: "<path d='M4 19.5A2.5 2.5 0 0 1 6.5 17H20'/><path d='M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z'/>",
  droplet: "<path d='M12 2.7l5.7 5.6a8 8 0 1 1-11.4 0z'/>",
  waves: "<path d='M2 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0'/><path d='M2 14c2-2 4-2 6 0s4 2 6 0 4-2 6 0'/>",
  moon: "<path d='M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z'/>",
  sun: "<circle cx='12' cy='12' r='4'/><line x1='12' y1='2' x2='12' y2='5'/><line x1='12' y1='19' x2='12' y2='22'/><line x1='2' y1='12' x2='5' y2='12'/><line x1='19' y1='12' x2='22' y2='12'/><line x1='5' y1='5' x2='7' y2='7'/><line x1='17' y1='17' x2='19' y2='19'/><line x1='5' y1='19' x2='7' y2='17'/><line x1='17' y1='7' x2='19' y2='5'/>",
  leaf: "<path d='M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z'/><path d='M2 21c0-3 1.9-5.4 5.1-6'/>",
  ban: "<circle cx='12' cy='12' r='9'/><line x1='5.6' y1='5.6' x2='18.4' y2='18.4'/>",
  target: "<circle cx='12' cy='12' r='9'/><circle cx='12' cy='12' r='5'/><circle cx='12' cy='12' r='1.4' fill='currentColor' stroke='none'/>",
  bulb: "<path d='M9 18h6'/><path d='M10 22h4'/><path d='M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V18h6v-1.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z'/>",
  music: "<path d='M9 18V5l12-2v13'/><circle cx='6' cy='18' r='3'/><circle cx='18' cy='16' r='3'/>",
  heart: "<path d='M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21l7.7-7.6 1.1-1a5.5 5.5 0 0 0 0-7.8z'/>",
  bike: "<circle cx='5.5' cy='17.5' r='3.5'/><circle cx='18.5' cy='17.5' r='3.5'/><circle cx='15' cy='5' r='1'/><path d='M12 17.5V14l-3-3 4-3 3 4h2'/>",
  wallet: "<path d='M3 7a2 2 0 0 1 2-2h11v3'/><rect x='3' y='6' width='18' height='13' rx='2'/><circle cx='16.5' cy='12.5' r='1.3' fill='currentColor' stroke='none'/>",
  coffee: "<path d='M17 8h1a4 4 0 1 1 0 8h-1'/><path d='M3 8h14v6a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z'/><line x1='6' y1='2' x2='6' y2='4.5'/><line x1='10' y1='2' x2='10' y2='4.5'/><line x1='14' y1='2' x2='14' y2='4.5'/>",
  headphones: "<path d='M3 14v-2a9 9 0 0 1 18 0v2'/><path d='M19 13h-1v6h1a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2z'/><path d='M5 13h1v6H5a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2z'/>",
  sprout: "<path d='M7 20h10'/><path d='M12 20V9'/><path d='M12 9C12 6 9.5 4 6 4c0 3 2.5 5 6 5z'/><path d='M12 11c0-2.5 2-4.5 5-4.5 0 2.5-2 4.5-5 4.5z'/>",
  laptop: "<rect x='3' y='5' width='18' height='11' rx='2'/><line x1='2' y1='20' x2='22' y2='20'/>",
  apple: "<path d='M12 7c0-2 1.3-3.5 3.5-3.5 0 1.8-1 3-2.3 3.3'/><path d='M12 7c-1.6-1.2-4-1.2-5.5 0C4 9 4.4 14 7 17.5c1 1.4 2 2 3 2s2-.6 3-2c2.6-3.5 3-8.5.5-10.5-1.5-1.2-3.9-1.2-5.5 0z'/>",

  // ---- tasks / calendar / self-care / auth ----
  square: "<rect x='4' y='4' width='16' height='16' rx='4'/>",
  circle: "<circle cx='12' cy='12' r='9'/>",
  flag: "<path d='M4 21V4'/><path d='M4 4h13l-2.5 4 2.5 4H4'/>",
  zap: "<polygon points='13 2 4 14 12 14 11 22 20 10 12 10 13 2'/>",
  star: "<polygon points='12 2 15 8.6 22 9.3 17 14 18.3 21 12 17.5 5.7 21 7 14 2 9.3 9 8.6'/>",
  bed: "<path d='M2 6v14'/><path d='M2 13h18a2 2 0 0 1 2 2v5'/><path d='M2 17h20'/><path d='M6 13v-2a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2'/>",
  run: "<circle cx='14' cy='5' r='2'/><path d='M11 8l3 2 1 4 3 2'/><path d='M14 10l-3 1-2 4'/><path d='M9 21l2-4'/><path d='M4 13l3-1 2-3'/>",
  logout: "<path d='M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4'/><polyline points='16 17 21 12 16 7'/><line x1='21' y1='12' x2='9' y2='12'/>",
  mail: "<rect x='3' y='5' width='18' height='14' rx='2'/><polyline points='3 7 12 13 21 7'/>",
  lock: "<rect x='4' y='11' width='16' height='10' rx='2'/><path d='M8 11V8a4 4 0 0 1 8 0v3'/>",
  chevronRight: "<polyline points='9 6 15 12 9 18'/>",
  inbox: "<polyline points='22 12 16 12 14 15 10 15 8 12 2 12'/><path d='M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z'/>",
  heartPulse: "<path d='M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21l7.7-7.6 1.1-1a5.5 5.5 0 0 0 0-7.8z'/><path d='M3.5 12h4l1.5-3 2 5 1.5-2h4'/>",

  // ---- tasks / recurrence / productivity ----
  refresh: "<polyline points='23 4 23 10 17 10'/><polyline points='1 20 1 14 7 14'/><path d='M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15'/>",
  chart: "<line x1='4' y1='20' x2='20' y2='20'/><rect x='6' y='11' width='3' height='7' rx='1'/><rect x='11' y='6' width='3' height='12' rx='1'/><rect x='16' y='13' width='3' height='5' rx='1'/>",
  repeat: "<polyline points='17 1 21 5 17 9'/><path d='M3 11V9a4 4 0 0 1 4-4h14'/><polyline points='7 23 3 19 7 15'/><path d='M21 13v2a4 4 0 0 1-4 4H3'/>",
  infinity: "<path d='M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z'/>",
  listChecks: "<path d='m3 17 2 2 4-4'/><path d='m3 7 2 2 4-4'/><path d='M13 6h8'/><path d='M13 12h8'/><path d='M13 18h8'/>",
  tag: "<path d='M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z'/><circle cx='7.5' cy='7.5' r='1.1' fill='currentColor' stroke='none'/>",
  hash: "<line x1='4' y1='9' x2='20' y2='9'/><line x1='4' y1='15' x2='20' y2='15'/><line x1='10' y1='3' x2='8' y2='21'/><line x1='16' y1='3' x2='14' y2='21'/>",
  filter: "<polygon points='22 3 2 3 10 12.5 10 19 14 21 14 12.5 22 3'/>",
  chevronDown: "<polyline points='6 9 12 15 18 9'/>",
  chevronUp: "<polyline points='18 15 12 9 6 15'/>",
  grip: "<circle cx='9' cy='6' r='1' fill='currentColor' stroke='none'/><circle cx='9' cy='12' r='1' fill='currentColor' stroke='none'/><circle cx='9' cy='18' r='1' fill='currentColor' stroke='none'/><circle cx='15' cy='6' r='1' fill='currentColor' stroke='none'/><circle cx='15' cy='12' r='1' fill='currentColor' stroke='none'/><circle cx='15' cy='18' r='1' fill='currentColor' stroke='none'/>",
  alarm: "<circle cx='12' cy='13' r='8'/><path d='M12 9v4l2 2'/><path d='M5 3 2 6'/><path d='m22 6-3-3'/><path d='M6.4 18.7 4 21'/><path d='M17.6 18.7 20 21'/>",
  sunrise: "<path d='M12 2v6'/><path d='m4.9 10.9 1.4 1.4'/><path d='M2 18h2'/><path d='M20 18h2'/><path d='m19.1 10.9-1.4 1.4'/><path d='M22 22H2'/><path d='m8 6 4-4 4 4'/><path d='M16 18a4 4 0 0 0-8 0'/>",
  brain: "<path d='M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-5 .2 2.5 2.5 0 0 1-2.9-3 3 3 0 0 1-.3-5.6 2.5 2.5 0 0 1 1.3-4.2 2.5 2.5 0 0 1 2-3A2.5 2.5 0 0 1 9.5 2Z'/><path d='M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 5 .2 2.5 2.5 0 0 0 2.9-3 3 3 0 0 0 .3-5.6 2.5 2.5 0 0 0-1.3-4.2 2.5 2.5 0 0 0-2-3A2.5 2.5 0 0 0 14.5 2Z'/>",
  briefcase: "<rect x='2' y='7' width='20' height='14' rx='2'/><path d='M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16'/>",
  graduation: "<path d='M22 10 12 5 2 10l10 5 10-5Z'/><path d='M6 12v5c0 1 2.7 3 6 3s6-2 6-3v-5'/>",
  home: "<path d='M3 9.5 12 3l9 6.5'/><path d='M5 10v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10'/><path d='M9 21v-6h6v6'/>",
  cart: "<circle cx='8' cy='21' r='1'/><circle cx='19' cy='21' r='1'/><path d='M2 2h2l2.7 12.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L22 6H5.1'/>",
  phone: "<path d='M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2 4.1 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z'/>",
  plane: "<path d='M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z'/>",
  gift: "<rect x='3' y='8' width='18' height='4' rx='1'/><path d='M12 8v13'/><path d='M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7'/><path d='M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8'/><path d='M16.5 8a2.5 2.5 0 0 0 0-5C13 3 12 8 12 8'/>",
  camera: "<path d='M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z'/><circle cx='12' cy='13' r='3.5'/>",
  gamepad: "<line x1='6' y1='11' x2='10' y2='11'/><line x1='8' y1='9' x2='8' y2='13'/><line x1='15' y1='12' x2='15.01' y2='12'/><line x1='18' y1='10' x2='18.01' y2='10'/><rect x='2' y='6' width='20' height='12' rx='6'/>",
  pills: "<path d='m10.5 20.5 10-10a5 5 0 0 0-7-7l-10 10a5 5 0 0 0 7 7Z'/><path d='m8.5 8.5 7 7'/>",
  utensils: "<path d='M3 2v7c0 1.1.9 2 2 2a2 2 0 0 0 2-2V2'/><path d='M5 2v20'/><path d='M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7'/>",
  car: "<path d='m5 13 1.5-4.5A2 2 0 0 1 8.4 7h7.2a2 2 0 0 1 1.9 1.5L19 13'/><path d='M5 13h14a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1'/><path d='M6 18H5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1'/><circle cx='7.5' cy='17.5' r='1.5'/><circle cx='16.5' cy='17.5' r='1.5'/>",
  rocket: "<path d='M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9 0z'/><path d='m12 15-3-3a22 22 0 0 1 2-4 12.9 12.9 0 0 1 11-6c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2z'/><path d='M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0'/><path d='M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5'/>",
  film: "<rect x='2' y='3' width='20' height='18' rx='2'/><path d='M7 3v18M17 3v18M2 9h5M2 15h5M17 9h5M17 15h5'/>",
  shirt: "<path d='M20.4 3.5 16 2a4 4 0 0 1-8 0L3.6 3.5a2 2 0 0 0-1.3 2.2l.6 3.5a1 1 0 0 0 1 .8H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.1a1 1 0 0 0 1-.8l.6-3.5a2 2 0 0 0-1.3-2.2z'/>",
  users: "<path d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'/><circle cx='9' cy='7' r='4'/><path d='M22 21v-2a4 4 0 0 0-3-3.9'/><path d='M16 3.1a4 4 0 0 1 0 7.8'/>",
  paw: "<circle cx='11' cy='4' r='2'/><circle cx='18' cy='8' r='2'/><circle cx='20' cy='16' r='2'/><path d='M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.8 1Q6.5 17.5 4.5 16.8A3.5 3.5 0 0 1 5.5 10z'/>",
  smile: "<circle cx='12' cy='12' r='9'/><path d='M8 14s1.5 2 4 2 4-2 4-2'/><line x1='9' y1='9' x2='9.01' y2='9'/><line x1='15' y1='9' x2='15.01' y2='9'/>",
  folder: "<path d='M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z'/>",
  timer: "<line x1='10' y1='2' x2='14' y2='2'/><line x1='12' y1='14' x2='15' y2='11'/><circle cx='12' cy='14' r='8'/>",
  trendingUp: "<polyline points='22 7 13.5 15.5 8.5 10.5 2 17'/><polyline points='16 7 22 7 22 13'/>",
  clipboard: "<rect x='8' y='2' width='8' height='4' rx='1'/><path d='M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2'/>",
  mountain: "<path d='m8 3 4 8 5-5 5 15H2L8 3z'/>",
  checkCircle: "<path d='M22 11.1V12a10 10 0 1 1-5.9-9.1'/><polyline points='22 4 12 14 9 11'/>",

  dot: "<circle cx='12' cy='12' r='4'/>"
};

// Google "G" (multicolor, used in the sign-in button)
const GOOGLE_G = "<svg width='18' height='18' viewBox='0 0 48 48' aria-hidden='true'><path fill='#FFC107' d='M43.6 20.5H42V20H24v8h11.3C33.7 32.4 29.3 35 24 35c-6.1 0-11-4.9-11-11s4.9-11 11-11c2.8 0 5.4 1.1 7.3 2.8l5.7-5.7C33.5 6.5 29 5 24 5 13.5 5 5 13.5 5 24s8.5 19 19 19 19-8.5 19-19c0-1.3-.1-2.3-.4-3.5z'/><path fill='#FF3D00' d='M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c2.8 0 5.4 1.1 7.3 2.8l5.7-5.7C33.5 6.5 29 5 24 5 16.3 5 9.7 9.3 6.3 14.7z'/><path fill='#4CAF50' d='M24 43c5.2 0 9.9-1.9 13.4-5.1l-6.2-5.2C29.2 34.5 26.7 35 24 35c-5.3 0-9.7-2.6-11.3-6.9l-6.5 5C9.5 38.6 16.2 43 24 43z'/><path fill='#1976D2' d='M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.7l6.2 5.2C39.9 36.3 43 30.7 43 24c0-1.3-.1-2.3-.4-3.5z'/></svg>";
window.GOOGLE_G = GOOGLE_G;

// Apple logo (monochrome, inherits text color via currentColor)
const APPLE_LOGO = "<svg width='17' height='17' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'><path d='M17.05 12.04c-.03-2.6 2.12-3.85 2.22-3.91-1.21-1.77-3.1-2.01-3.77-2.04-1.6-.16-3.13.94-3.94.94-.81 0-2.07-.92-3.4-.9-1.75.03-3.36 1.02-4.26 2.58-1.82 3.16-.46 7.83 1.3 10.39.86 1.25 1.88 2.66 3.22 2.61 1.29-.05 1.78-.84 3.34-.84 1.56 0 2 .84 3.37.81 1.39-.02 2.27-1.28 3.12-2.54.98-1.46 1.39-2.87 1.41-2.94-.03-.01-2.7-1.04-2.73-4.12-.02-2.57 2.1-3.8 2.2-3.86M14.6 4.2c.71-.86 1.19-2.06 1.06-3.25-1.02.04-2.26.68-3 1.54-.66.76-1.24 1.98-1.08 3.15 1.14.09 2.31-.58 3.02-1.44'/></svg>";
window.APPLE_LOGO = APPLE_LOGO;

const Icon = {
  _wrap(inner, {size=20, sw=2, cls='', fill='none', style=''}={}){
    return `<svg class="icn ${cls}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="${fill}" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${style?` style="${style}"`:''}>${inner||ICONS.dot}</svg>`;
  },
  svg(name, opts){ return this._wrap(ICONS[name], opts); },
  has(name){ return !!ICONS[name]; }
};
window.Icon = Icon; window.ICONS = ICONS;

// curated list shown in the habit icon picker
const HABIT_ICON_SET = ['target','dumbbell','activity','run','droplet','book','leaf','apple','utensils','waves','moon','sun','sunrise','bulb','brain','heart','heartPulse','bike','music','coffee','headphones','laptop','briefcase','graduation','wallet','sprout','ban','pencil','code','pills','smile','users','home','paw','camera','mountain','rocket'];
window.HABIT_ICON_SET = HABIT_ICON_SET;
// curated list shown in the task icon picker
const TASK_ICON_SET = ['checkSquare','flag','target','star','zap','clipboard','briefcase','laptop','code','mail','phone','calendar','clock','alarm','cart','home','car','plane','utensils','coffee','dumbbell','run','book','graduation','wallet','gift','users','heart','pills','camera','film','gamepad','music','folder','rocket','sparkles','trendingUp','pencil'];
window.TASK_ICON_SET = TASK_ICON_SET;
// icons offered for note page icons
const NOTE_ICON_SET = ['notes','book','bulb','target','calendar','sparkles','heart','flame','code','music','leaf','sun','briefcase','rocket','clipboard','brain'];
window.NOTE_ICON_SET = NOTE_ICON_SET;

// resolve a habit's stored icon name to a valid one
window.iconName = (h) => (h && Icon.has(h.icon)) ? h.icon : 'target';
