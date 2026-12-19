/* SAC LEARN · Engineering Graphics — router, shell and pages */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const E = window.EG, PR = E.problems;
const app = $('#app');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k, d) { try { const v = localStorage.getItem('saceg:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('saceg:' + k, JSON.stringify(v)); } catch { } } };
const fill = window.DRAFT.fill;

/* ---------- icons (lucide) ---------- */
const IC = {
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  layers: '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  checks: '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
  cap: '<path d="M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  clap: '<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  ruler: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  right: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', left: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>', down: '<path d="m6 9 6 6 6-6"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  shuffle: '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', pen: '<path d="M12 20h9"/><path d="M16.4 3.6a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/>', eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>',
  yt: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>', globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 13h4M10 17h4"/>',
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .7-1.5l7-6a2 2 0 0 1 2.6 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  ext: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  wa: '<path fill="currentColor" stroke="none" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>',
  cube: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5"/><path d="M12 13v8"/>',
};
const ic = (n, w = 18) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;

/* ---------- theme ---------- */
const root = document.documentElement;
function setTheme(t) { root.dataset.theme = t; store.set('theme', t); window.dispatchEvent(new Event('themechange')); $$('[data-theme-btn]').forEach(b => { b.innerHTML = ic(t === 'dark' ? 'sun' : 'moon'); b.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'); }); }
setTheme(store.get('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

/* ---------- helpers ---------- */
function reveal(el) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('[data-reveal]', el).forEach(n => { n.style.transitionDelay = (n.dataset.reveal || 0) + 'ms'; io.observe(n); }); }
function toast(msg) { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); } t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 1800); }
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const topics = () => E.modules.flatMap(m => m.topics);
const topicOf = id => topics().find(t => t.id === id);
const doneSet = () => new Set(store.get('done', []));
const modPct = m => { const d = doneSet(); return Math.round(100 * m.topics.filter(t => d.has(t.id)).length / m.topics.length); };
const qText = p => typeof p.q === 'function' ? p.q(p.p) : fill(p.q || '', p.p || {});
const allProbs = () => Object.values(PR).filter(p => p.q);

/* mount embedded players and 3D scenes when they come near the screen */
function mountEmbeds(el) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const n = e.target; if (n.dataset.draw) { const p = PR[n.dataset.draw]; if (p) DRAFT.player(n, p, { q: !!p.q }); } if (n.dataset.anim) { const k = n.dataset.anim; if (k === 'quadrant') S3.foldScene(n, 'quadrant'); if (k === 'line3d') S3.foldScene(n, 'line'); if (k === 'solids') S3.solidViewer(n); } }), { rootMargin: '500px 0px' });
  $$('[data-draw],[data-anim]', el).forEach(n => { n.innerHTML = '<div class="embed-ph"></div>'; io.observe(n); });
}

