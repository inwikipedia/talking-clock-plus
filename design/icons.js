const ICONS = {
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.2v5l3.2 1.9"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6 1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/>',
  volume:'<path d="M5 9.5v5h3.3l4.2 3.4V6.1L8.3 9.5H5Z"/><path d="M16 9a4.3 4.3 0 0 1 0 6"/><path d="M18.4 6.6a7.7 7.7 0 0 1 0 10.8"/>',
  bell:'<path d="M18 8.5a6 6 0 0 0-12 0c0 7-2.5 7-2.5 7h17S18 15.5 18 8.5Z"/><path d="M10 19.5h4"/>',
  play:'<path d="m9 7 8 5-8 5V7Z" fill="currentColor" stroke="none"/>',
  pause:'<path d="M8.5 7v10M15.5 7v10" stroke-width="2.7"/>',
  moon:'<path d="M20.1 15.2A8.3 8.3 0 0 1 8.8 3.9 8.3 8.3 0 1 0 20.1 15.2Z"/>',
  sun:'<circle cx="12" cy="12" r="3.6"/><path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5 17 7M7 17l-1.5 1.5"/>',
  calendar:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3.5v3M16 3.5v3M3.5 9.5h17"/>',
  repeat:'<path d="m17 2.8 3 3-3 3"/><path d="M4 11V9.5a3.7 3.7 0 0 1 3.7-3.7H20"/><path d="m7 21.2-3-3 3-3"/><path d="M20 13v1.5a3.7 3.7 0 0 1-3.7 3.7H4"/>',
  check:'<path d="m5 12.5 4.3 4.3L19 7"/>',
  chevronRight:'<path d="m9 5 7 7-7 7"/>',
  chevronDown:'<path d="m5 9 7 7 7-7"/>',
  shield:'<path d="M12 3 4.7 6v5.5c0 4.6 3 7.8 7.3 9.5 4.3-1.7 7.3-4.9 7.3-9.5V6L12 3Z"/><path d="m8.8 12 2.1 2.1 4.3-4.4"/>',
  sliders:'<path d="M4 7h6M14 7h6M4 17h3M11 17h9"/><circle cx="12" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r=".8" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r=".8" fill="currentColor" stroke="none"/><circle cx="4.5" cy="18" r=".8" fill="currentColor" stroke="none"/>',
  activity:'<path d="M3 12h4l2.2-6 4.1 12 2.2-6H21"/>',
  database:'<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/><path d="M4 11.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  download:'<path d="M12 3v12M7.5 10.5 12 15l4.5-4.5M4 20h16"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  mic:'<rect x="8" y="3" width="8" height="12" rx="4"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7"/>',
  monitor:'<rect x="3" y="4" width="18" height="13" rx="2.5"/><path d="M8 21h8M12 17v4"/>',
  edit:'<path d="M4 20h4l10.7-10.7a2.3 2.3 0 0 0 0-3.3l-.7-.7a2.3 2.3 0 0 0-3.3 0L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6.5 7l.8 13h9.4l.8-13M10 11v5M14 11v5"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  more:'<circle cx="5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.3" fill="currentColor" stroke="none"/>',
  activity2:'<path d="M5 19v-7h3v7M11 19V5h3v14M17 19v-10h3v10"/>',
  water:'<path d="M12 3s7 7.3 7 12a7 7 0 0 1-14 0c0-4.7 7-12 7-12Z"/>',
  sparkles:'<path d="m12 3 1.3 3.7L17 8l-3.7 1.3L12 13l-1.3-3.7L7 8l3.7-1.3L12 3ZM18.5 14l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2ZM5 14l.7 1.8 1.8.7-1.8.7L5 19l-.7-1.8-1.8-.7 1.8-.7L5 14Z"/>',
  heart:'<path d="M20.7 5.8a5.2 5.2 0 0 0-7.4 0L12 7.1l-1.3-1.3a5.2 5.2 0 0 0-7.4 7.4L12 21l8.7-7.8a5.2 5.2 0 0 0 0-7.4Z"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  message:'<path d="M4 5h16v12H9l-5 4V5Z"/>',
  palette:'<path d="M12 3a9 9 0 0 0 0 18h1.5a2 2 0 0 0 0-4H13a2 2 0 0 1 0-4h4.5A3.5 3.5 0 0 0 21 9.5C21 6 17 3 12 3Z"/><circle cx="7.5" cy="10" r=".8" fill="currentColor" stroke="none"/><circle cx="10" cy="6.8" r=".8" fill="currentColor" stroke="none"/><circle cx="14.5" cy="6.8" r=".8" fill="currentColor" stroke="none"/>',
  zap:'<path d="m13.5 2.8-9 10.7h7l-1 7.7 9-10.7h-7l1-7.7Z"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.2"/>',
  arrowUp:'<path d="M12 20V5M6.5 10.5 12 5l5.5 5.5"/>',
  keyboard:'<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M6.5 10h.1M10 10h.1M13.5 10h.1M17 10h.1M7 14h10"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'
};
function ic(name, cls=''){
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]||ICONS.clock}</svg>`;
}
function brandMark(){
  return `<span class="brand-mark"><svg viewBox="0 0 24 24" fill="none"><path d="M20.2 10.4a8.2 8.2 0 1 0-3.1 6.4L20.4 19l-1-3.8c.5-1.4.8-3 .8-4.8Z" stroke="#FFFDF8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 6.8v4.4l3 1.7" stroke="#FFFDF8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18.8" cy="5.2" r="2" fill="#FFB285"/></svg></span>`;
}
function brand(){
  return `<div class="brand">${brandMark()}<div><div class="brand-name">时语</div><div class="brand-en">TICKTALK</div></div></div>`;
}
