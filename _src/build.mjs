// TADARO marketing site generator.
// Run: TADARO_CONTACT_EMAIL=<address> node _src/build.mjs
// Writes static HTML pages, 404.html, sitemap.xml and robots.txt to the repository root.
// The contact email is read from the environment so it is not stored in the source; without it, email links are left out.
// /privacy/ and /support/ are generated elsewhere (from the app's source texts) and are never touched here.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { T, FAQ } from './content.mjs';
import { SOL, SOL_ORDER, ABOUT } from './solutions.mjs';
import { GUIDES_AR, GUIDES_EN } from './guides.mjs';
const GUIDES = { ar: GUIDES_AR, en: GUIDES_EN };
const GUIDE_ORDER = Object.keys(GUIDES_AR);

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export const CFG = {
  site: 'https://tadaro.sdesigner.store',
  app: 'https://hr.sdesigner.store',
  ios: 'https://apps.apple.com/kw/app/id6842859874',
  android: 'https://play.google.com/store/apps/details?id=com.smartdesigner.tadaro',
  phone: '+96551451451',
  phoneDisplay: '+965\u00a051451451',
  wa: '96551451451',
  email: (process.env.TADARO_CONTACT_EMAIL || '').trim(),
  updated: '2026-12-06',
  published: '2026-12-06', // first publication date of the guides and solution pages
  version: '7',
  // Approximate exchange rates: units of each currency per 1 KWD. Display only (prices are set in KWD).
  // Update by hand from time to time; no live rate service is used.
  // USD is shown under every price; if you change its rate, update the '1 KWD ≈ … USD' note in price.fine (content.mjs).
  fx: { SAR: 12.2, AED: 11.95, QAR: 11.85, BHD: 1.225, OMR: 1.25, IQD: 4250, EGP: 163, JOD: 2.3, USD: 3.25 },
  // Countries offered in the trial form: [code, dial code, currency]. The structured data sets no areaServed: the platform is offered worldwide.
  countries: [['KW', '965', 'KWD'], ['SA', '966', 'SAR'], ['AE', '971', 'AED'], ['QA', '974', 'QAR'], ['BH', '973', 'BHD'], ['OM', '968', 'OMR'],
    ['IQ', '964', 'IQD'], ['EG', '20', 'EGP'], ['JO', '962', 'JOD'], ['SY', '963', 'USD']],
  // Official third-party profiles of TADARO, used as sameAs in the structured data. Add a listing here (e.g. its SaaSHub page) only once it is live and verified.
  profiles: ['https://apps.apple.com/kw/app/id6842859874'],
  // Names Google and other search engines may use for the site and the brand, in addition to TADARO.
  altNames: ['TADARO HR', 'تادارو', 'تدارو'],
};