/* ---------- shell ---------- */
const SAC_URL = 'https://saclearn.ksucet.in/';
const NAV = [['', 'Home', 'home'], ['animations', 'Animations', 'clap'], ['exam', 'Question papers', 'cap'], ['flashcards', 'Flashcards', 'layers'], ['quiz', 'Quiz', 'checks'], ['rules', 'Rules sheet', 'ruler'], ['about', 'About', 'info']];
const firstTopic = m => `#/topic/${m.topics[0].id}`;
function brand() { return `<a href="#/" class="brand" aria-label="SAC LEARN home"><img class="ksu" src="assets/ksucet.webp" alt="KSU CET" width="50" height="36"><span class="div" aria-hidden="true"></span><img class="sac" src="assets/sac-logo.webp" alt="SAC LEARN logo" width="36" height="36"><span><span class="t1">SAC LEARN</span><span class="t2">Engineering Graphics · S1</span></span></a>`; }
function modMenu(active) {
  return `<div class="mmenu" data-mm><button class="navicon mmenu-btn ${active === 'modules' ? 'on' : ''}" type="button" aria-haspopup="true" aria-expanded="false" data-label="Modules">${ic('book')}<span class="navicon-label">Modules</span><span class="mmenu-car">${ic('down', 14)}</span></button>
  <div class="mmenu-pop" role="menu"><div class="mmenu-rule" aria-hidden="true"></div>${E.modules.map(m => `<a role="menuitem" href="${firstTopic(m)}" class="mmenu-i"><span class="mmenu-n">${m.n}</span><span><b>${m.title}</b><small>${m.topics.length} topics · ${m.hours} hours</small></span></a>`).join('')}</div></div>`;
}
function header(active) {
  const links = NAV.map(([k, l, i], j) => `<a href="#/${k}" class="navicon ${active === k ? 'on' : ''}" aria-label="${l}" data-label="${l}">${ic(i)}<span class="navicon-label">${l}</span></a>${j === 0 ? modMenu(active) : ''}`).join('');
  return `<header class="site-header"><div class="bar">${brand()}<nav class="nav" aria-label="Main">${links}</nav><div class="hdr-right"><a class="btn sm back-sac" href="${SAC_URL}" target="_blank" rel="noopener noreferrer">${ic('left', 15)}<span class="l-full">Back to SAC</span><span class="l-short">SAC</span></a><button class="icon-btn" data-theme-btn></button><button class="icon-btn menu-btn" data-menu aria-label="Open menu">${ic('menu')}</button></div></div><div class="scroll-ruler" aria-hidden="true"><i></i></div></header>
  <div class="drawer" id="drawer"><div class="scrim" data-close></div><div class="sheet"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><b style="font-weight:500">Engineering Graphics</b><button class="icon-btn" data-close aria-label="Close menu">${ic('x')}</button></div>
  <a href="${SAC_URL}" target="_blank" rel="noopener noreferrer" class="dr-sac">${ic('left', 18)} Back to SAC</a>
  ${NAV.map(([k, l, i], j) => `<a href="#/${k}" class="${active === k ? 'on' : ''}">${ic(i)} ${l}</a>${j === 0 ? `<div class="dr-lbl">Modules</div><div class="dr-mods">${E.modules.map(m => `<a href="${firstTopic(m)}"><span class="mmenu-n">${m.n}</span>${m.title}</a>`).join('')}</div>` : ''}`).join('')}</div></div>`;
}
function footer() {
  return `<footer class="site"><div class="in"><div><b><span style="color:var(--accent)">©</span> 2026 SAC LEARN</b><span style="margin:0 8px;color:var(--subtle)">·</span>KSU CET Student Assist Cell</div><div class="foot-ics"><a class="foot-ic" href="https://www.instagram.com/ksu.cet/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram">${ic('insta', 20)}</a><span class="foot-ic off" title="YouTube (link coming soon)" aria-label="YouTube (link coming soon)">${ic('yt', 20)}</span><span class="foot-ic off" title="Email (link coming soon)" aria-label="Email (link coming soon)">${ic('mail', 20)}</span></div><div>Developed by <b>Rajath A</b></div></div></footer>`;
}
function wire() {
  $$('[data-theme-btn]').forEach(b => { b.innerHTML = ic(root.dataset.theme === 'dark' ? 'sun' : 'moon'); b.onclick = () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'); });
  const dr = $('#drawer'); if (dr) { $('[data-menu]').onclick = () => dr.classList.add('open'); $$('[data-close]', dr).forEach(x => x.onclick = () => dr.classList.remove('open')); $$('a', dr).forEach(a => a.addEventListener('click', () => dr.classList.remove('open'))); }
  const mm = $('[data-mm]');
  if (mm) {
    const btn = $('.mmenu-btn', mm), set = o => { mm.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); };
    btn.onclick = e => { e.stopPropagation(); set(matchMedia('(hover:hover)').matches ? true : !mm.classList.contains('open')); };
    mm.addEventListener('mouseenter', () => matchMedia('(hover:hover)').matches && set(true)); mm.addEventListener('mouseleave', () => matchMedia('(hover:hover)').matches && set(false));
    $$('a', mm).forEach(x => x.addEventListener('click', () => set(false)));
    document.addEventListener('click', ev => { if (!mm.isConnected) return; if (!mm.contains(ev.target)) set(false); }); document.addEventListener('keydown', ev => { if (ev.key === 'Escape') set(false); });
  }
  let lastY = scrollY; const h = $('.site-header'), sr = $('.scroll-ruler i');
  window.onscroll = () => { if (!h) return; const y = scrollY; h.style.transform = y > lastY && y > 300 ? 'translateY(-100%)' : ''; lastY = y; if (sr) { const mx = document.documentElement.scrollHeight - innerHeight; sr.style.transform = `scaleX(${mx > 0 ? Math.min(1, y / mx) : 0})`; } };
  window.onscroll();
}
function page(active, html, title) {
  DRAFT.stopAll();
  app.innerHTML = header(active) + `<main id="main"><div class="page-in">${html}</div></main>` + footer();
  wire(); const m = $('#main'); reveal(m); stagger(m);
  document.title = (title ? title + ' · ' : '') + 'Engineering Graphics · SAC LEARN';
  return m;
}

const STG = '.anim-card,.paper,.fg,.lk,.mod,.mode,.card.stg,.checklists>.card,.filters>.tab,.at-card,.attempt';
function stagger(el) { if (RM) return; $$(STG, el).forEach((n, i) => { if (n.hasAttribute('data-reveal')) return; n.classList.add('stg'); n.style.animationDelay = Math.min(i, 14) * 38 + 'ms'; }); }
/* ---------- router ---------- */
let prevKey = null;
function route() {
  const parts = (location.hash.slice(1) || '/').split('/').filter(Boolean);
  const key = parts.join('/'); if (key === prevKey) return; prevKey = key;
  const go = () => { scrollTo(0, 0); render(parts); };
  if (!RM && document.startViewTransition && prevParts !== null) { const vt = document.startViewTransition(go); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(p => p && p.catch(() => { })); } else go();
  prevParts = parts;
}
let prevParts = null;
function render(parts) {
  ({ '': home, topic: topicPage, problem: problemPage, animations: animsPage, exam: examPage, flashcards: flashPage, quiz: quizPage, rules: rulesPage, about: aboutPage }[parts[0] || ''] || home)(parts.slice(1));
}
window.addEventListener('hashchange', route);

/* =============== HOME (landing + course) =============== */
const STORY = [
  ['An object in space', 'Every engineering drawing starts with a solid object and three planes at right angles: the vertical plane (VP), the horizontal plane (HP) and the profile plane (PP).'],
  ['Front view', 'Look at the object from the front. Parallel lines of sight carry every corner straight back to VP. What lands there is the front view.'],
  ['Top view', 'Look from above. The same object projects straight down onto HP to give the top view. Hidden edges are dashed.'],
  ['Side view', 'Look from the left. In first angle projection the object sits between you and the plane, so this view lands on the profile plane on the right.'],
  ['Fold HP down', 'Take the object away and turn HP clockwise about xy until it lies flat with VP. The top view now sits directly below the front view.'],
  ['Three views on one sheet', 'Swing the profile plane round into line with VP. The three views now lie on one sheet in first angle projection, the BIS standard. That is the whole idea of this course.'],
];
function home() {
  const n = { topics: topics().length, anims: allProbs().length + 4, quiz: E.quiz.length, flash: E.flash.length, papers: E.papers.length };
  const word = (w, d0) => [...w].map((ch, i) => `<span class="ch" style="animation-delay:${d0 + i * 35}ms">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
  const html = `<section class="story home-story" id="story"><div class="stage wrap">
    <div class="story-txt"><div style="display:flex;gap:8px;flex-wrap:wrap"><span class="chip">${E.code}</span><span class="chip">B.Tech 2024 · S1/S2</span><span class="chip ghost">Common to all branches</span></div>
    <h1 aria-label="Engineering Graphics">${word('Engineering', 120)}<br><em>${word('Graphics', 520)}</em></h1>
    <p class="lede fade-up" style="animation-delay:.8s">Every problem in the syllabus, drawn step by step in front of you. Change the numbers, predict the next step, and download the answer as a drawing sheet.</p>
    <div class="ctas fade-up" style="animation-delay:.95s"><a class="btn primary" href="#/topic/${E.modules[0].topics[0].id}">Start Module 1 ${ic('right', 16)}</a><a class="btn" href="#/exam">${ic('cap', 16)} Question papers</a></div>
    <div class="story-cap"><span class="label" data-sk>1 of 6</span><h2 data-sh>${STORY[0][0]}</h2><p class="step-txt" data-st>${STORY[0][1]}</p><div class="bar"><i></i></div><div class="sdots" role="tablist" aria-label="Story steps">${STORY.map((s, i) => `<button type="button" class="sd" data-sd="${i}" aria-label="${s[0]}"></button>`).join('')}</div></div></div>
    <canvas class="story-cv" aria-label="A machined block projected onto three planes, which then unfold into front, top and side views" role="img"></canvas>
  </div></section>
  <div class="wrap">
  <div class="stats">${[[E.modules.length, 'Modules'], [n.topics, 'Topics'], [n.anims, 'Animated constructions'], [n.papers, 'Question papers'], [n.quiz, 'Quiz questions'], [n.flash, 'Flashcards']].map(([v, l], i) => `<div data-reveal="${i * 60}"><b data-count="${v}">0</b><span>${l}</span></div>`).join('')}</div>
  <div class="sec-head"><div><span class="label">Syllabus</span><h2>Four modules</h2></div></div>
  <div class="mods">${E.modules.map((m, i) => `<article class="mod" data-reveal="${i * 70}"><div style="display:flex;justify-content:space-between;align-items:start"><span class="n">0${m.n}</span><span class="chip ghost">${m.hours + ' contact hours'}</span></div><h3>${m.title}</h3><p class="muted" style="margin:0;font-size:14.5px">${m.sum}</p><ul class="tp">${m.topics.map(t => `<li><a href="#/topic/${t.id}"><span>${t.title}</span><small>${t.internal ? 'Internal only' : (t.draws.length + t.prac.length) + ' drawings'}</small></a></li>`).join('')}</ul><div class="foot"><div style="display:flex;align-items:center;gap:10px;flex:1"><div class="prog"><i style="width:${modPct(m)}%"></i></div><span class="subtle" style="font-size:13px">${modPct(m)}% done</span></div><a class="btn sm" href="#/topic/${m.topics[0].id}">Open ${ic('right', 15)}</a></div></article>`).join('')}</div>
  <div class="sec-head"><div><span class="label">Study modes</span><h2>Ways to practise</h2></div></div>
  <div class="modes">
    <a class="mode big" href="#/animations" data-reveal><div class="mi">${ic('clap')}</div><h3>${n.anims} animated constructions</h3><p>Every worked example and practice question is drawn line by line with a pencil, set square and compass on screen. Pause, step back, scrub, or try your own values.</p><div class="anlist">${['Rotating line method', 'Traces', 'Three-stage solids', 'Sections and true shape', 'Development', 'Shortest path on a cone', 'Isometric of combinations', 'Four-centre method'].map(a => `<span class="chip ghost">${a}</span>`).join('')}</div></a>
    ${[['exam', 'cap', 'Question papers', 'Four KTU end semester papers (Dec 2024 to May 2026), the model paper, two CET internals and our practice papers, each with animated answers.'], ['quiz', 'checks', 'Quiz', `${n.quiz} questions with explanations.`], ['flashcards', 'layers', 'Flashcards', `${n.flash} cards for quick revision.`], ['rules', 'ruler', 'Rules sheet', 'Every rule and relation on one page, grouped by module.']].map(([k, i, h, p], j) => `<a class="mode" href="#/${k}" data-reveal="${j * 50}"><div class="mi">${ic(i)}</div><h3>${h}</h3><p>${p}</p></a>`).join('')}
  </div>
  <div class="sec-head"><div><span class="label">Assessment</span><h2>How the course is marked</h2></div></div>
  <div class="exam-grid">
    <div class="card" data-reveal><span class="label">End semester exam</span><h4 style="margin-top:6px">60 marks · 2 hrs 30 min</h4><div class="kv"><span>Questions</span><b>2 per module</b></div><div class="kv"><span>Answer</span><b>1 per module × 15</b></div><p class="muted" style="font-size:14px;margin:8px 0 0">Retain construction lines and show necessary dimensions. The drawing practice part of Module 1 and CAD are not asked in the ESE.</p></div>
    <div class="card" data-reveal="60"><span class="label">Continuous internal evaluation</span><h4 style="margin-top:6px">40 marks</h4>${[['Attendance', 5], ['Assignment', 10], ['Lab exam (CAD)', 5], ['Internal exam 1', 10], ['Internal exam 2', 10]].map(([a, b]) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`).join('')}</div>
    <div class="card" data-reveal="120"><span class="label">Course objectives</span><ol style="padding-left:18px;margin:10px 0 0;font-size:14.5px;color:var(--muted)">${E.objectives.map(o => `<li style="margin-bottom:6px">${o}</li>`).join('')}</ol><p class="subtle" style="font-size:13px;margin:10px 0 0">L:T:P:R ${E.ltpr} · ${E.credits} credits · Theory and lab</p></div>
  </div></div>`;
  const m = page('', html);
  document.title = 'Engineering Graphics · SAC LEARN';
  const sec = $('#story', m), bar = $('.bar i', sec), cap = $('.story-cap', sec); let cur = 0;
  const DUR = 28000; let t0 = performance.now();
  const prog = () => { if (RM) return 1; const u = ((performance.now() - t0) % DUR) / DUR; return Math.min(1, u / 0.93); };
  $$('[data-sd]', sec).forEach(b => b.onclick = () => { const k = +b.dataset.sd; t0 = performance.now() - ((k + .5) / 6.2) * 0.93 * DUR; });
  const cvEl = $('.story-cv', m); cvEl.style.transition = 'opacity .4s var(--ease)';
  S3.story($('.story-cv', m), () => { const p = prog(); bar.style.width = (p * 100) + '%'; const k = Math.min(5, Math.floor(p * 6.2)); if (k !== cur) { cur = k; cap.classList.add('swap'); setTimeout(() => { $('[data-sh]', cap).textContent = STORY[k][0]; $('[data-st]', cap).textContent = STORY[k][1]; $('[data-sk]', cap).textContent = `${k + 1} of 6`; cap.classList.remove('swap'); }, 160); } $$('[data-sd]', sec).forEach((d, i) => d.classList.toggle('on', i === k)); cvEl.style.opacity = !RM && ((performance.now() - t0) % DUR) / DUR > .975 ? 0 : 1; return p; });
  $$('[data-count]', m).forEach(b => { const v = +b.dataset.count; const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); const t0 = performance.now(); const f = t => { const u = Math.min(1, (t - t0) / 900); b.textContent = Math.round(v * (1 - Math.pow(1 - u, 3))); if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }); io.observe(b); });
}

/* =============== TOPIC =============== */
function sidebar(tid) {
  const d = doneSet();
  return `<aside class="side" aria-label="Modules and topics"><div class="side-t"><span class="label">Modules</span><span class="side-u">mm</span></div>${E.modules.map(m => { const open = m.topics.some(t => t.id === tid);
    return `<div class="m ${open ? 'open' : ''}"><button class="mh" type="button" aria-expanded="${open}"><span class="num">${m.n}</span><span class="mt"><b>${m.title}</b><small>${m.topics.length} topics · ${m.topics.filter(t => d.has(t.id)).length} done</small></span><span class="car">${ic('down', 14)}</span></button>
    <div class="tl"><div class="tl-in">${m.topics.map((t, i) => `<a href="#/topic/${t.id}" class="${t.id === tid ? 'on' : ''} ${d.has(t.id) ? 'done' : ''}" style="--i:${i}"><span class="tk" aria-hidden="true"><em>${i + 1}</em></span><span class="tx">${t.title}</span></a>`).join('')}</div></div></div>`; }).join('')}</aside>`;
}
function attemptCard(id, i, o = {}) {
  const p = PR[id]; if (!p) return '';
  return `<div class="attempt" data-att="${id}"><div class="at-q"><div class="at-meta"><span class="chip">${o.label || 'Question ' + (i + 1)}</span>${p.marks ? `<span class="chip ghost">${p.marks} marks</span>` : ''}${p.src ? `<span class="chip ghost">${p.src}</span>` : ''}</div><p>${qText(p)}</p></div><div class="at-ctl"><button class="btn sm" data-hint>${ic('bulb', 15)} Hint</button><button class="btn sm primary" data-show>${ic('eye', 15)} I have tried it, show the answer</button><a class="btn sm ghost-btn" href="#/problem/${id}">Open full screen</a></div><div class="at-hint" hidden></div><div class="at-ans" hidden></div></div>`;
}
function wireAttempts(el) {
  $$('[data-att]', el).forEach(card => {
    const p = PR[card.dataset.att];
    $('[data-hint]', card).onclick = () => { const h = $('.at-hint', card); if (!h.hidden) { h.hidden = true; return; } let d; try { d = p.build(p.p); } catch { d = { steps: [] }; } const ts = d.steps.map(s => s.t).filter(Boolean); h.innerHTML = `<b>Plan:</b> ${ts.slice(1, Math.min(ts.length, 4)).join(' → ')} …`; h.hidden = false; };
    $('[data-show]', card).onclick = e => { const a = $('.at-ans', card); if (!a.hidden) return; a.hidden = false; e.currentTarget.disabled = true; e.currentTarget.innerHTML = ic('check', 15) + ' Answer shown'; DRAFT.player(a, p, { q: false, autoplay: true }); };
  });
}
function topicPage([tid]) {
  const all = topics(), idx = all.findIndex(t => t.id === tid); if (idx < 0) return home();
  const t = all[idx], prev = all[idx - 1], next = all[idx + 1], tq = E.quiz.filter(q => q.t === t.id), mod = E.modules.find(m => m.n === t.m);
  const html = `<div class="wrap"><div class="with-side">${sidebar(t.id)}<div style="min-width:0"><div class="m-mods"><small>Jump to a topic</small><select data-jump aria-label="Jump to a topic">${E.modules.map(mm => `<optgroup label="Module ${mm.n} · ${mm.title}">${mm.topics.map(x => `<option value="${x.id}" ${x.id === t.id ? 'selected' : ''}>${x.title}</option>`).join('')}</optgroup>`).join('')}</select></div>
  <div class="topic-hero"><span class="label">Module ${t.m} · ${mod.title}</span><h1>${t.title}</h1><p>${t.sum}</p><div class="chips">${t.internal ? '<span class="chip warn-chip">Internal assessment only</span>' : ''}${(t.chips || []).map(c => `<span class="chip ghost">${c}</span>`).join('')}</div></div>
  <div class="tabs" role="tablist"><button class="tab on" data-tab="n">${ic('book', 16)} Learn <span class="ct">${t.draws.length}</span></button><button class="tab" data-tab="p">${ic('pen', 16)} Practice <span class="ct">${t.prac.length}</span></button><button class="tab" data-tab="q">${ic('checks', 16)} Quick check <span class="ct">${tq.length}</span></button><span style="margin-left:auto"></span><button class="btn sm" data-done>${doneSet().has(t.id) ? ic('check', 15) + ' Done' : 'Mark as done'}</button></div>
  <div data-pane="n"><div class="takeaways"><h3>${ic('bulb', 18)} Key points</h3><ul>${t.take.map(x => `<li>${x}</li>`).join('')}</ul></div><div class="notes">${t.body}</div></div>
  <div data-pane="p" hidden>${t.prac.length ? `<p class="muted" style="max-width:720px">Draw each one on paper first, using the numbers given. Then compare with the animated answer step by step. The hint shows the plan without the drawing.</p>${t.prac.map((id, i) => attemptCard(id, i)).join('')}` : `<p class="muted">${t.internal ? 'This topic is assessed only in internal work, so there are no exam-style drawing questions here. Use the quick check.' : 'Practise with the examples in the notes.'}</p>`}</div>
  <div data-pane="q" hidden>${tq.length ? '<div class="quiz" style="margin:0" data-tq></div>' : '<p class="muted">No quick-check questions for this topic.</p>'}</div>
  <div style="display:flex;justify-content:space-between;gap:12px;margin-top:40px;flex-wrap:wrap">${prev ? `<a class="btn" href="#/topic/${prev.id}">${ic('left', 16)} ${prev.title}</a>` : '<span></span>'}${next ? `<a class="btn primary" href="#/topic/${next.id}">${next.title} ${ic('right', 16)}</a>` : ''}</div>
  </div></div></div>`;
  const m = page('modules', html, t.title);
  $$('.side .mh', m).forEach(b => b.onclick = () => { const o = b.parentElement.classList.toggle('open'); b.setAttribute('aria-expanded', o); });
  const jm = $('[data-jump]', m); if (jm) jm.onchange = () => { location.hash = '#/topic/' + jm.value; };
  const on = $('.side .tl a.on', m); if (on) on.scrollIntoView({ block: 'nearest' });
  mountEmbeds($('[data-pane=n]', m)); wireAttempts(m);
  let qd = false;
  $$('[data-tab]', m).forEach(b => b.onclick = () => { $$('[data-tab]', m).forEach(x => x.classList.toggle('on', x === b)); $$('[data-pane]', m).forEach(p => p.hidden = p.dataset.pane !== b.dataset.tab); if (b.dataset.tab === 'q' && !qd && tq.length) { qd = true; quizBlock(tq, $('[data-tq]', m)); } });
  $('[data-done]', m).onclick = e => { const d = doneSet(); d.has(t.id) ? d.delete(t.id) : d.add(t.id); store.set('done', [...d]); e.currentTarget.innerHTML = d.has(t.id) ? ic('check', 15) + ' Done' : 'Mark as done'; toast(d.has(t.id) ? 'Topic marked as done' : 'Marked as not done'); $$('.side .tl a.on', m).forEach(a => a.classList.toggle('done', d.has(t.id))); };
}

/* =============== SINGLE PROBLEM =============== */
function problemPage([id]) {
  const p = PR[id]; if (!p) return animsPage([]);
  const t = topicOf(p.t);
  const m = page('animations', `<div class="wrap"><div class="page-head"><a class="btn sm" href="javascript:history.back()">${ic('left', 15)} Back</a><span class="label" style="display:block;margin-top:18px">${t ? `Module ${t.m} · ${t.title}` : 'Animation'}</span><h1 style="font-size:clamp(32px,4vw,48px)">${p.title}</h1></div><div data-pp style="margin-top:12px"></div>${t ? `<p class="muted">From the topic <a href="#/topic/${t.id}" style="color:var(--accent)">${t.title}</a>.</p>` : ''}</div>`, p.title);
  DRAFT.player($('[data-pp]', m), p, { q: !!p.q, maxH: Math.min(760, innerHeight * .78) });
}

/* =============== ANIMATIONS GALLERY =============== */
function animsPage() {
  const list = Object.values(PR);
  const modOf = p => p.m || (topicOf(p.t)?.m) || 1;
  const m = page('animations', `<div class="wrap"><div class="page-head"><span class="label">Animations</span><h1>${list.length + 3} animated constructions</h1><p>Every worked example and practice question in the course. Open one to watch it drawn step by step, change its numbers, or download it as a drawing sheet.</p></div>
  <div class="filters">${[0, 1, 2, 3, 4].map(k => `<button class="tab ${k ? '' : 'on'}" data-f="${k}">${k ? 'Module ' + k : 'All'}</button>`).join('')}<button class="tab" data-f="pyq">Past exam questions</button></div>
  <div class="anim-grid"><a class="anim-card" href="#/topic/projection" data-m="1"><div class="pv pv3d" data-3d="quadrant">${ic('cube', 40)}</div><div class="bd"><h3>The four quadrants in 3D</h3><p>Move a point through the quadrants and fold HP onto VP.</p></div></a><a class="anim-card" href="#/topic/lines2" data-m="1"><div class="pv pv3d">${ic('cube', 40)}</div><div class="bd"><h3>A line and its projections in 3D</h3><p>Change θ, φ and the length and watch both views.</p></div></a><a class="anim-card" href="#/topic/solids" data-m="2"><div class="pv pv3d">${ic('cube', 40)}</div><div class="bd"><h3>Solids in the syllabus</h3><p>Turn each solid and learn its parts.</p></div></a>
  ${list.map(p => `<a class="anim-card" href="#/problem/${p.id}" data-m="${modOf(p)}" data-pyq="${p.src ? 1 : 0}"><div class="pv"><canvas data-th="${p.id}"></canvas></div><div class="bd"><h3>${p.title}</h3><p>${p.src ? `<span class="chip ghost" style="margin-right:6px">${p.src}</span>` : ''}${p.q ? (topicOf(p.t)?.title || '') : 'Concept animation'}</p></div></a>`).join('')}</div></div>`, 'Animations');
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const p = PR[e.target.dataset.th]; try { DRAFT.thumb(e.target, p.build(p.p), p.cad); } catch (err) { console.error(p.id, err); } }), { rootMargin: '300px' });
  $$('[data-th]', m).forEach(c => io.observe(c));
  $$('[data-f]', m).forEach(b => b.onclick = () => { $$('[data-f]', m).forEach(x => x.classList.toggle('on', x === b)); const k = b.dataset.f; $$('.anim-card', m).forEach(c => c.hidden = k === 'pyq' ? c.dataset.pyq !== '1' : (+k && +c.dataset.m !== +k)); });
}