/* ---------- Icons (stroke, 24px grid) ---------- */
const s = (p, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${p}</svg>`;
export const I = {
  users: s('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
  pin: s('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'),
  calendar: s('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>'),
  check2: s('<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>'),
  file: s('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>'),
  bell: s('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'),
  award: s('<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>'),
  shield: s('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'),
  building: s('<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>'),
  layers: s('<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>'),
  chart: s('<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>'),
  clock: s('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
  check: s('<path d="M20 6 9 17l-5-5"/>'),
  plus: s('<path d="M12 5v14M5 12h14"/>'),
  arrow: s('<path d="M5 12h14M13 5l7 7-7 7"/>', ' class="flip"'),
  chevron: s('<path d="m9 18 6-6-6-6"/>', ' class="flip"'),
  globe: s('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'),
  phone: s('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>'),
  mail: s('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
  menu: s('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  monitor: s('<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>'),
  smartphone: s('<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>'),
  coffee: s('<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v2M10 2v2M14 2v2"/>'),
  store: s('<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M2 7h20v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-2-1 2.7 2.7 0 0 1-2 1 2.7 2.7 0 0 1-2-1 2.7 2.7 0 0 1-2 1 2.7 2.7 0 0 1-2-1 2.7 2.7 0 0 1-2 1 2 2 0 0 1-2-2z"/>'),
  network: s('<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3M12 12V8"/>'),
  briefcase: s('<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>'),
  info: s('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>'),
  lock: s('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
  search: s('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
  home: s('<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>'),
  settings: s('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),
  minus: s('<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/>'),
  heart: s('<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'),
};
const f = (p) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${p}</svg>`;
export const LOGO = {
  apple: f('<path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/>'),
  android: f('<path d="M18.4395 5.5586c-.675 1.1664-1.352 2.3318-2.0274 3.498-.0366-.0155-.0742-.0286-.1113-.043-1.8249-.6957-3.484-.8-4.42-.787-1.8551.0185-3.3544.4643-4.2597.8203-.084-.1494-1.7526-3.021-2.0215-3.4864a1.1451 1.1451 0 0 0-.1406-.1914c-.3312-.364-.9054-.4859-1.379-.203-.475.282-.7136.9361-.3886 1.5019 1.9466 3.3696-.0966-.2158 1.9473 3.3593.0172.031-.4946.2642-1.3926 1.0177C2.8987 12.176.452 14.772 0 18.9902h24c-.119-1.1108-.3686-2.099-.7461-3.0683-.7438-1.9118-1.8435-3.2928-2.7402-4.1836a12.1048 12.1048 0 0 0-2.1309-1.6875c.6594-1.122 1.312-2.2559 1.9649-3.3848.2077-.3615.1886-.7956-.0079-1.1191a1.1001 1.1001 0 0 0-.8515-.5332c-.5225-.0536-.9392.3128-1.0488.5449zm-.0391 8.461c.3944.5926.324 1.3306-.1563 1.6503-.4799.3197-1.188.0985-1.582-.4941-.3944-.5927-.324-1.3307.1563-1.6504.4727-.315 1.1812-.1086 1.582.4941zM7.207 13.5273c.4803.3197.5506 1.0577.1563 1.6504-.394.5926-1.1038.8138-1.584.4941-.48-.3197-.5503-1.0577-.1563-1.6504.4008-.6021 1.1087-.8106 1.584-.4941z"/>'),
  play: f('<path d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z"/>'),
  windows: f('<path d="M0 0h11.377v11.372H0zm12.623 0H24v11.372H12.623zM0 12.623h11.377V24H0zm12.623 0H24V24H12.623z"/>'),
  whatsapp: f('<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>'),
};
export const MARK = `<svg viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="112" fill="#1A1A1A"/><circle cx="150" cy="176" r="26" fill="#FFF"/><rect x="200" y="152" width="186" height="48" rx="24" fill="#FFF"/><circle cx="150" cy="256" r="26" fill="#FFF"/><rect x="200" y="232" width="146" height="48" rx="24" fill="#FFF"/><circle cx="150" cy="336" r="26" fill="#9B9693"/><rect x="200" y="312" width="106" height="48" rx="24" fill="#9B9693"/></svg>`;

/* ---------- Helpers ---------- */
const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const wa = (msg) => `https://wa.me/${CFG.wa}?text=${encodeURIComponent(msg)}`;
const ext = 'target="_blank" rel="noopener"';
const PAGES = ['home', 'features', 'solutions', 'platforms', 'pricing', 'faq', 'contact'];
const slug = { home: '', features: 'features/', platforms: 'platforms/', pricing: 'pricing/', faq: 'faq/', contact: 'contact/', trial: 'trial/', solutions: 'solutions/', guides: 'guides/', about: 'about/' };
// Solution pages are keyed 'sol:<slug>', guide articles 'guide:<slug>'.
for (const k of SOL_ORDER) slug['sol:' + k] = `solutions/${k}/`;
for (const k of GUIDE_ORDER) slug['guide:' + k] = `guides/${k}/`;
// 'trial' is reached from the CTAs; guides and about from the footer and in-page links.
const ALL = [...PAGES, 'trial', 'guides', 'about', ...SOL_ORDER.map((k) => 'sol:' + k), ...GUIDE_ORDER.map((k) => 'guide:' + k)];
// Parent pages shown in breadcrumbs (between Home and the page).
const parentOf = (page) => (page.startsWith('sol:') ? ['solutions'] : page.startsWith('guide:') ? ['guides'] : []);
export const url = (lang, page) => (lang === 'ar' ? '/' : '/en/') + slug[page];
const abs = (lang, page) => CFG.site + url(lang, page);
const ticks = (items) => `<ul class="ticks">${items.map((x) => `<li>${I.check}<span>${x}</span></li>`).join('')}</ul>`;
const mailto = (subject) => `mailto:${CFG.email}${subject ? '?subject=' + encodeURIComponent(subject) : ''}`;

/* ---------- Device frames & product mocks ---------- */
const shot = (name, alt, eager = false) => `<div class="phone"><div class="screen"><img src="/assets/img/app-${name}-360.webp" srcset="/assets/img/app-${name}-360.webp 360w, /assets/img/app-${name}-720.webp 720w" sizes="(max-width: 640px) 45vw, 260px" width="360" height="708" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div></div>`;

const NAV = [['Dashboard', I.home], ['Employees', I.users], ['Documents', I.file], ['Employee Needs', I.check2], ['Penalties &amp; Deductions', I.minus], ['Bonuses &amp; Rewards', I.award], ['Work Schedule', I.calendar], ['Attendance', I.clock], ['Branches', I.building], ['Company Documents', I.briefcase], ['Notifications', I.bell], ['Settings', I.settings]];
const P = [
  ['Fatima Al-Ali', 'Accountant', 'FA', '#FEF3EE'], ['Huda Mansour', 'HR Officer', 'HM', '#EBF2FC'], ['Khalid Nasser', 'Warehouse Supervisor', 'KN', '#FBF1DC'],
  ['Mariam Yousef', 'Customer Service', 'MY', '#E7F3EC'], ['Noura Saleh', 'Receptionist', 'NS', '#F3EAF8'], ['Omar Haddad', 'Barista', 'OH', '#F0EEEC'],
];
const who = (p, sub) => `<div class="who"><i style="background:${p[3]}">${p[2]}</i><div>${p[0]}<small>${sub ?? p[1]}</small></div></div>`;
function browser(active, title, subtitle, body, label) {
  return `<figure class="browser" role="img" aria-label="${esc(label)}" style="margin:0"><div class="browser-bar"><div class="dots"><i></i><i></i><i></i></div><div class="url">hr.sdesigner.store</div></div>
<div class="app" aria-hidden="true"><div class="app-in"><div class="app-side"><div class="app-co"><i>T</i><div><b>TADARO Demo</b><small>HR Management</small></div></div>${NAV.map(([n, ic]) => `<div class="app-nav${n === active ? ' on' : ''}">${ic}${n}</div>`).join('')}</div>
<div class="app-main"><div class="app-top"><div><b>${title}</b><small>${subtitle}</small></div><div class="sp"></div><div class="app-bell">${I.bell}</div><div class="app-av">DR</div></div><div class="app-body">${body}</div></div></div></div></figure>`;
}
const tbl = (cols, rows) => `<table class="app-t"><thead><tr>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const tag = (cls, x) => `<span class="tag ${cls}">${x}</span>`;
const mock = {
  dashboard: (label) => browser('Dashboard', 'Dashboard', 'HR management overview', `<div class="app-h">Good morning, Demo</div>
<div class="app-stats"><div class="app-stat"><span>Employees</span><b>8</b><em class="t-mute">2 branches</em></div><div class="app-stat"><span>Currently on duty</span><b>5</b><em class="t-ok">Today</em></div><div class="app-stat"><span>Pending approval</span><b>3</b><em class="t-warn">Requests</em></div><div class="app-stat"><span>Expiring soon</span><b>2</b><em class="t-bad">Documents</em></div></div>
<div class="app-grid"><div class="app-card"><h5>Today’s attendance <small>Main Office</small></h5>${tbl(['Employee', 'First in', 'Status'], [[who(P[0]), '08:02', tag('t-ok', 'On duty')], [who(P[1]), '08:21', tag('t-warn', 'Late')], [who(P[3]), '07:55', tag('t-ok', 'On duty')], [who(P[4]), '—', tag('t-mute', 'Day off')]])}</div>
<div class="app-card"><h5>Needs attention</h5><div class="app-list"><div class="app-li">${tag('t-warn', 'Leave')}<div class="tx"><b>Annual leave · 5 days</b><small>Fatima Al-Ali · 13–17 Dec</small></div></div><div class="app-li">${tag('t-blue', 'Permission')}<div class="tx"><b>Late arrival</b><small>Omar Haddad · Salmiya Branch</small></div></div><div class="app-li">${tag('t-bad', 'Expired')}<div class="tx"><b>Civil Defense Certificate</b><small>Main Office · Company document</small></div></div></div></div></div>`, label),
  employees: (label) => browser('Employees', 'Employees', 'Manage your team', `<div class="app-tools"><div class="app-search">Search name, job title, employee number…</div><div class="app-chip on">All Locations</div><div class="app-chip">Main Office</div><div class="app-chip">Salmiya Branch</div><div class="app-btn">+ Add Employee</div></div>
<div class="app-card">${tbl(['Employee', 'Number', 'Location', 'Documents', 'Status'], [
    [who(P[0]), 'DEMO-002', 'Main Office', tag('t-ok', 'Valid'), tag('t-ok', 'Active')], [who(P[1]), 'DEMO-008', 'Main Office', tag('t-warn', 'Expiring Soon'), tag('t-ok', 'Active')],
    [who(P[2]), 'DEMO-005', 'Salmiya Branch', tag('t-ok', 'Valid'), tag('t-ok', 'Active')], [who(P[3]), 'DEMO-004', 'Salmiya Branch', tag('t-ok', 'Valid'), tag('t-blue', 'On Leave')],
    [who(P[4]), 'DEMO-006', 'Main Office', tag('t-bad', 'Expired'), tag('t-ok', 'Active')], [who(P[5]), 'DEMO-007', 'Salmiya Branch', tag('t-ok', 'Valid'), tag('t-ok', 'Active')]])}</div>`, label),
  attendance: (label) => browser('Attendance', 'Attendance', 'Daily status', `<div class="app-tools"><div class="app-chip on">Today</div><div class="app-chip">Main Office</div><div class="app-chip">Salmiya Branch</div><div style="flex:1"></div><div class="app-chip">‹ Previous</div><div class="app-chip">Next ›</div></div>
<div class="app-stats"><div class="app-stat"><span>Days present</span><b>21</b></div><div class="app-stat"><span>Late</span><b>3</b></div><div class="app-stat"><span>Total overtime</span><b>6:40</b></div><div class="app-stat"><span>Missing punch</span><b>1</b></div></div>
<div class="app-card">${tbl(['Employee', 'Expected', 'First in', 'Last out', 'Worked', 'Status'], [
    [who(P[0]), '08:00–16:00', '08:02', '16:05', '8:03', tag('t-ok', 'Work day')], [who(P[1]), '08:00–16:00', '08:21', '16:00', '7:39', tag('t-warn', 'Late')],
    [who(P[2]), '14:00–22:00', '13:52', '—', '—', tag('t-blue', 'On duty')], [who(P[5]), '06:00–14:00', '05:58', '13:20', '7:22', tag('t-acc', 'Early leave')]])}</div>`, label),
  requests: (label) => browser('Employee Needs', 'Employee Needs', 'Requests, tasks, and approvals', `<div class="app-tools"><div class="app-chip on">All</div><div class="app-chip">Pending</div><div class="app-chip">Approved</div><div class="app-chip">Completed</div><div style="flex:1"></div><div class="app-btn">+ New Request</div></div>
<div class="app-card">${tbl(['Employee', 'Request', 'Priority', 'Due Date', 'Status'], [
    [who(P[0]), 'Annual leave · 13–17 Dec', tag('t-mute', 'Medium'), '12 Dec', tag('t-warn', 'Pending')], [who(P[5]), 'Late arrival permission', tag('t-mute', 'Low'), '11 Dec', tag('t-warn', 'Pending')],
    [who(P[2]), 'Salary certificate', tag('t-acc', 'High'), '10 Dec', tag('t-blue', 'In Progress')], [who(P[3]), 'Uniform replacement', tag('t-mute', 'Low'), '8 Dec', tag('t-ok', 'Approved')],
    [who(P[4]), 'Short exit · 1 hour', tag('t-mute', 'Low'), '4 Dec', tag('t-ok', 'Completed')]])}</div>`, label),
  schedule: (label) => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const rows = [[0, 'MMMMMOO'], [1, 'MMMMMOO'], [2, 'EEEOEEE'], [5, 'MMOMMMM'], [3, 'OEEEEEO'], [4, 'MMMMOOM']];
    const cell = (c) => (c === 'M' ? '<div class="s-m">08–16</div>' : c === 'E' ? '<div class="s-e">14–22</div>' : '<div class="s-off">Off</div>');
    return browser('Work Schedule', 'Work Schedule', 'Shift roster by location', `<div class="app-tools"><div class="app-chip">Main Office</div><div class="app-chip on">Salmiya Branch</div><div style="flex:1"></div><div class="app-btn">+ Add Shift Block</div></div>
<div class="app-card"><h5>Shift Roster <small>6–12 Dec 2026</small></h5><div class="roster"><div class="rh"></div>${days.map((d) => `<div class="rh">${d}</div>`).join('')}${rows.map(([i, r]) => `<div class="rn">${P[i][0]}</div>${[...r].map(cell).join('')}`).join('')}</div></div>`, label);
  },
};

/* ---------- Page metadata ---------- */
const GUIDES_HUB = {
  ar: { metaTitle: 'أدلة الموارد البشرية والحضور للشركات | TADARO', desc: 'أدلة عملية بالعربية لأصحاب الشركات ومديري الموارد البشرية في الكويت والخليج: اختيار نظام HR، والحضور والانصراف، والمناوبات، وإدارة الفروع، والتكلفة.', h1: 'أدلة عملية لإدارة الموارد البشرية.', lead: 'مقالات مختصرة تساعدك على تنظيم الحضور والمناوبات والإجازات والمستندات، واختيار النظام المناسب لشركتك.' },
  en: { metaTitle: 'HR & Attendance Guides for Businesses | TADARO', desc: 'Practical guides for business owners and HR managers in Kuwait and the GCC: choosing HR software, attendance, shift scheduling, multi-branch teams and cost.', h1: 'Practical guides to running HR.', lead: 'Short, practical articles on attendance, shifts, leave and documents, and on choosing the right system for your company.' },
};
const GUI = {
  ar: { published: 'تاريخ النشر', updated: 'آخر تحديث', read: (n) => `${n} دقائق قراءة`, summary: 'الخلاصة', faq: 'أسئلة شائعة', sources: 'المصادر', related: 'حلول ذات صلة', more: 'أدلة أخرى', by: 'فريق TADARO', readGuide: 'اقرأ الدليل' },
  en: { published: 'Published', updated: 'Updated', read: (n) => `${n} min read`, summary: 'Key takeaways', faq: 'Frequently asked questions', sources: 'Sources', related: 'Related solutions', more: 'More guides', by: 'TADARO team', readGuide: 'Read the guide' },
};
const fmtDate = (lang, d) => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-u-nu-latn' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(d + 'T00:00:00Z'));
const strip = (x) => String(x).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
function meta(lang, page) {
  const t = T[lang];
  if (page.startsWith('sol:')) { const x = SOL[lang].pages[page.slice(4)]; return { title: x.metaTitle, desc: x.desc, name: strip(x.eyebrow) }; }
  if (page.startsWith('guide:')) { const x = GUIDES[lang][page.slice(6)]; return { title: x.metaTitle, desc: x.desc, name: x.title }; }
  if (page === 'solutions') return { title: SOL[lang].hub.metaTitle, desc: SOL[lang].hub.desc, name: t.nav.solutions };
  if (page === 'guides') return { title: GUIDES_HUB[lang].metaTitle, desc: GUIDES_HUB[lang].desc, name: t.nav.guides };
  if (page === 'about') return { title: ABOUT[lang].metaTitle, desc: ABOUT[lang].desc, name: t.nav.about };
  const m = t.meta[page] || t.meta.home;
  return { title: m.title, desc: m.desc, name: t.nav[page] };
}
const faqNode = (lang, items) => ({ '@type': 'FAQPage', inLanguage: lang, mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) });

/* ---------- Layout ---------- */
function head(lang, page, { noindex = false, title } = {}) {
  const t = T[lang], m = meta(lang, page);
  const ogImg = `${CFG.site}/assets/img/og-${lang}.png`;
  const ttl = title || m.title;
  const alternates = noindex ? '' : `<link rel="canonical" href="${abs(lang, page)}">
<link rel="alternate" hreflang="ar" href="${abs('ar', page)}">
<link rel="alternate" hreflang="en" href="${abs('en', page)}">
<link rel="alternate" hreflang="x-default" href="${abs('ar', page)}">
`;
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(ttl)}</title>
<meta name="description" content="${esc(m.desc)}">
${alternates}<meta name="robots" content="${noindex ? 'noindex' : 'index, follow, max-image-preview:large'}">
<meta name="theme-color" content="#F5F4F2">
<meta name="format-detection" content="telephone=no">
<meta property="og:type" content="${page.startsWith('guide:') ? 'article' : 'website'}">
<meta property="og:site_name" content="TADARO">
<meta property="og:title" content="${esc(ttl)}">
<meta property="og:description" content="${esc(m.desc)}">
<meta property="og:url" content="${abs(lang, page)}">
<meta property="og:image" content="${ogImg}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.ogAlt)}">
<meta property="og:locale" content="${lang === 'ar' ? 'ar_KW' : 'en_US'}">
<meta property="og:locale:alternate" content="${lang === 'ar' ? 'en_US' : 'ar_KW'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(ttl)}">
<meta name="twitter:description" content="${esc(m.desc)}">
<meta name="twitter:image" content="${ogImg}">
<meta name="apple-itunes-app" content="app-id=6842859874">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/assets/icons/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/${lang === 'ar' ? 'plex-arabic-700' : 'dm-serif-display'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/${lang === 'ar' ? 'plex-arabic-400' : 'inter-latin'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css?v=${CFG.version}">
<script src="/assets/js/site.js?v=${CFG.version}" defer></script>
${noindex ? '' : jsonld(lang, page)}
</head>`;
}

function jsonld(lang, page) {
  const t = T[lang];
  const contact = { '@type': 'ContactPoint', contactType: 'customer support', telephone: CFG.phone, availableLanguage: ['ar', 'en'] };
  if (CFG.email) contact.email = CFG.email;
  const A = ABOUT[lang], ORG = { '@id': `${CFG.site}/#org` };
  const logo = { '@type': 'ImageObject', '@id': `${CFG.site}/#logo`, url: `${CFG.site}/assets/icons/icon-512.png`, contentUrl: `${CFG.site}/assets/icons/icon-512.png`, width: 512, height: 512, caption: 'TADARO' };
  const org = { '@type': 'Organization', '@id': `${CFG.site}/#org`, name: 'TADARO', alternateName: CFG.altNames, description: A.short, disambiguatingDescription: A.disamb,
    url: `${CFG.site}/`, logo, image: { '@id': `${CFG.site}/#logo` }, sameAs: CFG.profiles, telephone: CFG.phone, contactPoint: [contact],
    knowsAbout: lang === 'ar' ? ['إدارة الموارد البشرية', 'الحضور والانصراف', 'جداول المناوبات', 'إدارة الإجازات'] : ['Human resources management', 'Time and attendance', 'Shift scheduling', 'Leave management'] };
  if (CFG.email) org.email = CFG.email;
  const site = { '@type': 'WebSite', '@id': `${CFG.site}/#website`, url: `${CFG.site}/`, name: 'TADARO', alternateName: CFG.altNames, description: A.short, inLanguage: ['ar', 'en'], publisher: ORG };
  const plans = [['STARTER', 12, 120], ['BUSINESS', 25, 250], ['PRO', 45, 450]];
  const screenshots = ['home', 'approve', 'documents', 'team', 'notifications'].map((n) => `${CFG.site}/assets/img/app-${n}-720.webp`);
  const app = { '@type': 'SoftwareApplication', '@id': `${CFG.site}/#software`, name: 'TADARO', alternateName: 'TADARO HR', applicationCategory: 'BusinessApplication', applicationSubCategory: 'Human Resources',
    operatingSystem: 'Web, Windows, macOS, iOS, Android', url: abs(lang, 'home'), description: t.meta.home.desc, disambiguatingDescription: A.disamb, inLanguage: lang, publisher: ORG, provider: ORG,
    image: { '@id': `${CFG.site}/#logo` }, screenshot: screenshots, featureList: A.featureList, softwareHelp: { '@type': 'CreativeWork', url: `${CFG.site}/support/` },
    downloadUrl: [CFG.ios, CFG.android], installUrl: CFG.app, sameAs: [CFG.ios, CFG.android], hasPart: [{ '@id': `${CFG.site}/#ios-app` }, { '@id': `${CFG.site}/#android-app` }],
    offers: plans.flatMap(([n, m, y]) => [
      { '@type': 'Offer', name: `${n} — ${t.price.monthly}`, price: m.toFixed(3), priceCurrency: 'KWD', url: abs(lang, 'pricing'), priceSpecification: { '@type': 'UnitPriceSpecification', price: m.toFixed(3), priceCurrency: 'KWD', billingDuration: 'P1M' } },
      { '@type': 'Offer', name: `${n} — ${t.price.yearly}`, price: y.toFixed(3), priceCurrency: 'KWD', url: abs(lang, 'pricing'), priceSpecification: { '@type': 'UnitPriceSpecification', price: y.toFixed(3), priceCurrency: 'KWD', billingDuration: 'P1Y' } },
    ]) };
  const iosApp = { '@type': 'MobileApplication', '@id': `${CFG.site}/#ios-app`, name: 'TADARO', alternateName: 'TADARO HR', operatingSystem: 'iOS 16.4', applicationCategory: 'BusinessApplication', applicationSubCategory: 'Human Resources',
    url: CFG.ios, installUrl: CFG.ios, downloadUrl: CFG.ios, sameAs: [CFG.ios], inLanguage: ['ar', 'en'], publisher: ORG, screenshot: screenshots, isPartOf: { '@id': `${CFG.site}/#software` }, offers: { '@type': 'Offer', price: '0', priceCurrency: 'KWD' } };
  const androidApp = { ...iosApp, '@id': `${CFG.site}/#android-app`, operatingSystem: 'Android', url: CFG.android, installUrl: CFG.android, downloadUrl: CFG.android, sameAs: [CFG.android] };
  const graph = [org, site];
  if (page === 'home' || page === 'pricing' || page === 'features' || page === 'platforms' || page.startsWith('sol:') || page.startsWith('guide:') || page === 'about') graph.push(app);
  if (page === 'home' || page === 'platforms' || page === 'about') graph.push(iosApp, androidApp);
  const m = meta(lang, page);
  if (page === 'faq') graph.push(faqNode(lang, FAQ[lang].flatMap((g) => g.items)));
  if (page.startsWith('sol:')) graph.push(faqNode(lang, SOL[lang].pages[page.slice(4)].faq));
  if (page === 'about') graph.push(faqNode(lang, ABOUT[lang].faq));
  if (page.startsWith('guide:')) {
    const g = GUIDES[lang][page.slice(6)];
    graph.push({ '@type': 'BlogPosting', '@id': abs(lang, page) + '#article', headline: g.title, description: g.desc, inLanguage: lang, datePublished: CFG.published, dateModified: CFG.updated,
      author: { '@id': `${CFG.site}/#org` }, publisher: { '@id': `${CFG.site}/#org` }, image: `${CFG.site}/assets/img/og-${lang}.png`, mainEntityOfPage: { '@id': abs(lang, page) + '#webpage' }, about: { '@id': `${CFG.site}/#software` } });
    if (g.faq?.length) graph.push(faqNode(lang, g.faq));
  }
  if (page !== 'home') {
    const trail = ['home', ...parentOf(page), page];
    graph.push({ '@type': 'BreadcrumbList', itemListElement: trail.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: meta(lang, p).name, item: abs(lang, p) })) });
  }
  const type = page === 'about' ? 'AboutPage' : (page === 'solutions' || page === 'guides') ? 'CollectionPage' : 'WebPage';
  graph.push({ '@type': type, '@id': abs(lang, page) + '#webpage', url: abs(lang, page), name: m.title, description: m.desc, inLanguage: lang, isPartOf: { '@id': `${CFG.site}/#website` }, dateModified: CFG.updated });
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
}