/* =============== QUESTION PAPERS =============== */
const CHECK = {
  1: ['xy line with x and y marked', 'Projector for every point, perpendicular to xy', 'All points named: a, a\', b1, b1\', b2, b2\'', 'Loci drawn and labelled', 'θ, φ, α, β marked with angle arcs', 'True length line clearly shown', 'HT and VT marked with h\' and v when asked', 'Answers written: TL = …, θ = …, φ = …'],
  2: ['Stage 1 with the true shape of the base', 'Resting edge or corner placed correctly', 'Each stage labelled with its view', 'Hidden edges dashed in every final view', 'Axis drawn as a chain line', 'Every corner named in the final views', 'Projectors and horizontals retained'],
  3: ['Full solid drawn thin first', 'Cutting plane line with VT or HT label', 'Cut points numbered in order', 'Section hatched at 45°', 'Retained part darkened, removed part thin', 'x1y1 and true shape when asked', 'Development: stretch-out or arc, edges named, true lengths used'],
  4: ['Two orthographic views drawn first', 'Isometric scale drawn for an isometric projection', 'Isometric axes at 30°', 'Circles by the four-centre method', 'Sphere centre located with the isometric radius', 'Sphere drawn with the true radius', 'No hidden lines; visible outline darkened'],
};
function examPage([pid]) {
  const paper = E.papers.find(p => p.id === pid);
  if (!paper) {
    const m = page('exam', `<div class="wrap"><div class="page-head"><span class="label">Question papers</span><h1>Practise the exam</h1><p>Past papers and practice papers in the KTU pattern. Attempt each question on a drawing sheet, then open its animated answer.</p></div>
    <div class="papers">${E.papers.map((p, i) => `<a class="paper" href="#/exam/${p.id}" data-reveal="${i * 50}"><span class="chip ${p.kind === 'Practice' ? 'ghost' : ''}">${p.kind === 'ESE' ? 'End semester' : p.kind === 'Model' ? 'Model paper' : p.kind === 'Internal' ? 'Internal exam' : 'Practice paper'}</span><h3>${p.title}</h3><p class="muted">${p.marks} marks · ${p.dur} · ${p.mods.flat().length} questions</p><span class="go">${ic('right', 16)}</span></a>`).join('')}</div>
    <div class="sec-head"><div><span class="label">Before you hand in</span><h2>What examiners look for</h2></div></div>
    <div class="checklists">${[1, 2, 3, 4].map(k => `<div class="card" style="padding:20px" data-reveal="${k * 50}"><span class="label">Module ${k}</span><ul class="ticks">${CHECK[k].map(c => `<li>${c}</li>`).join('')}</ul></div>`).join('')}</div>
    <div class="notes" style="margin-top:32px;max-width:860px"><div class="tip"><b>Time plan for the ESE.</b> Four answers in 150 minutes leaves about 35 minutes each. Spend the first five minutes choosing your four questions. Keep construction lines thin and light, then darken the answer at the end.</div></div></div>`, 'Question papers');
    return;
  }
  const mods = paper.modNums || [1, 2, 3, 4];
  let qn = 0;
  const m = page('exam', `<div class="wrap"><div class="page-head"><a class="btn sm" href="#/exam">${ic('left', 15)} All papers</a><span class="label" style="display:block;margin-top:18px">${paper.kind === 'Practice' ? 'Practice paper' : 'Question paper'} · ${E.code}</span><h1 style="font-size:clamp(32px,4vw,52px)">${paper.title}</h1><p>Max. marks ${paper.marks} · Duration ${paper.dur}</p></div>
  <div class="paper-note">${paper.note}</div>
  ${paper.mods.map((qs, k) => `<h2 class="serif" style="font-size:34px;margin:36px 0 12px">Module ${mods[k]}</h2>${qs.map(([id, mk]) => attemptCard(id, qn++, { label: 'Q' + qn })).join('')}`).join('')}
  <p class="subtle" style="font-size:13px;margin-top:28px">Questions marked "Based on" were partly illegible in the source paper and have been completed with standard values.</p></div>`, paper.title);
  wireAttempts(m);
}

/* =============== QUIZ =============== */
function quizBlock(items, host, onDone) {
  let i = 0, score = 0, streak = 0, best = 0; const qs = items;
  const draw = () => {
    if (i >= qs.length) { host.innerHTML = `<div class="card" style="padding:28px;text-align:center"><div class="serif" style="font-size:54px;line-height:1">${score}/${qs.length}</div><p class="muted">Best streak: ${best}</p><button class="btn primary" data-again>Try again</button></div>`; $('[data-again]', host).onclick = () => { i = score = streak = 0; draw(); }; onDone && onDone(score); return; }
    const q = qs[i];
    host.innerHTML = `<div class="qbar"><span>Question ${i + 1} of ${qs.length}${q.m ? ` · Module ${q.m}` : ''}</span><span class="streak">${streak > 1 ? streak + ' in a row' : ''}</span></div><div class="qq">${q.q}</div><div>${q.o.map((o, j) => `<button class="opt" data-o="${j}"><span class="l">${'ABCD'[j]}</span><span>${o}</span></button>`).join('')}</div><div data-x></div>`;
    $$('.opt', host).forEach(b => b.onclick = () => {
      const j = +b.dataset.o, ok = j === q.a; $$('.opt', host).forEach(x => x.disabled = true); b.classList.add(ok ? 'ok' : 'no'); $$('.opt', host)[q.a].classList.add('ok');
      if (ok) { score++; streak++; best = Math.max(best, streak); } else streak = 0;
      $('[data-x]', host).innerHTML = `<div class="expl"><b style="color:var(${ok ? '--good' : '--bad'})">${ok ? 'Correct.' : 'Not quite.'}</b> ${q.e || ''}</div><div style="margin-top:12px;text-align:right"><button class="btn primary" data-n>${i + 1 < qs.length ? 'Next question' : 'See score'} ${ic('right', 16)}</button></div>`;
      $('[data-n]', host).onclick = () => { i++; draw(); };
    });
  };
  draw();
}
function quizPage() {
  const m = page('quiz', `<div class="wrap"><div class="page-head"><span class="label">Quiz</span><h1>${E.quiz.length} questions</h1><p>Pick a module or mix them all. Each answer comes with an explanation.</p></div><div class="filters">${[0, 1, 2, 3, 4].map(k => `<button class="tab ${k ? '' : 'on'}" data-f="${k}">${k ? 'Module ' + k : 'All modules'}</button>`).join('')}</div><div class="quiz" data-q></div></div>`, 'Quiz');
  const run = k => quizBlock(shuffle(E.quiz.filter(q => !k || q.m === k)).slice(0, k ? 40 : 20), $('[data-q]', m));
  $$('[data-f]', m).forEach(b => b.onclick = () => { $$('[data-f]', m).forEach(x => x.classList.toggle('on', x === b)); run(+b.dataset.f); }); run(0);
}