function header(lang, page) {
  const t = T[lang], other = lang === 'ar' ? 'en' : 'ar', op = page || 'home';
  const cur = (p) => (p === page ? ' aria-current="page"' : parentOf(page || '').includes(p) ? ' aria-current="true"' : '');
  const links = PAGES.filter((p) => p !== 'home').map((p) => `<li><a href="${url(lang, p)}"${cur(p)}>${t.nav[p]}</a></li>`).join(''); // the logo links home on desktop
  return `<a class="skip" href="#main">${t.skip}</a>
<header class="site-header"><div class="wrap nav">
<a class="brand" href="${url(lang, 'home')}" aria-label="TADARO — ${esc(t.nav.home)}">${MARK}<span>TADARO</span></a>
<nav aria-label="${esc(t.mainNav)}"><ul class="nav-links">${links}</ul></nav>
<div class="nav-end">
<a class="lang-link" href="${url(other, op)}" hreflang="${other}" lang="${other}">${I.globe}${t.otherLang}</a>
<a class="login" href="${CFG.app}" ${ext}>${t.login}</a>
<a class="btn btn-primary btn-sm" href="${url(lang, 'trial')}">${t.cta.trialShort}</a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="${esc(t.menu)}">${I.menu}</button>
</div></div>
</header>
<div class="mobile-menu" id="mobile-menu"><nav aria-label="${esc(t.menu)}"><ul>${PAGES.map((p) => `<li><a href="${url(lang, p)}"${cur(p)}>${t.nav[p]}${I.chevron}</a></li>`).join('')}
<li><a href="${url(other, op)}" hreflang="${other}" lang="${other}">${t.otherLang}${I.globe}</a></li></ul></nav>
<a class="btn btn-primary" href="${url(lang, 'trial')}">${t.cta.trial}</a><a class="btn btn-ghost" href="${CFG.app}" ${ext}>${t.login}</a></div>`;
}

function footer(lang) {
  const t = T[lang], other = lang === 'ar' ? 'en' : 'ar';
  return `<footer class="site-footer"><div class="wrap"><div class="f-grid">
<div class="f-brand"><a class="brand" href="${url(lang, 'home')}" aria-label="TADARO">${MARK}<span>TADARO</span></a><p>${t.footer.about}</p></div>
<div><h2>${t.footer.product}</h2><ul><li><a href="${url(lang, 'features')}">${t.nav.features}</a></li><li><a href="${url(lang, 'solutions')}">${t.nav.solutions}</a></li><li><a href="${url(lang, 'platforms')}">${t.nav.platforms}</a></li><li><a href="${url(lang, 'pricing')}">${t.nav.pricing}</a></li><li><a href="${url(lang, 'trial')}">${t.footer.trial}</a></li><li><a href="${CFG.app}" ${ext}>${t.login}</a></li></ul></div>
<div><h2>${t.footer.help}</h2><ul><li><a href="${url(lang, 'guides')}">${t.nav.guides}</a></li><li><a href="${url(lang, 'faq')}">${t.nav.faq}</a></li><li><a href="${url(lang, 'about')}">${t.nav.about}</a></li><li><a href="${url(lang, 'contact')}">${t.nav.contact}</a></li><li><a href="/support/#${lang}">${t.footer.support}</a></li><li><a href="/privacy/#${lang}">${t.footer.privacy}</a></li></ul></div>
<div><h2>${t.footer.contact}</h2><ul><li><a href="${wa(t.msg.general)}" ${ext}>WhatsApp</a></li><li><a href="tel:${CFG.phone}"><span class="ltr">${CFG.phoneDisplay}</span></a></li>${CFG.email ? `<li><a href="${mailto()}"><span class="ltr">${CFG.email}</span></a></li>` : ''}<li><a href="${url(other, 'home')}" hreflang="${other}" lang="${other}">${t.otherLang}</a></li></ul></div>
</div><div class="f-bottom"><span class="ltr">© 2026 TADARO</span><span>${t.footer.kwd}</span></div></div>
<a class="wa-float" href="${wa(t.msg.general)}" ${ext} aria-label="${esc(t.waFloat)}">${LOGO.whatsapp}<span>${t.waShort}</span></a></footer>`;
}

const layout = (lang, page, body) => `${head(lang, page)}
<body>
${header(lang, page)}
<main id="main">
${body}
</main>
${footer(lang)}
</body>
</html>
`;

/* ---------- Sections ---------- */
const pageHero = (lang, page, h1, lead, extra = '') => `<section class="page-hero"><div class="wrap">
<nav aria-label="${esc(T[lang].crumbs)}"><ol class="crumbs">${['home', ...parentOf(page)].map((p) => `<li><a href="${url(lang, p)}">${esc(meta(lang, p).name)}</a></li>`).join('')}<li aria-current="page">${esc(meta(lang, page).name)}</li></ol></nav>
<h1>${h1}</h1><p class="lead">${lead}</p>${extra}</div></section>`;

function hero(lang) {
  const t = T[lang], h = t.hero;
  return `<section class="hero"><div class="wrap hero-grid">
<div class="hero-copy">
<a class="offer-pill" href="${url(lang, 'pricing')}#offer"><b>${h.pillTag}</b>${h.pill}</a>
<h1>${h.h1}</h1>
<p class="lead">${h.lead}</p>
<div class="cta-row"><a class="btn btn-primary" href="${url(lang, 'trial')}">${t.cta.trial}${I.arrow}</a><a class="btn btn-ghost" href="${wa(t.msg.demo)}" ${ext}>${t.cta.demo}</a></div>
<ul class="hero-meta">${h.meta.map((x) => `<li>${I.check}${x}</li>`).join('')}</ul>
</div>
<div class="hero-visual">${mock.dashboard(t.alt.dashboard)}${shot('home', t.alt.appHome, true)}</div>
</div></section>`;
}