/* =============== FLASHCARDS =============== */
function flashPage() {
  const F = E.flash; let mod = 0, list = F, i = 0; const mastered = new Set(store.get('fc', []));
  const m = page('flashcards', `<div class="wrap"><div class="page-head"><span class="label">Flashcards</span><h1>${F.length} flip cards</h1><p>Click or press Space to flip. Arrow keys move. M marks a card as mastered.</p></div><div class="filters">${[0, 1, 2, 3, 4].map(k => `<button class="tab ${k ? '' : 'on'}" data-f="${k}">${k ? 'Module ' + k : 'All'}</button>`).join('')}<button class="tab" data-sh>${ic('shuffle', 15)} Shuffle</button><button class="tab" data-hide>Hide mastered</button></div><div class="fc-wrap"><div class="flash" tabindex="0" role="button" aria-label="Flip card"><div class="in"><div class="face front"><span class="k"></span><div class="qq"></div></div><div class="face back"><span class="k">Answer</span><div class="aa"></div></div></div></div><div class="fc-ctl"><button class="btn" data-p aria-label="Previous">${ic('left', 16)}</button><span class="mono subtle" data-c></span><button class="btn" data-m></button><button class="btn" data-n aria-label="Next">${ic('right', 16)}</button></div><div class="prog" style="max-width:320px;width:100%;margin-top:16px"><i data-pg></i></div><p class="subtle" data-ms style="font-size:13px"></p></div></div>`, 'Flashcards');
  const card = $('.flash', m); let hide = false;
  const filt = () => { list = F.filter(f => (!mod || f.m === mod) && !(hide && mastered.has(F.indexOf(f)))); i = Math.min(i, Math.max(0, list.length - 1)); };
  const draw = () => { card.classList.remove('flip'); const f = list[i]; if (!f) { $('.qq', m).textContent = 'All mastered here. Nice work.'; $('.aa', m).textContent = ''; return; } const gi = F.indexOf(f); $('.front .k', m).textContent = `Module ${f.m}`; $('.qq', m).innerHTML = f.q; $('.aa', m).innerHTML = f.a; $('[data-c]', m).textContent = `${i + 1} / ${list.length}`; $('[data-m]', m).innerHTML = mastered.has(gi) ? ic('check', 16) + ' Mastered' : 'Mark mastered'; $('[data-pg]', m).style.width = (100 * mastered.size / F.length) + '%'; $('[data-ms]', m).textContent = `${mastered.size} of ${F.length} mastered`; };
  const flip = () => card.classList.toggle('flip'), go = d => { if (!list.length) return; i = (i + d + list.length) % list.length; draw(); };
  const mark = () => { const gi = F.indexOf(list[i]); if (gi < 0) return; mastered.has(gi) ? mastered.delete(gi) : mastered.add(gi); store.set('fc', [...mastered]); if (hide) filt(); draw(); };
  card.onclick = flip; $('[data-p]', m).onclick = () => go(-1); $('[data-n]', m).onclick = () => go(1); $('[data-m]', m).onclick = mark;
  $$('[data-f]', m).forEach(b => b.onclick = () => { $$('[data-f]', m).forEach(x => x.classList.toggle('on', x === b)); mod = +b.dataset.f; i = 0; filt(); draw(); });
  $('[data-sh]', m).onclick = () => { list = shuffle(list); i = 0; draw(); }; $('[data-hide]', m).onclick = e => { hide = !hide; e.currentTarget.classList.toggle('on', hide); filt(); draw(); };
  const kh = e => { if (!card.isConnected) return removeEventListener('keydown', kh); if (e.target.matches('input,select')) return; if (e.key === ' ') { e.preventDefault(); flip(); } if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); if (e.key === 'm' || e.key === 'M') mark(); };
  addEventListener('keydown', kh); filt(); draw();
}