function chipsFor(lang, where) {
  const c = T[lang].chips;
  return `<div class="chips">${where.includes('w') ? `<span class="chip">${I.monitor}${c.web}</span>` : ''}${where.includes('m') ? `<span class="chip">${I.smartphone}${c.mobile}</span>` : ''}</div>`;
}

function bento(lang) {
  const b = T[lang].bento;
  return `<section class="section" id="features"><div class="wrap">
<div class="head reveal"><p class="eyebrow">${b.eyebrow}</p><h2 class="h2">${b.h2}</h2><p class="lead">${b.lead}</p></div>
<div class="bento">${b.items.map(([ic, h, p, where, cls]) => `<article class="card reveal ${cls || ''}"><div class="ico">${I[ic]}</div><h3>${h}</h3><p>${p}</p>${chipsFor(lang, where)}</article>`).join('')}</div>
<p style="margin-top:32px"><a class="link" href="${url(lang, 'features')}">${b.more}${I.arrow}</a></p>
</div></section>`;
}

function showcase(lang) {
  const t = T[lang], sc = t.showcase;
  const vis = {
    dashboard: () => mock.dashboard(t.alt.dashboard), employees: () => mock.employees(t.alt.employees), attendance: () => mock.attendance(t.alt.attendance),
    requests: () => mock.requests(t.alt.requests), schedule: () => mock.schedule(t.alt.schedule),
    employee: () => `<div class="phones">${shot('home', t.alt.appHome)}${shot('notifications', t.alt.appNotifications)}</div>`,
    manager: () => `<div class="phones">${shot('approve', t.alt.appApprove)}${shot('team', t.alt.appTeam)}</div>`,
  };
  return `<section class="section" id="showcase" style="background:var(--bg2)"><div class="wrap">
<div class="head center reveal"><p class="eyebrow">${sc.eyebrow}</p><h2 class="h2">${sc.h2}</h2><p class="lead">${sc.lead}</p></div>
<div class="tabs" role="tablist" aria-label="${esc(sc.tablist)}">${sc.tabs.map(([k, label], i) => `<button class="tab" type="button" role="tab" id="tab-${k}" aria-controls="panel-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${label}</button>`).join('')}</div>
${sc.tabs.map(([k, , h, p, items], i) => `<div class="panel" role="tabpanel" id="panel-${k}" aria-labelledby="tab-${k}"${i ? ' hidden' : ''}><div class="txt"><h3>${h}</h3><p>${p}</p>${ticks(items)}</div><div class="vis">${vis[k]()}</div></div>`).join('\n')}
</div></section>`;
}

function platformCards(lang) {
  const p = T[lang].platforms;
  const items = [
    ['web', I.globe, CFG.app], ['windows', LOGO.windows, url(lang, 'platforms') + '#install-windows'], ['macos', LOGO.apple, url(lang, 'platforms') + '#install-macos'],
    ['ios', LOGO.apple, CFG.ios], ['android', LOGO.android, CFG.android],
  ];
  return `<div class="plat">${items.map(([k, logo, href]) => {
    const c = p.cards[k], soon = k === 'android' && !CFG.android;
    const inner = `<span class="logo">${logo}</span><h3>${c[0]}</h3><p>${c[1]}</p><span class="status ${soon ? 'st-soon' : 'st-ok'}">${soon ? p.soon : p.available}</span>`;
    return soon ? `<div class="card reveal">${inner}</div>` : `<a class="card reveal" href="${href}"${/^https?:/.test(href) ? ' ' + ext : ''}>${inner}</a>`;
  }).join('')}</div><p class="plat-note">${I.check}${p.same}</p>`;
}

function platformsSection(lang) {
  const p = T[lang].platforms;
  return `<section class="section" id="platforms" style="background:var(--bg2)"><div class="wrap">
<div class="head center reveal"><p class="eyebrow">${p.eyebrow}</p><h2 class="h2">${p.h2}</h2><p class="lead">${p.lead}</p></div>
${platformCards(lang)}
<p style="text-align:center;margin-top:24px"><a class="link" href="${url(lang, 'platforms')}">${p.more}${I.arrow}</a></p>
</div></section>`;
}

function pricing(lang, full = false) {
  const t = T[lang], pr = t.price;
  // Approximate US dollar equivalent, always shown under the KWD price. Display only: plans are priced and billed in KWD.
  const usd = (kwd) => Math.round(kwd * CFG.fx.USD).toLocaleString('en-US');
  const plans = [['STARTER', 12, 120, 20, 1], ['BUSINESS', 25, 250, 50, 3], ['PRO', 45, 450, 100, 10]];
  const cards = plans.map(([n, m, y, emp, br]) => {
    const featured = n === 'BUSINESS';
    const msgM = pr.planMsg(n, 'monthly', m), msgY = pr.planMsg(n, 'yearly', y);
    return `<article class="price reveal${featured ? ' featured' : ''}">${featured ? `<span class="badge">${pr.recommended}</span>` : ''}
<h3>${n}</h3><p class="for">${pr.for[n]}</p>
<div class="amount"><b class="num monthly-only">${m}</b><b class="num yearly-only">${y}</b><span>${pr.cur} <span class="monthly-only">/ ${pr.perMonth}</span><span class="yearly-only">/ ${pr.perYear}</span></span></div>
<p class="usd"><span class="monthly-only">${pr.fxApprox} <bdi>${usd(m)}</bdi> ${pr.usdName} / ${pr.perMonth}</span><span class="yearly-only">${pr.fxApprox} <bdi>${usd(y)}</bdi> ${pr.usdName} / ${pr.perYear}</span></p>
<p class="fx" data-m="${m}" data-y="${y}" hidden></p>
<p class="per"><span class="monthly-only">${pr.orYearly(y)}</span><span class="yearly-only">${pr.twoFree}</span></p>
<ul class="limits"><li>${I.users}${pr.upTo(emp)}</li><li>${I.building}${pr.branches(br)}</li></ul>
<p class="incl">${pr.allIncluded}</p>
<a class="btn ${featured ? 'btn-light' : 'btn-ghost'} btn-block" href="${wa(msgM)}" data-wa-monthly="${wa(msgM)}" data-wa-yearly="${wa(msgY)}" ${ext}>${pr.startPlan(n)}</a>
</article>`;
  }).join('');
  const ent = `<article class="price reveal"><h3>ENTERPRISE</h3><p class="for">${pr.for.ENTERPRISE}</p>
<div class="amount custom"><b>${pr.custom}</b></div><p class="per">${pr.customNote}</p>
<ul class="limits"><li>${I.users}${pr.over100}</li><li>${I.building}${pr.asNeeded}</li></ul>
<p class="incl">${pr.allIncluded}</p>
<a class="btn btn-ghost btn-block" href="${wa(t.msg.enterprise)}" ${ext}>${pr.quote}</a></article>`;
  const fxData = Object.fromEntries(Object.entries(CFG.fx).filter(([c]) => c !== 'USD').map(([c, r]) => [c, [r, t.fxSym[c]]]));
  const fxOpts = `<option value="KWD">${pr.fxBase}</option>` + Object.keys(CFG.fx).filter((c) => c !== 'USD').map((c) => `<option value="${c}">${t.fxNames[c]}</option>`).join('');
  return `<div data-pricing data-fx="${esc(JSON.stringify(fxData))}" data-fx-approx="${esc(pr.fxApprox)}" data-fx-msg="${esc(pr.fxMsg)}" data-per-m="${esc(pr.perMonth)}" data-per-y="${esc(pr.perYear)}">${full ? `<h2 class="sr-only">${pr.plansTitle}</h2>` : ''}
<div class="toggle-wrap"><div class="toggle" role="group" aria-label="${esc(pr.billing)}" data-billing-toggle><button type="button" data-mode="monthly" aria-pressed="true">${pr.monthly}</button><button type="button" data-mode="yearly" aria-pressed="false">${pr.yearly}</button></div><span class="save">${pr.saveBadge}</span>
<label class="fx-bar js-only">${I.globe}<span>${pr.fxLabel}</span><select data-fx-select>${fxOpts}</select></label></div>
<div class="prices">${cards}${ent}</div>
${full ? `<div class="included reveal"><div><h3>${pr.inclTitle}</h3><p style="color:var(--muted);margin-top:12px">${pr.inclLead}</p></div><ul>${pr.inclItems.map((x) => `<li>${I.check}<span>${x}</span></li>`).join('')}</ul></div>` : ''}
<p class="fine">${pr.fine}</p></div>`;
}

function pricingSection(lang) {
  const pr = T[lang].price;
  return `<section class="section" id="pricing"><div class="wrap">
<div class="head center reveal"><p class="eyebrow">${pr.eyebrow}</p><h2 class="h2">${pr.h2}</h2><p class="lead">${pr.lead}</p></div>
${pricing(lang)}
</div></section>`;
}

function offer(lang) {
  const t = T[lang], o = t.offer;
  return `<section class="section-tight" id="offer"><div class="wrap"><div class="offer reveal">
<div><p class="eyebrow" style="color:#BDB7B2">${o.eyebrow}</p><h2>${o.h2}</h2><p>${o.p}</p>
<div class="cta-row"><a class="btn btn-light" href="${url(lang, 'trial')}">${t.cta.trial}${I.arrow}</a><a class="btn btn-outline-light" href="${wa(t.msg.demo)}" ${ext}>${t.cta.demo}</a></div></div>
<ul>${o.items.map((x) => `<li>${I.check}${x}</li>`).join('')}</ul>
</div></div></section>`;
}

function steps(lang) {
  const x = T[lang].steps;
  return `<section class="section"><div class="wrap">
<div class="head reveal"><p class="eyebrow">${x.eyebrow}</p><h2 class="h2">${x.h2}</h2></div>
<div class="steps">${x.items.map(([h, p]) => `<article class="card reveal"><h3>${h}</h3><p>${p}</p></article>`).join('')}</div>
</div></section>`;
}

const faqItems = (items) => items.map(([q, a]) => `<details><summary>${q}<span class="pm">${I.plus}</span></summary><div class="ans"><p>${a}</p></div></details>`).join('');
const faqList = (items) => `<div class="faq">${faqItems(items)}</div>`;

function faqSection(lang) {
  const t = T[lang];
  const all = FAQ[lang].flatMap((g) => g.items);
  return `<section class="section" id="faq" style="background:var(--bg2)"><div class="wrap">
<div class="head center reveal"><p class="eyebrow">${t.nav.faq}</p><h2 class="h2">${t.faqH2}</h2></div>
${faqList(t.faqHome.map((i) => all[i]))}
<p style="text-align:center;margin-top:32px"><a class="link" href="${url(lang, 'faq')}">${t.faqMore}${I.arrow}</a></p>
</div></section>`;
}

/* ---------- Pages ---------- */
const build = {
  // Short homepage: product first (real app screens near the top), then features, platforms, pricing, steps, FAQ and one closing offer.
  home: (lang) => [hero(lang), showcase(lang), bento(lang), platformsSection(lang), pricingSection(lang), steps(lang), faqSection(lang), offer(lang)].join('\n'),

  features: (lang) => {
    const t = T[lang], fp = t.featuresPage;
    const vis = {
      attendance: `<div class="phones">${shot('home', t.alt.appHome)}</div>`,
      requests: `<div class="phones">${shot('approve', t.alt.appApprove)}</div>`,
      documents: `<div class="phones">${shot('documents', t.alt.appDocuments)}</div>`,
      team: mock.employees(t.alt.employees), schedule: mock.schedule(t.alt.schedule), dashboard: mock.dashboard(t.alt.dashboard),
      notifications: `<div class="phones">${shot('notifications', t.alt.appNotifications)}</div>`,
      roles: `<div class="phones">${shot('team', t.alt.appTeam)}</div>`,
      records: mock.requests(t.alt.requests),
    };
    const rows = fp.sections.map(([k, eyebrow, h, p, items, where], i) => `<div class="fdetail${i % 2 ? ' rev' : ''}" id="${k}"><div class="txt reveal"><p class="eyebrow">${eyebrow}</p><h2>${h}</h2><p>${p}</p>${ticks(items)}${chipsFor(lang, where)}</div><div class="vis reveal">${vis[k]}</div></div>`).join('');
    const mark = (v) => (v ? `<td class="c y">${I.check}<span class="sr-only">${fp.yes}</span></td>` : `<td class="c n">—<span class="sr-only">${fp.no}</span></td>`);
    const matrix = `<div class="table-scroll reveal"><table class="matrix"><caption class="sr-only">${fp.matrixTitle}</caption><thead><tr><th scope="col">${fp.matrixCol}</th><th class="c" scope="col">${t.chips.web}</th><th class="c" scope="col">${t.chips.mobile}</th></tr></thead><tbody>${fp.matrix.map(([n, w, m]) => `<tr><th scope="row" style="font-weight:500">${n}</th>${mark(w)}${mark(m)}</tr>`).join('')}</tbody></table></div>`;
    return [pageHero(lang, 'features', fp.h1, fp.lead),
      `<section style="padding-bottom:40px"><div class="wrap">${rows}</div></section>`,
      `<section class="section" style="background:var(--bg2)"><div class="wrap"><div class="head reveal"><p class="eyebrow">${fp.matrixEyebrow}</p><h2 class="h2">${fp.matrixTitle}</h2><p class="lead">${fp.matrixLead}</p></div>${matrix}<p class="fine" style="text-align:start">${fp.matrixNote}</p></div></section>`,
      offer(lang)].join('\n');
  },

  platforms: (lang) => {
    const t = T[lang], pp = t.platformsPage;
    const store = `<div class="store-row"><a class="store-badge" href="${CFG.ios}" ${ext}><img src="/assets/img/app-store-badge.svg" width="144" height="48" alt="${esc(pp.badgeAlt)}"></a><a class="store-badge" href="${CFG.android}" ${ext}><img src="/assets/img/google-play-badge.svg" width="162" height="48" alt="${esc(pp.playAlt)}"></a></div>`;
    const guide = (id, logo, [h, p, arr]) => `<article class="card reveal" id="${id}"><h3>${logo}${h}</h3><p>${p}</p><ol class="steps-list">${arr.map((x) => `<li><span>${x}</span></li>`).join('')}</ol></article>`;
    return [pageHero(lang, 'platforms', pp.h1, pp.lead),
      `<section class="section-tight" style="padding-top:24px"><div class="wrap"><h2 class="sr-only">${t.platforms.h2}</h2>${platformCards(lang)}</div></section>`,
      `<section class="section" id="ios" style="background:var(--bg2)"><div class="wrap"><div class="grid-2" style="align-items:center;gap:clamp(32px,5vw,72px)"><div class="reveal"><p class="eyebrow">${pp.mobileEyebrow}</p><h2 class="h2">${pp.iosH2}</h2><p class="lead" style="margin-top:16px">${pp.iosLead}</p>${ticks(pp.iosItems)}${store}<p class="fine" style="text-align:start">${pp.iosNote}</p></div><div class="reveal"><div class="phones">${shot('home', t.alt.appHome)}${shot('documents', t.alt.appDocuments)}</div></div></div></div></section>`,
      `<section class="section" id="install"><div class="wrap"><div class="head reveal"><p class="eyebrow">${pp.installEyebrow}</p><h2 class="h2">${pp.installH2}</h2><p class="lead">${pp.installLead}</p></div>
<div class="guide">${guide('install-web', I.globe, pp.web)}${guide('install-windows', LOGO.windows, pp.windows)}${guide('install-macos', LOGO.apple, pp.macos)}${guide('install-android', LOGO.android, pp.android)}</div>
<div class="callout reveal">${I.info}<span>${pp.pwaNote}</span></div>
<p style="margin-top:28px"><a class="btn btn-primary" href="${CFG.app}" ${ext}>${pp.openApp}${I.arrow}</a></p></div></section>`,
      offer(lang)].join('\n');
  },

  pricing: (lang) => {
    const t = T[lang], pp = t.pricingPage;
    return [pageHero(lang, 'pricing', pp.h1, pp.lead),
      `<section class="section-tight" style="padding-top:24px"><div class="wrap">${pricing(lang, true)}</div></section>`,
      `<section class="section"><div class="wrap"><div class="head center reveal"><h2 class="h2">${pp.faqH2}</h2></div>${faqList(FAQ[lang].find((g) => g.id === 'pricing').items)}<p style="text-align:center;margin-top:32px"><a class="link" href="${url(lang, 'faq')}">${t.faqMore}${I.arrow}</a></p></div></section>`,
      offer(lang)].join('\n');
  },

  faq: (lang) => {
    const t = T[lang];
    return [pageHero(lang, 'faq', t.faqPage.h1, t.faqPage.lead),
      `<section class="section-tight"><div class="wrap">${FAQ[lang].map((g) => `<div class="faq faq-group" id="${g.id}"><h2>${g.title}</h2>${faqItems(g.items)}</div>`).join('')}</div></section>`,
      offer(lang)].join('\n');
  },

  contact: (lang) => {
    const t = T[lang], c = t.contactPage;
    const emailCard = CFG.email
      ? `<a class="card contact-card reveal" href="${mailto(c.mailSubject)}"><span class="ico">${I.mail}</span><b>${c.email}</b><span class="val">${CFG.email}</span><p>${c.emailP}</p></a>`
      : `<a class="card contact-card reveal" href="/support/#${lang}"><span class="ico">${I.mail}</span><b>${c.email}</b><span class="val">${c.emailFallback}</span><p>${c.emailP}</p></a>`;
    const cards = `<div class="contact-grid">
<a class="card contact-card wa reveal" href="${wa(t.msg.general)}" ${ext}><span class="ico">${LOGO.whatsapp}</span><b>WhatsApp</b><span class="val">${CFG.phoneDisplay}</span><p>${c.waP}</p></a>
<a class="card contact-card reveal" href="tel:${CFG.phone}"><span class="ico">${I.phone}</span><b>${c.phone}</b><span class="val">${CFG.phoneDisplay}</span><p>${c.phoneP}</p></a>
${emailCard}</div>`;
    const intents = `<div class="intents">${c.intents.map(([k, ic, h, p]) => `<a class="card intent reveal" href="${wa(t.msg[k])}" ${ext}><span class="ico">${I[ic]}</span><span class="tx"><b>${h}</b><span>${p}</span></span>${I.chevron}</a>`).join('')}</div>`;
    return [pageHero(lang, 'contact', c.h1, c.lead),
      `<section class="section-tight" style="padding-top:24px"><div class="wrap">${cards}</div></section>`,
      `<section class="section" style="background:var(--bg2)"><div class="wrap"><div class="head reveal"><p class="eyebrow">${c.intentsEyebrow}</p><h2 class="h2">${c.intentsH2}</h2><p class="lead">${c.intentsLead}</p></div>${intents}
<div class="callout reveal">${I.info}<span>${c.existing}</span></div></div></section>`,
      offer(lang)].join('\n');
  },
};

build.trial = (lang) => {
  const t = T[lang], tp = t.trialPage, plans = ['STARTER', 'BUSINESS', 'PRO', 'ENTERPRISE'];
  const opt = (x) => ` <span class="opt">(${tp.optional})</span>`;
  const field = (id, label, input, optional = false) => `<div class="field"><label for="f-${id}">${label}${optional ? opt() : ''}</label>${input}</div>`;
  const countries = `<option value="">${tp.choose}</option>` + CFG.countries.map(([c, dial]) => `<option value="${c}" data-dial="${dial}">${t.countries[c]}</option>`).join('') + `<option value="other">${t.countries.other}</option>`;
  const form = `<form class="card trial-form reveal" id="trial-form" data-wa="${CFG.wa}" data-title-trial="${esc(tp.msgTitle.trial)}" data-title-demo="${esc(tp.msgTitle.demo)}">
<h2>${tp.formTitle}</h2>
<fieldset class="seg"><legend>${tp.type}</legend><label><input type="radio" name="type" value="trial" checked><span>${tp.typeTrial}</span></label><label><input type="radio" name="type" value="demo"><span>${tp.typeDemo}</span></label></fieldset>
<div class="fields">
${field('name', tp.name, `<input id="f-name" name="name" type="text" autocomplete="name" required maxlength="80" data-label="${esc(tp.name)}">`)}
${field('company', tp.company, `<input id="f-company" name="company" type="text" autocomplete="organization" required maxlength="100" data-label="${esc(tp.company)}">`)}
${field('country', tp.country, `<select id="f-country" name="country" required data-label="${esc(tp.country)}">${countries}</select>`)}
${field('phone', tp.phone, `<input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required minlength="7" maxlength="20" pattern="[0-9+()\\s\\-]{7,20}" dir="ltr" placeholder="+965" data-label="${esc(tp.phone)}">`)}
${field('email', tp.email, `<input id="f-email" name="email" type="email" autocomplete="email" maxlength="120" dir="ltr" data-label="${esc(tp.email)}">`, true)}
${field('employees', tp.employees, `<select id="f-employees" name="employees" data-label="${esc(tp.employees)}">${tp.empOpts.map((o) => `<option>${o}</option>`).join('')}</select>`)}
${field('branches', tp.branches, `<input id="f-branches" name="branches" type="number" min="1" max="999" inputmode="numeric" dir="ltr" data-label="${esc(tp.branches)}">`, true)}
${field('plan', tp.plan, `<select id="f-plan" name="plan" data-label="${esc(tp.plan)}"><option value="">${tp.planUnsure}</option>${plans.map((n) => `<option value="${n}">${n}</option>`).join('')}</select>`)}
<div class="field wide"><label for="f-notes">${tp.notes}${opt()}</label><textarea id="f-notes" name="notes" rows="3" maxlength="500" placeholder="${esc(tp.notesPh)}" data-label="${esc(tp.notes)}"></textarea></div>
</div>
<button class="btn btn-primary btn-block" type="submit">${LOGO.whatsapp}${tp.submit}</button>
<p class="form-note">${I.lock}<span>${tp.privacy}</span></p>
<p class="form-sent" role="status" hidden>${I.check}<span>${tp.sent}</span></p>
<a class="btn btn-ghost btn-block form-go" href="${wa(t.msg.trial)}" ${ext} hidden>${LOGO.whatsapp}${tp.openWa}</a>
<noscript><p class="form-note">${tp.noscript} <a href="${wa(t.msg.trial)}" ${ext}>WhatsApp</a></p></noscript>
</form>`;
  const side = `<aside class="trial-side reveal"><h2>${tp.nextTitle}</h2><ol class="steps-list">${tp.next.map(([h, p]) => `<li><span><b>${h}</b><br>${p}</span></li>`).join('')}</ol>
<div class="card trial-direct"><b>${tp.direct}</b><div class="cta-row"><a class="btn btn-ghost btn-sm" href="${wa(t.msg.trial)}" ${ext}>${LOGO.whatsapp}${tp.directWa}</a><a class="btn btn-ghost btn-sm" href="tel:${CFG.phone}">${I.phone}<span class="ltr">${CFG.phoneDisplay}</span></a></div></div>
<ul class="ticks">${t.offer.items.map((x) => `<li>${I.check}<span>${x}</span></li>`).join('')}</ul></aside>`;
  return [pageHero(lang, 'trial', tp.h1, tp.lead), `<section class="section-tight" style="padding-top:24px"><div class="wrap trial-grid">${form}${side}</div></section>`].join('\n');
};

/* ---------- Solutions, guides and About ---------- */
const SHOT_ALT = { home: 'appHome', approve: 'appApprove', documents: 'appDocuments', team: 'appTeam', notifications: 'appNotifications' };
const visual = (lang, key) => {
  const [kind, name] = key.split(':'), t = T[lang];
  return kind === 'shot' ? `<div class="phones">${shot(name, t.alt[SHOT_ALT[name]])}</div>` : mock[name](t.alt[name]);
};
const solCard = (lang, k) => { const x = SOL[lang].pages[k]; return `<a class="card intent reveal" href="${url(lang, 'sol:' + k)}"><span class="ico">${I[x.icon]}</span><span class="tx"><b>${x.eyebrow}</b><span>${x.card}</span></span>${I.chevron}</a>`; };
const guideCard = (lang, k) => { const g = GUIDES[lang][k]; return `<a class="card guide-card reveal" href="${url(lang, 'guide:' + k)}"><span class="g-meta">${GUI[lang].read(g.readMin)}</span><b>${g.title}</b><span>${g.desc}</span><span class="link">${GUI[lang].readGuide}${I.arrow}</span></a>`; };
const answerBox = (label, text) => `<div class="answer reveal"><p class="eyebrow">${label}</p><p>${text}</p></div>`;
const heroCtas = (lang) => `<div class="cta-row" style="justify-content:center;margin-top:28px"><a class="btn btn-primary" href="${url(lang, 'trial')}">${T[lang].cta.trial}${I.arrow}</a><a class="btn btn-ghost" href="${wa(T[lang].msg.demo)}" ${ext}>${T[lang].cta.demo}</a></div>`;

build.solutions = (lang) => {
  const h = SOL[lang].hub, group = (g) => `<div class="intents">${SOL_ORDER.filter((k) => SOL[lang].pages[k].group === g).map((k) => solCard(lang, k)).join('')}</div>`;
  return [pageHero(lang, 'solutions', h.h1, h.lead),
    `<section class="section-tight" style="padding-top:24px"><div class="wrap"><h2 class="sub-h">${h.byNeed}</h2>${group('need')}<h2 class="sub-h">${h.byType}</h2>${group('type')}</div></section>`,
    `<section class="section" style="background:var(--bg2)"><div class="wrap"><div class="head reveal"><h2 class="h2">${h.guidesH2}</h2><p class="lead">${h.guidesLead}</p></div><div class="guide-grid">${GUIDE_ORDER.slice(0, 4).map((k) => guideCard(lang, k)).join('')}</div><p style="margin-top:28px"><a class="link" href="${url(lang, 'guides')}">${h.allGuides}${I.arrow}</a></p></div></section>`,
    offer(lang)].join('\n');
};

build.sol = (lang, k) => {
  const x = SOL[lang].pages[k], c = SOL[lang].common;
  const rows = x.sections.map(([h, p, items, vis], i) => `<div class="fdetail${i % 2 ? ' rev' : ''}"><div class="txt reveal"><h2>${h}</h2><p>${p}</p>${ticks(items)}</div><div class="vis reveal">${visual(lang, vis)}</div></div>`).join('');
  return [pageHero(lang, 'sol:' + k, x.h1, x.lead, heroCtas(lang)),
    `<section class="section-tight" style="padding-top:8px"><div class="wrap narrow">${answerBox(c.answerLabel, x.answer)}</div></section>`,
    `<section style="padding-bottom:40px"><div class="wrap">${rows}</div></section>`,
    `<section class="section-tight" style="background:var(--bg2)"><div class="wrap"><h2 class="h2 reveal">${c.audienceH2}</h2><ul class="aud reveal">${x.audience.map((a) => `<li>${I.check}<span>${a}</span></li>`).join('')}</ul></div></section>`,
    `<section class="section"><div class="wrap"><div class="head center reveal"><h2 class="h2">${c.faqH2}</h2></div>${faqList(x.faq)}</div></section>`,
    `<section class="section-tight" style="padding-top:0"><div class="wrap"><h2 class="sub-h">${c.relatedH2}</h2><div class="intents">${x.related.map((r) => solCard(lang, r)).join('')}</div><h2 class="sub-h">${c.guidesH2}</h2><div class="guide-grid">${x.guides.map((g) => guideCard(lang, g)).join('')}</div></div></section>`,
    offer(lang)].join('\n');
};

build.guides = (lang) => {
  const h = GUIDES_HUB[lang];
  return [pageHero(lang, 'guides', h.h1, h.lead),
    `<section class="section-tight" style="padding-top:24px"><div class="wrap"><div class="guide-grid">${GUIDE_ORDER.map((k) => guideCard(lang, k)).join('')}</div></div></section>`,
    offer(lang)].join('\n');
};

const block = ([type, v]) => {
  if (type === 'p') return `<p>${v}</p>`;
  if (type === 'h2') return `<h2>${v}</h2>`;
  if (type === 'ul' || type === 'ol') return `<${type}>${v.map((x) => `<li>${x}</li>`).join('')}</${type}>`;
  if (type === 'callout') return `<div class="callout">${I.info}<span>${v}</span></div>`;
  if (type === 'table') return `<div class="table-scroll"><table class="prose-t"><thead><tr>${v.head.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${v.rows.map((r) => `<tr>${r.map((x, i) => (i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
  throw new Error('Unknown block ' + type);
};

build.guide = (lang, k) => {
  const g = GUIDES[lang][k], u = GUI[lang];
  const metaLine = `<p class="g-dates"><span>${u.published}: <time datetime="${CFG.published}">${fmtDate(lang, CFG.published)}</time></span><span>${u.updated}: <time datetime="${CFG.updated}">${fmtDate(lang, CFG.updated)}</time></span><span>${u.read(g.readMin)}</span><span>${u.by}</span></p>`;
  const others = GUIDE_ORDER.filter((x) => x !== k).slice(0, 3);
  return [pageHero(lang, 'guide:' + k, g.title, g.desc, metaLine),
    `<section class="section-tight" style="padding-top:8px"><div class="wrap narrow"><article class="prose">
<div class="answer"><p class="eyebrow">${u.summary}</p><ul>${g.summary.map((x) => `<li>${x}</li>`).join('')}</ul></div>
${g.body.map(block).join('\n')}
${g.faq?.length ? `<h2>${u.faq}</h2>${faqList(g.faq)}` : ''}
${g.sources?.length ? `<h2>${u.sources}</h2><ol class="sources">${g.sources.map(([tt, href]) => `<li><a href="${href}" ${ext}>${tt}</a></li>`).join('')}</ol>` : ''}
</article></div></section>`,
    `<section class="section-tight" style="background:var(--bg2)"><div class="wrap"><h2 class="sub-h">${u.related}</h2><div class="intents">${g.related.map((r) => solCard(lang, r)).join('')}</div><h2 class="sub-h">${u.more}</h2><div class="guide-grid">${others.map((o) => guideCard(lang, o)).join('')}</div></div></section>`,
    offer(lang)].join('\n');
};

build.about = (lang) => {
  const a = ABOUT[lang];
  return [pageHero(lang, 'about', a.h1, a.lead),
    `<section class="section-tight" style="padding-top:8px"><div class="wrap narrow"><div class="prose">
<h2>${a.defH2}</h2><p>${a.def}</p>
<h2>${a.factsH2}</h2><div class="table-scroll"><table class="prose-t"><tbody>${a.facts.map(([l, v]) => `<tr><th scope="row">${l}</th><td>${v}</td></tr>`).join('')}</tbody></table></div>
<h2>${a.linksH2}</h2><ul>${a.links.map(([l, h]) => `<li>${l}: <a href="${h}" ${ext}><span class="ltr">${h.replace(/^https:\/\//, '').replace(/\/$/, '')}</span></a></li>`).join('')}</ul>
<h2>${a.brandH2}</h2><p>${a.brandLead}</p>
<div class="answer"><p class="eyebrow">${a.shortLabel}</p><p>${a.short}</p></div>
<div class="answer"><p class="eyebrow">${a.longLabel}</p><p>${a.long}</p></div>
<div class="brand-logo"><img src="/assets/icons/icon-512.png" width="96" height="96" alt="${esc(lang === 'ar' ? 'شعار TADARO' : 'TADARO logo')}" loading="lazy"><div><b>${a.logoLabel}</b><a class="link" href="/assets/icons/icon-512.png" download="tadaro-logo.png">${a.logoDl}${I.arrow}</a></div></div>
<h2>${SOL[lang].common.faqH2}</h2>${faqList(a.faq)}
</div></div></section>`,
    offer(lang)].join('\n');
};

/* ---------- Write ---------- */
function out(rel, html) {
  const p = join(ROOT, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, html);
}
for (const lang of ['ar', 'en']) {
  for (const page of ALL) out(url(lang, page).slice(1) + 'index.html', layout(lang, page, (build[page] || build[page.split(':')[0]])(lang, page.split(':')[1])));
}

// 404 (bilingual, not indexed)
{
  const a = T.ar.notFound, e = T.en.notFound;
  out('404.html', `${head('ar', 'home', { noindex: true, title: '404 — TADARO' })}
<body>
${header('ar', '')}
<main id="main"><section class="page-hero" style="padding-bottom:120px"><div class="wrap">
<p class="eyebrow" style="justify-content:center">404</p>
<h1>${a.h1}</h1><p class="lead">${a.p}</p>
<div class="cta-row"><a class="btn btn-primary" href="/">${a.home}</a><a class="btn btn-ghost" href="/support/">${T.ar.footer.support}</a></div>
<div lang="en" dir="ltr" style="margin-top:56px;font-family:Inter,sans-serif"><p class="lead">${e.p}</p><div class="cta-row"><a class="btn btn-ghost" href="/en/">${e.home}</a></div></div>
</div></section></main>
${footer('ar')}
</body>
</html>
`);
}

// sitemap.xml + robots.txt
{
  const alt = (p) => `<xhtml:link rel="alternate" hreflang="ar" href="${abs('ar', p)}"/><xhtml:link rel="alternate" hreflang="en" href="${abs('en', p)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${abs('ar', p)}"/>`;
  out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${ALL.flatMap((p) => ['ar', 'en'].map((l) => `<url><loc>${abs(l, p)}</loc><lastmod>${CFG.updated}</lastmod>${alt(p)}</url>`)).join('\n')}
<url><loc>${CFG.site}/privacy/</loc><lastmod>2026-12-04</lastmod></url>
<url><loc>${CFG.site}/support/</loc><lastmod>2026-12-04</lastmod></url>
</urlset>
`);
  out('robots.txt', `User-agent: *\nAllow: /\nDisallow: /_src/\n\nSitemap: ${CFG.site}/sitemap.xml\n`);
}
console.log(`Built ${ALL.length * 2} pages + 404, sitemap.xml, robots.txt${CFG.email ? '' : ' (no TADARO_CONTACT_EMAIL set: email links omitted)'}`);