/* =============== RULES SHEET =============== */
function rulesPage() {
  page('rules', `<div class="wrap"><div class="page-head"><span class="label">Rules sheet</span><h1>Every rule on one page</h1><p>The relations and construction rules you need in the exam, grouped by module.</p></div><div class="formula-grid" style="margin-top:24px">${E.rules.map(f => `<div class="fg" data-reveal><h3><span class="chip" style="margin-right:8px">M${f.m}</span>${f.h}</h3>${f.rows.map(r => `<div class="row"><span>${r[0]}</span><div>${r[1]}</div></div>`).join('')}</div>`).join('')}</div></div>`, 'Rules sheet');
}

/* =============== ABOUT =============== */
function aboutPage() {
  const lk = (href, i, b, sm, off) => { const isWa = /wa\.me/.test(href); if (isWa) i = 'wa'; return off ? `<span class="lk off"><span class="i">${ic(i, 20)}</span><span style="min-width:0"><b>${b}</b><small>${sm}</small></span></span>` : `<a class="lk${isWa ? ' wa-lk' : ''}" href="${href}" target="_blank" rel="noopener noreferrer"><span class="i">${ic(i, 20)}${isWa ? '<span class="wa-bub" aria-hidden="true"><u></u><u></u><u></u></span><span class="wa-ring" aria-hidden="true"></span>' : ''}</span><span style="min-width:0"><b>${b}</b><small>${sm}</small></span>${isWa ? `<span class="wa-go" aria-hidden="true">${ic('right', 16)}</span>` : ''}</a>`; };
  const m = page('about', `<div class="wrap"><div class="page-head"><span class="label">About us</span><h1>About SAC LEARN</h1></div>
  <div class="about-top"><div class="about-grid">
  <section data-reveal><h2>Our mission</h2><p class="muted" style="line-height:1.7;margin:0 0 22px">KSU CET SAC Learn was created by students, for students. We make it effortless to find study materials, past question papers, and the academic support you need to succeed through interactive and fun methods.</p><h3 style="font-weight:500;font-size:16px;margin:0 0 12px">What you will find here</h3><ul>
  <li><span><b style="font-weight:500">Syllabus-based notes:</b> <span class="muted">All four modules of GMEST103, with key points up front and the mistakes that cost marks.</span></span></li>
  <li><span><b style="font-weight:500">Animated constructions:</b> <span class="muted">Every problem drawn step by step. Change the numbers and watch it redraw.</span></span></li>
  <li><span><b style="font-weight:500">Question papers:</b> <span class="muted">Past ESE, model and internal papers, plus practice papers, with animated answers.</span></span></li>
  <li><span><b style="font-weight:500">Flashcards and quizzes:</b> <span class="muted">Quick recall practice with explanations.</span></span></li></ul></section></div>
  <div class="wa" data-wa aria-label="An animated chat between a student and SAC LEARN" role="img"><div class="wa-h"><span class="wa-back">${ic('left', 18)}</span><img src="assets/sac-logo.webp" alt="" width="36" height="36"><span class="wa-who"><b>SAC LEARN</b><small data-wa-st>online</small></span></div><div class="wa-b" data-wa-b></div><div class="wa-in"><span>Message</span></div></div></div>
  <div class="about-grid" style="margin-top:20px">
  <section data-reveal><h2>Connect with us</h2><div class="links">${lk('https://www.instagram.com/ksu.cet/', 'insta', 'KSU CET Unit', 'instagram.com/ksu.cet')}${lk('https://www.instagram.com/studentassistcell_cet/', 'insta', 'SAC CET', 'instagram.com/studentassistcell_cet')}${lk('https://sac.ksucet.in/', 'globe', 'SAC website', 'sac.ksucet.in')}${lk('', 'yt', 'YouTube', 'Link coming soon', true)}${lk('https://wa.me/919207920722', 'chat', 'WhatsApp', '+91 92079 20722')}${lk('', 'mail', 'Email', 'Link coming soon', true)}</div></section>
  <section data-reveal><h2>Contact our team</h2><div class="links">${lk('https://wa.me/919207920722', 'user', 'Rajath A', 'Website Manager · +91 9207920722')}${lk('https://wa.me/918891700667', 'user', 'Subin', 'Web Team · +91 8891700667')}${lk('https://wa.me/917306641617', 'user', 'Mareo', 'Web Team · +91 73066 41617')}</div></section>
  </div></div>`, 'About');
  waChat($('[data-wa]', m));
}
const WA = [['me', 'Hey SAC, Engineering Graphics is scaring me 😅'], ['sac', 'We have got you. Four modules, and every problem is drawn step by step.'], ['me', 'Even lines inclined to both planes?'], ['sac', 'Especially those. Change θ and φ and watch the drawing redraw. 📐'], ['me', 'Can I practise the exam too?'], ['sac', 'Past ESE, model and internal papers, each with animated answers.'], ['me', 'Is it free?'], ['sac', 'Always. Made by students, for students 💙']];
function waChat(root) {
  const box = $('[data-wa-b]', root), st = $('[data-wa-st]', root); const T = []; let dead = false, running = false;
  const later = (fn, ms) => { const id = setTimeout(() => { if (!dead && root.isConnected) fn(); }, ms); T.push(id); };
  const time = i => { const t = new Date(2026, 0, 1, 9, 41 + i); return t.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }).toLowerCase(); };
  const bubble = (who, txt, i) => { const b = document.createElement('div'); b.className = 'wa-m ' + who; b.innerHTML = `<span>${txt}</span><i>${time(i)}${who === 'me' ? '<svg width="16" height="11" viewBox="0 0 16 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m1 6 3 3 6-8"/><path d="m6 6 3 3 6-8"/></svg>' : ''}</i>`; box.appendChild(b); box.scrollTop = box.scrollHeight; return b; };
  const typing = () => { const t = document.createElement('div'); t.className = 'wa-m sac wa-typing'; t.innerHTML = '<span><b></b><b></b><b></b></span>'; box.appendChild(t); box.scrollTop = box.scrollHeight; return t; };
  if (RM) { WA.forEach(([w, t], i) => bubble(w, t, i)); $$('.wa-m.me i', box).forEach(x => x.classList.add('read')); return; }
  const play = () => {
    if (running) return; running = true; box.innerHTML = ''; let t = 500;
    WA.forEach(([w, txt], i) => {
      if (w === 'sac') { later(() => { st.textContent = 'typing…'; }, t); const k = []; later(() => k.push(typing()), t); t += 900 + txt.length * 14; later(() => { k.forEach(x => x.remove()); st.textContent = 'online'; bubble('sac', txt, i); const last = $$('.wa-m.me i', box).pop(); if (last) last.classList.add('read'); }, t); t += 700; }
      else { t += 500; later(() => { bubble('me', txt, i); }, t); t += 900; }
    });
    later(() => { running = false; box.classList.add('fade'); later(() => { box.classList.remove('fade'); if (!dead) play(); }, 600); }, t + 3200);
  };
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { if (!running && !box.children.length) play(); } else if (running) { T.forEach(clearTimeout); T.length = 0; running = false; box.innerHTML = ''; } }, { threshold: .35 });
  io.observe(root);
  const kill = () => { if (!root.isConnected) { dead = true; T.forEach(clearTimeout); io.disconnect(); removeEventListener('hashchange', kill); } }; addEventListener('hashchange', kill);
}

route();
})();
