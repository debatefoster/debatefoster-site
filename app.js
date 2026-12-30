(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const C = window.DF_CONFIG, esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const url = v => /^https:\/\//.test(v || '') ? esc(v) : '', pic = v => /^(https:\/\/|\/img\/)/.test(v || '') ? esc(v.replace(/^\//, '')) : '';
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };
  const MON = 'January February March April May June July August September October November December'.split(' ');
  const day = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? `${+m[3]} ${MON[m[2] - 1]} ${m[1]}` : s || ''; };
  const span = (a, b) => { const x = /^(\d{4})-(\d\d)-(\d\d)$/.exec(a), y = /^(\d{4})-(\d\d)-(\d\d)$/.exec(b || a); if (!x || !y || a === b) return day(a); if (x[3] === '01' && x[2] === y[2] && +y[3] === new Date(+y[1], +y[2], 0).getDate()) return `${MON[x[2] - 1]} ${x[1]}`; return x[2] === y[2] && x[1] === y[1] ? `${+x[3]} to ${day(b)}` : `${day(a)} to ${day(b)}`; };
  const today = (d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)(new Date());
  const num = n => Number(n).toLocaleString('en-US'), full = !C.api;
  document.body.classList.toggle('preview', full);

  // what we know before any of the live sources answers
  const S = {
    site: store.get('df-site2') || window.DF_START,
    tabs: store.get('df-tabs3') || window.DF_TABS,
    events: store.get('df-events') || [{ name: 'Friday Night Debates | An African Debate Super League', mode: 'Online, Discord & Zoom', start: '2027-03-01', end: '2027-03-31' }, { name: 'Kampala Open 2027 Abuja Edition', mode: 'Online', format: 'BP', start: '2027-05-14', end: '2027-05-16', deadline: '2027-05-01', fee: 'Free' }],
    ac: store.get('df-academy') || { graduates: 40, cohorts: [{ year: 2024, graduated: 8 }, { year: 2025, graduated: 12 }, { year: 2026, graduated: 20 }], names: [], coaches: ['Otim Daniel Emmanuel', 'Ajok Isaiah Manoon', 'Apili Cynthia Esther', 'Raima Muhammad', 'Okuku James Junior', 'Kabakama Zephyr', 'Lamaro Synthia'].map((name, i) => ({ name, title: i ? 'Academy Coach' : 'Head of Training' })), reg: null, year: 2027 }
  };

  // ---- pages: #name opens a page, or a part of one
  const PART = { host: 'camps', give: 'donate', team: 'people', note: 'about', partner: 'involved', volunteer: 'involved', partners: 'impact', main: '' };
  function show(first) {
    let id = location.hash.slice(1) || 'home';
    if (id === 'main') { $('#main').focus(); return; }
    const page = $('#v-' + id) ? id : PART[id] || 'home', part = PART[id] && $('#' + id);
    $$('#menu details').forEach(d => { d.open = false; });
    $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + page));
    $$('#menu a').forEach(a => { const h = a.hash.slice(1); if (h === id || (h === page && !part)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $$('#menu details').forEach(d => d.classList.toggle('here', !!$('[aria-current]', d)));
    $('#menu').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false');
    document.title = page === 'home' ? 'Debate Foster' : $('#v-' + page + ' h1').textContent.trim() + ' | Debate Foster';
    if (part) part.scrollIntoView(); else if (!first) scrollTo(0, 0);
    loops();
  }
  addEventListener('hashchange', () => show());
  $('#burger').onclick = e => e.currentTarget.setAttribute('aria-expanded', $('#menu').classList.toggle('open'));
  document.addEventListener('click', e => {
    const r = e.target.closest('[data-region]');
    if (r) { e.preventDefault(); setRegion(r.dataset.region); if (location.hash === '#host') $('#host').scrollIntoView(); else location.hash = 'host'; return; }
    const w = e.target.closest('[data-dest]');
    if (w) { setDest(w.dataset.dest); if (w.tagName === 'BUTTON') return; }
    if (!e.target.closest('#menu details')) $$('#menu details').forEach(d => { d.open = false; });
    const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) show(); // the same link again
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') $$('#menu details[open]').forEach(d => { d.open = false; $('summary', d).focus(); }); });
  function setDest(v) { $('#g-dest').value = v; $$('.dest button').forEach(b => b.setAttribute('aria-pressed', b.dataset.dest === v)); }
  $('#g-dest').onchange = e => setDest(e.target.value);
  function setRegion(v) { $('#h-region').value = v; $$('.map .reg').forEach(p => p.classList.toggle('on', p.parentNode.dataset.region === v)); }
  $('#h-region').onchange = e => setRegion(e.target.value);

  // ---- films: a short silent loop while in view, the whole teaser with its music on a tap
  const FILMS = {
    academy: ['Fundisa Academy', 'A year of training, from the first speech to graduation.', 'https://academy.debatefoster.org/', 'Visit the Academy'],
    calendar: ['African Debate Calendar', 'Every tournament in one place. Run by our members.', 'https://africandebatecalendar.debatefoster.org/', 'Open the Calendar'],
    fostabbie: ['FosTabbie', 'Tournament day, run from your Discord server.', 'https://fostabbie.debatefoster.org/', 'Try FosTabbie']
  };
  const film = k => { const f = FILMS[k]; return `<div class="film"><div class="scr"><img src="img/teaser-${k}.jpg" alt="" loading="lazy"><video muted loop playsinline preload="none" data-loop="video/${k}-loop.mp4" aria-hidden="true" tabindex="-1"></video><button class="play" data-film="${k}"><span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>Watch<span class="vh"> the ${f[0]} teaser</span></span></button></div><h3>${f[0]}</h3><p>${f[1]} <a href="${f[2]}" target="_blank" rel="noopener">${f[3]}</a></p></div>`; };
  $('#films').innerHTML = ['academy', 'calendar', 'fostabbie'].map(film).join('');
  $('#toolfilms').innerHTML = ['academy', 'fostabbie', 'calendar'].map(film).join('');
  $('#acfilm').outerHTML = film('academy');
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches || navigator.connection?.saveData;
  const seen = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
    if (!v.dataset.loop || still) return;
    if (on) { if (!v.src) v.src = v.dataset.loop; v.play().catch(() => {}); } else v.pause();
  }), { threshold: .4 });
  function loops() { $$('video[data-loop]').forEach(v => { seen.unobserve(v); seen.observe(v); }); $$('video[controls]').forEach(v => { if (!v.offsetParent) v.pause(); }); }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-film]'); if (!b) return;
    const v = $('video', b.parentNode); seen.unobserve(v); v.removeAttribute('data-loop'); v.removeAttribute('aria-hidden'); v.removeAttribute('tabindex');
    $$('video[controls]').forEach(o => o.pause());
    v.muted = false; v.loop = false; v.controls = true; v.poster = `img/teaser-${b.dataset.film}.jpg`; v.src = `video/${b.dataset.film}.mp4`; b.remove(); v.play().catch(() => {}); v.focus();
  });

  $$('.pagehead > .wrap:not(.two)').forEach(w => w.insertAdjacentHTML('beforebegin', `<div class="deco" aria-hidden="true">${window.DF_MINI}</div>`));

  // ---- icons
  const IC = {
    YouTube: 'M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.4V8.6l6 3.4z',
    Instagram: 'M7 1h10a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H7a6 6 0 0 1-6-6V7a6 6 0 0 1 6-6zm0 2.2A3.8 3.8 0 0 0 3.2 7v10A3.8 3.8 0 0 0 7 20.8h10a3.8 3.8 0 0 0 3.8-3.8V7A3.8 3.8 0 0 0 17 3.2zM12 6.4a5.6 5.6 0 1 1 0 11.2 5.6 5.6 0 0 1 0-11.2zm0 2.2a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8zM18 4.7a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6z',
    X: 'M18.2 2h3.4l-7.4 8.5L23 22h-6.8l-5.3-7-6.1 7H1.3l8-9.1L1 2h7l4.8 6.4zm-1.2 18h1.9L7 3.9H5z',
    Facebook: 'M24 12a12 12 0 1 0-13.9 11.9v-8.4h-3V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.8v8.4A12 12 0 0 0 24 12z',
    WhatsApp: 'M12 1a11 11 0 0 0-9.4 16.6L1 23l5.6-1.5A11 11 0 1 0 12 1zm0 2a9 9 0 1 1-4.9 16.5l-3.3.9.9-3.2A9 9 0 0 1 12 3zM8.3 6.8c-.3 0-.7.1-1 .5-.4.4-1.2 1.1-1.2 2.7s1.2 3.2 1.4 3.4c.2.2 2.3 3.7 5.7 5 2.8 1.1 3.4.9 4 .8.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.200-.3-.200-.6-.400l-2-1c-.3-.1-.500-.2-.700.2l-.9 1.1c-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.5-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.8-.9c.1-.2.1-.4 0-.6l-.9-2.2c-.200-.5-.5-.5-.7-.5z'
  };
  const icon = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${IC[k]}"/></svg>`;

  // ---- pieces
  const initials = n => String(n).split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
  const person = p => `<div class="per"><div class="face">${pic(p.photo) ? `<img src="${pic(p.photo)}" alt="" loading="lazy">` : esc(initials(p.name))}</div><h3>${esc(p.name)}</h3><p>${esc(p.role)}</p>${p.bio ? `<p class="bio">${esc(p.bio)}</p>` : ''}</div>`;
  const blanks = n => `<div class="pics">${['Kampala Open', 'Academy class', 'Regional camp', 'Foster Drive', 'Final round', 'Team photo', 'Judges', 'Prize giving', 'Coaches'].slice(0, n).map(t => `<div class="ph"><span>${window.DF_MINI}${t}</span></div>`).join('')}</div>`;
  const size = (u, w) => /googleusercontent/.test(u) ? '=w' + w : ''; // only Google resizes pictures
  const pics = (a, i, max) => `<div class="pics">${a.photos.slice(0, max || 99).map((u, n) => `<button data-a="${i}" data-n="${n}" aria-label="Open photo ${n + 1} of ${esc(a.title)}"><img src="${pic(u)}${size(u, n ? 700 : 1200)}" alt="${esc(a.title)}, photo ${n + 1}" loading="lazy" referrerpolicy="no-referrer"></button>`).join('')}</div>`;
  const MODS = ['Foundations of Debating', 'Craft and Strategy', 'State, Society and Power', 'Social Justice', 'Culture, Faith and Education', 'Economics', 'International Relations', 'Science, Tech and Ideas', 'Law and Capstone'];
  $$('[data-mods]').forEach(u => u.innerHTML = MODS.map(m => `<li>${m}</li>`).join(''));
  $$('[data-checks]').forEach(b => b.innerHTML = b.dataset.list.split('|').map((t, i) => `<label><input type="checkbox" id="${b.dataset.checks}-${i}" name="${b.dataset.checks}" value="${t}">${t}</label>`).join(''));

  // ---- the Google Sheet: people, camps, photos, drives, news, links
  let gf = 'All';
  const albums = () => (S.site.gallery || []).filter(a => a.photos && a.photos.length);
  function drawSite() {
    const d = S.site, s = d.settings || {};
    const ann = $('#ann'); ann.hidden = !s.Announcement; ann.innerHTML = /^(https:\/\/|#)/.test(s.AnnouncementLink || '') ? `<a href="${esc(s.AnnouncementLink)}">${esc(s.Announcement)}</a>` : esc(s.Announcement);
    const mail = s.ContactEmail || 'info@debatefoster.org'; $$('[data-mail]').forEach(a => { a.href = 'mailto:' + mail; a.textContent = mail; });
    const soc = [['YouTube', s.YouTube], ['YouTube', s.YouTube2, 'second channel'], ['Instagram', s.Instagram], ['X', s.X], ['Facebook', s.Facebook], ['WhatsApp', s.WhatsApp]];
    $$('[data-soc]').forEach(b => b.innerHTML = soc.map(([k, u, x]) => url(u) ? `<a href="${url(u)}" target="_blank" rel="noopener" aria-label="Debate Foster on ${k}${x ? ', ' + x : ''}">${icon(k)}</a>` : full && !x && k !== 'WhatsApp' ? `<span role="img" aria-label="${k}, link to be added">${icon(k)}</span>` : '').join(''));
    // people
    const by = g => (d.team || []).filter(p => p.group === g), F = by('Founding member'), B = by('Board member'), T = by('Team');
    const list = l => l.some(p => p.photo) ? `<div class="people">${l.map(person).join('')}</div>` : `<ul class="crew">${l.map(p => `<li><b>${esc(p.name)}</b>${esc(p.role)}</li>`).join('')}</ul>`;
    const paras = v => esc(v).split(/\n\s*\n/).map(p => `<p style="margin-top:12px">${p}</p>`).join('');
    $('#teambox').innerHTML = (F.length ? `<div class="gh"><h2>${F.length > 1 ? 'Founding members' : 'Founder'}</h2>${F.length > 1 ? `<div class="people board">${F.map(person).join('')}</div>` : ''}<div class="founder">${F.length > 1 ? '' : person(F[0])}${s.Thanks ? `<div><h3>The people who shaped us</h3>${paras(s.Thanks)}</div>` : ''}</div></div>` : '')
      + (B.length ? `<div class="gh"><h2>Board members</h2><div class="people board">${B.map(person).join('')}</div></div>` : '') + (T.length ? `<div class="gh"><h2>The team</h2>${list(T)}</div>` : '');
    // words
    $$('[data-t]').forEach(e => { const v = s[e.dataset.t]; if (v) e.textContent = e.tagName === 'BLOCKQUOTE' ? `“${v}”` : v; });
    $$('[data-long]').forEach(e => { e.innerHTML = String(s[e.dataset.long] || '').split(/\n\s*\n/).map((p, i) => `<p${i ? '' : ' class="first"'}>${esc(p)}</p>`).join(''); });
    $('#vals').innerHTML = (d.values || []).map(v => `<div><dt>${esc(v.name)}</dt><dd>${esc(v.text)}</dd></div>`).join('');
    $('#journey').innerHTML = (d.journey || []).map(v => `<li><b>${esc(v.year)}</b><span><strong>${esc(v.title)}</strong><br>${esc(v.text)}</span></li>`).join('');
    $('#plans').innerHTML = (d.plans || []).map(v => `<div><h3>${esc(v.title)}</h3><p>${esc(v.text)}</p></div>`).join('');
    // camps
    $('#campyear').textContent = s.CampYear || '';
    $('#camplist').innerHTML = (d.camps || []).map(c => `<div><h3>${esc(c.region)}</h3><p><b>${esc(c.status)}</b></p>${c.date ? `<p>${esc(day(c.date))}</p>` : ''}${c.venue ? `<p>${esc(c.venue)}</p>` : ''}${c.host ? `<p>Hosted by ${esc(c.host)}</p>` : ''}<p>${url(c.link) ? `<a href="${url(c.link)}" target="_blank" rel="noopener">Register for this camp</a>` : c.status === 'Looking for a host' ? `<a href="#host" data-region="${esc(c.region)}">Offer your venue</a>` : ''}</p></div>`).join('');
    const closed = s.HostFormOpen === 'FALSE'; $('#f-host').hidden = closed;
    // drive
    const dr = d.drives || []; $('#drivebox').hidden = !dr.length;
    $('#drives').innerHTML = dr.map(x => `<div><h3>${esc(x.title)}</h3><p><b>${esc(x.status)}</b> ${esc([day(x.date), x.place].filter(Boolean).join(', '))}</p><p>${esc(x.story)}</p>${x.needs ? `<p><b>Needed:</b> ${esc(x.needs)}</p>` : ''}${x.given ? `<p><b>Given:</b> ${esc(x.given)}</p>` : ''}</div>`).join('');
    const pay = $('#pay'); pay.hidden = !(s.MobileMoneyNumber || s.BankDetails);
    pay.innerHTML = (s.MobileMoneyNumber ? `Mobile Money<b>${esc(s.MobileMoneyNumber)}</b>${esc(s.MobileMoneyName)}` : '') + (s.BankDetails ? `<p style="margin-top:12px">${esc(s.BankDetails)}</p>` : '');
    // news, partners, stories, videos
    const nw = (d.news || []).slice(0, 4); $('#newsbox').hidden = !nw.length;
    $('#news').innerHTML = nw.map(n => `<div>${pic(n.photo) ? `<img src="${pic(n.photo)}" alt="" loading="lazy" style="border-radius:20px 20px 20px 0;margin-bottom:14px">` : ''}<h3>${esc(n.title)}</h3><p class="mute">${esc(day(n.date))}</p><p>${esc(n.text)}</p>${url(n.link) ? `<p><a href="${url(n.link)}" target="_blank" rel="noopener">Read more</a></p>` : ''}</div>`).join('');
    drawOrgs();
    const st = d.stories || []; $('#storybox').hidden = !st.length;
    $('#stories').innerHTML = st.map(p => person({ name: p.name, photo: p.photo, role: [p.cohort && 'Cohort ' + p.cohort, p.now].filter(Boolean).join(', '), bio: p.words && `“${p.words}”` })).join('');
    const yt = (d.videos || []).map(v => [v, /(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/.exec(v.link || '')]).filter(x => x[1]); $('#ytbox').hidden = !yt.length;
    $('#yts').innerHTML = yt.map(([v, m]) => `<div class="film"><a href="https://www.youtube.com/watch?v=${m[1]}" target="_blank" rel="noopener"><div class="scr"><img src="https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg" alt="" loading="lazy"></div><h3>${esc(v.title)}</h3></a></div>`).join('');
    drawGallery();
  }
  function drawGallery() {
    const all = albums(), kinds = ['All', ...new Set(all.map(a => a.programme).filter(Boolean))];
    if (!kinds.includes(gf)) gf = 'All';
    $('#gtabs').innerHTML = (all.length ? kinds : full ? ['All', 'Fundisa Academy', 'Regional camps', 'Foster Drive', 'Tournaments'] : []).map(k => `<button aria-pressed="${k === gf}" data-g="${esc(k)}">${esc(k)}</button>`).join('');
    $('#albums').innerHTML = all.length ? all.map((a, i) => gf === 'All' || a.programme === gf ? `<div class="album"><h2>${esc(a.title)}</h2><p class="mute">${esc([day(a.date), a.place].filter(Boolean).join(', '))}</p><p>${esc(a.story)}</p>${pics(a, i)}</div>` : '').join('') : full ? `<div class="album"><h2>Name of the activity</h2><p class="mute">Date and place</p><p>One or two lines about what happened on the day.</p>${blanks(9)}<p class="sample">This is how one album looks. Drop your photos into a Google Drive folder and they appear here.</p></div>` : '<p class="lead">Photos from our activities are on the way.</p>';
    const mix = all.map((a, i) => [a, i])[0];
    $('#homepics').innerHTML = mix ? `<p class="lead">${esc(mix[0].title)}</p>` + pics(mix[0], mix[1], 5) : full ? blanks(5) + '<p class="sample">Your newest album shows here.</p>' : '';
    $('#homepics').closest('section').hidden = !mix && !full;
  }
  $('#gtabs').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { gf = b.dataset.g; drawGallery(); $(`#gtabs [aria-pressed=true]`)?.focus(); } };
  const box = $('#box'); let at = [0, 0];
  function photo(a, n) { const l = albums()[a].photos; at = [a, (n + l.length) % l.length]; const i = $('img', box); i.referrerPolicy = 'no-referrer'; i.src = l[at[1]].replace(/^\//, '') + size(l[at[1]], 1800); i.alt = `${albums()[a].title}, photo ${at[1] + 1} of ${l.length}`; if (!box.open) box.showModal(); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) photo(+b.dataset.a, +b.dataset.n); const c = e.target.closest('[data-b]'); if (c) +c.dataset.b ? photo(at[0], at[1] + +c.dataset.b) : box.close(); });
  box.onkeydown = e => { if (e.key === 'ArrowRight') photo(at[0], at[1] + 1); if (e.key === 'ArrowLeft') photo(at[0], at[1] - 1); };

  // ---- the Academy: graduates, coaches, registration
  function drawAcademy() {
    const a = S.ac, names = a.names || [], q = $('#a-q').value.trim().toLowerCase(); $('#a-q').hidden = !names.length;
    const years = [...new Set([...a.cohorts.filter(c => c.graduated).map(c => c.year), ...names.map(n => n.year)])].sort((x, y) => y - x);
    $('#alnum').innerHTML = `<div><b>${num(a.graduates)}</b><span>graduates since ${Math.min(...years)}</span></div>`;
    $('#cohorts').innerHTML = years.map(y => {
      const l = names.filter(n => n.year === y && (!q || n.name.toLowerCase().includes(q))), c = names.filter(n => n.year === y).length || a.cohorts.find(z => z.year === y)?.graduated || 0;
      if (q && !l.length) return '';
      return `<div class="coh"><div><h3>${y}</h3><p class="cnt">${num(c)} ${c === 1 ? 'graduate' : 'graduates'}</p></div>${l.length ? `<ul class="names">${l.map(n => `<li>${esc(n.name)}</li>`).join('')}</ul>` : `<div class="dots" aria-hidden="true">${'<i></i>'.repeat(Math.min(c, 60))}</div>`}</div>`;
    }).join('') || '<p>No graduate has that name. Check the spelling, or try one name only.</p>';
    $('#coaches').innerHTML = (a.coaches || []).map(c => `<li><b>${esc(c.name)}</b>${esc(c.title)}</li>`).join('');
    const r = a.reg, open = r && r.state === 'open' && Date.parse(r.closesAt) > Date.now();
    $('#acstate').innerHTML = open ? `<b>Registration for Cohort ${esc(a.year)} is open until ${esc(new Date(r.closesAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Africa/Kampala' }))}.</b>` : r && r.state === 'soon' && Date.parse(r.opensAt) > Date.now() ? `<b>Registration opens on ${esc(day(r.openDate))}.</b>` : '';
    drawNext(); drawNums();
  }
  $('#a-q').oninput = drawAcademy;

  // ---- the Calendar: what is coming and what we have run
  const K = window.DF_COUNT, mine = o => /debate foster|(^|[|,&\s])df($|[|,&\s])/i.test(o || '');
  function drawOrgs() {
    const n = p => S.tabs.filter(t => (t.with || []).includes(p.name)).length, l = (S.site.partners || []).map(p => [p, n(p)]).sort((a, b) => b[1] - a[1]);
    $$('[data-orgs]').forEach(u => { u.innerHTML = l.slice(0, +u.dataset.orgs).map(([p, c]) => `<li>${pic(p.photo) ? `<img src="${pic(p.photo)}" alt="" loading="lazy">` : ''}${url(p.link) ? `<a href="${url(p.link)}" target="_blank" rel="noopener">${esc(p.name)}</a>` : esc(p.name)}${c > 1 ? `<small>${c} events together</small>` : ''}</li>`).join(''); });
  }
  function drawRecord(all) {
    const t = S.tabs, q = $('#t-q').value.trim().toLowerCase(), y = $('#t-y').value, l = t.filter(x => (!y || x.year === y) && (!q || (x.name + ' ' + x.location).toLowerCase().includes(q))).sort((a, b) => b.year - a.year || (+b.people || 0) - (+a.people || 0));
    const few = !all && !q && !y && l.length > 10;
    $('#record').innerHTML = l.slice(0, few ? 10 : 999).map(x => `<li><span>${esc(x.year)}</span><span><b>${url(x.url) ? `<a href="${url(x.url)}" target="_blank" rel="noopener">${esc(x.name)}</a>` : esc(x.name)}</b><br><span class="mute">${esc(x.location)}</span></span><span class="r">${x.people ? num(x.people) + ' people' : ''}</span></li>`).join('') || '<li>Nothing matches that search.</li>';
    $('#more').hidden = !few; $('#more').textContent = `Show all ${l.length}`;
  }
  const people = K.people, flags = () => S.site.flagships || [], flagOf = n => flags().find(f => K.isFlag(f, n));
  function drawCalendar() {
    const t = S.tabs, ys = [...new Set(t.map(x => x.year))].sort().reverse(), keep = $('#t-y').value;
    $('#t-y').innerHTML = '<option value="">All years</option>' + ys.map(y => `<option>${esc(y)}</option>`).join(''); $('#t-y').value = keep;
    const n = t.reduce((s, x) => s + (+x.people || 0), 0);
    $('#recsum').textContent = `${num(t.length)} tournaments and ${num(n)} people since ${ys[ys.length - 1]}: our own, and other people’s that we staffed or tabbed. Each name opens the tab.`;
    const card = f => { const l = t.filter(x => K.isFlag(f, x.name)), u = /friday/i.test(f.name) ? 'season' : 'edition'; return `<div><h3>${esc(f.name)}</h3><p>${esc(f.text)}</p>${f.partner ? `<p><b>Co-hosted with ${esc(f.partner)}</b></p>` : ''}${l.length ? `<dl><div><dt>${l.length === 1 ? u : u + 's'} on the Calendar</dt><dd>${l.length}</dd></div><div><dt>people</dt><dd>${num(people(l))}</dd></div><div><dt>first one listed</dt><dd>${Math.min(...l.map(x => +x.year))}</dd></div></dl>` : '<p class="mute">Its first tab is not on the Calendar yet.</p>'}</div>`; };
    $('#flags').innerHTML = flags().filter(f => !/^kampala open/i.test(f.name)).map(card).join('');
    const yr = [...ys].reverse().map(y => [y, people(t.filter(x => x.year === y)), t.filter(x => x.year === y).length]), hi = Math.max(...yr.map(y => y[1]), 1);
    $('#yearbars').innerHTML = yr.map(y => `<div><span><b>${esc(y[0])}</b>, ${y[2]} ${y[2] === 1 ? 'event' : 'events'}</span><i style="width:${Math.max(18, y[1] / hi * 100)}%">${num(y[1])}</i></div>`).join('');
    drawOrgs();
    const every = t.filter(x => /^kampala open/i.test(x.name));
    $('#kosum').innerHTML = `<b>${num(people(every))}</b>people since ${Math.min(...every.map(x => +x.year))}, including the 2026 speech event`;
    const ko = every.filter(x => !/speech/i.test(x.name) && +x.people).sort((a, b) => b.year - a.year), top = Math.max(...ko.map(x => +x.people), 1);
    $('#kobars').innerHTML = ko.map(x => `<div><span><b>${esc(x.name)}</b>, ${esc(x.year)}</span><i style="width:${Math.max(18, x.people / top * 100)}%">${num(x.people)}</i></div>`).join('');
    const up = S.events.filter(e => (e.end || e.start) >= today).sort((a, b) => a.start.localeCompare(b.start)); $('#upbox').hidden = !up.length;
    $('#upcoming').innerHTML = up.map(e => `<div><h3>${esc(e.name)}</h3><p><b>${esc(span(e.start, e.end))}</b></p><p>${esc([e.mode, e.format, e.fee].filter(Boolean).join(', '))}</p>${e.deadline >= today ? `<p>Register by ${esc(day(e.deadline))}</p>` : ''}<p>${url(e.teamReg) ? `<a href="${url(e.teamReg)}" target="_blank" rel="noopener">Register a team</a>` : '<a href="https://africandebatecalendar.debatefoster.org/" target="_blank" rel="noopener">See it on the calendar</a>'}</p></div>`).join('');
    drawRecord(); drawNext(); drawNums();
  }
  $('#t-q').oninput = $('#t-y').onchange = () => drawRecord(); $('#more').onclick = () => drawRecord(true);

  function drawNext() {
    const a = S.ac, r = a.reg, e = S.events.filter(x => (x.end || x.start) >= today).sort((p, q) => /^kampala open/i.test(q.name) - /^kampala open/i.test(p.name) || p.start.localeCompare(q.start))[0], cam = S.site.camps || [], free = cam.filter(c => c.status === 'Looking for a host').length;
    const open = r && r.state === 'open' && Date.parse(r.closesAt) > Date.now();
    $('#next').innerHTML = `<a href="#academy"><b>Academy Cohort ${esc(a.year)}</b><span>${open ? 'Registration is open' : 'Live classes every Sunday'}</span></a><a href="#camps"><b>Regional camps ${esc(S.site.settings.CampYear)}</b><span>${free ? `${free === 4 ? 'All four regions need' : free === 1 ? 'One region needs' : free + ' regions need'} a host` : 'Dates and venues are up'}</span></a>` + (e ? `<a href="#tournaments"><b>${esc(e.name)}</b><span>${esc(span(e.start, e.end))}</span></a>` : '<a href="#drive"><b>Foster Drive</b><span>Donate today</span></a>');
  }
  let count = '';
  function drawNums() {
    const t = S.tabs, s = S.site.settings, n = v => +String(v || '').replace(/\D/g, '') || 0, other = n(s.OtherPeople), camps = n(s.CampPeople), school = S.ac.scholars || n(s.AcademyPeople), all = people(t) + other + camps + school, y0 = Math.min(...S.ac.cohorts.filter(c => c.graduated).map(c => c.year)), orgs = (S.site.partners || []).length;
    $('#gapnote').hidden = !!other;
    const key = [all, t.length, S.ac.graduates, orgs].join(); if (key === count) return; count = key;
    $$('[data-total]').forEach(b => { b.innerHTML = `<b data-n="${all}">${num(all)}</b><span>people reached</span><ul class="split">${[[people(t), 'at tournaments'], [camps, 'at our camps'], [school, 'in the Academy'], [other, 'at other events']].filter(x => x[0]).map(x => `<li><b>${num(x[0])}</b>${x[1]}</li>`).join('')}</ul>`; });
    $$('[data-nums]').forEach(b => { b.innerHTML = [[t.length, 'tournaments hosted, co-hosted or tabbed'], [S.ac.graduates, 'Academy graduates since ' + y0], [orgs, 'organisations worked with']].map(x => `<div><b data-n="${x[0]}">${num(x[0])}</b><span>${esc(x[1])}</span></div>`).join(''); });
    if (!still) $$('[data-n]:not(button)').forEach(b => tick.observe(b));
  }
  // the numbers count up the first time they come into view
  const tick = new IntersectionObserver(es => es.forEach(({ target: b, isIntersecting: on }) => {
    if (!on) return; tick.unobserve(b); const to = +b.dataset.n, t0 = performance.now();
    (function step(t) { const p = Math.min(1, (t - t0) / 1100), v = b.isConnected; b.textContent = num(Math.round(to * (1 - Math.pow(1 - Math.max(0, p), 3)))); if (p < 1 && v) requestAnimationFrame(step); })(t0);
  }), { threshold: .3 });

  // ---- live sources. Each one fails quietly and keeps what is already on the page
  const post = (to, body) => fetch(to, { method: 'POST', credentials: 'omit', body: JSON.stringify(body) }).then(r => r.json()).then(r => { if (r.error) throw Object.assign(new Error(r.error), { said: true }); return r.result; });
  function live() {
    if (C.api) fetch(C.api, { credentials: 'omit' }).then(r => r.json()).then(r => { if (!r.result) return; S.site = r.result; store.set('df-site2', S.site); drawSite(); drawCalendar(); drawNext(); drawNums(); }).catch(() => {});
    if (C.academy) post(C.academy, { fn: 'publicData', args: [] }).then(d => {
      const i = d.impact; if (!i) return;
      S.ac = { scholars: i.scholars, graduates: i.graduates, cohorts: i.cohorts.map(c => ({ year: +c.year, graduated: c.graduated })), names: i.honour || [], coaches: d.trainers.filter(t => t.coach).map(t => ({ name: t.name, title: t.title })), reg: d.reg, year: d.cfg.year };
      store.set('df-academy', S.ac); drawAcademy();
    }).catch(() => {});
    if (C.calendar) post(C.calendar, { fn: 'data' }).then(d => {
      const t = d.tabs.filter(x => K.ours(x, S.site)).map(x => K.slim(x, S.site)); if (!t.length) return;
      S.tabs = t; S.events = d.events.filter(x => (mine(x.org) || /fundisa/i.test(x.name) || flagOf(x.name)) && x.start); store.set('df-tabs3', t); store.set('df-events', S.events); drawCalendar();
    }).catch(() => {});
  }

  // ---- forms: a draft survives a reload or a dropped connection
  const LABEL = { host: 'Your offer has reached us. We will contact you about the next step.', pledge: 'Your pledge has reached us. We will contact you to arrange it.', partner: 'Your request has reached us. We will contact you to talk it through.', volunteer: 'You are on our list. We will contact you when a role fits.', message: 'Your message has reached us. We will reply by email.' };
  const values = f => { const o = {}; for (const [k, v] of new FormData(f)) if (['offer', 'giving', 'how', 'help'].includes(k)) (o[k] = o[k] || []).push(v); else o[k] = v; return o; };
  ['host', 'pledge', 'partner', 'volunteer', 'message'].forEach(k => {
    const f = $('#f-' + k), say = $('.say', f), key = 'df-draft-' + k, was = store.get(key);
    if (was) { for (const n in was) if (n !== 'ok' && n !== 'website') [...f.elements].filter(e => e.name === n).forEach(e => { if (e.type === 'checkbox') e.checked = [].concat(was[n]).includes(e.value); else e.value = was[n]; }); if (k === 'host') setRegion(f.region.value); if (k === 'pledge') setDest(f.dest.value); }
    f.addEventListener('input', () => store.set(key, values(f)));
    f.addEventListener('submit', async ev => {
      ev.preventDefault(); say.className = 'say bad';
      const bad = [...f.elements].find(e => e.willValidate && !e.checkValidity());
      if (bad) { say.textContent = bad.type === 'checkbox' ? 'Tick the box so that we may contact you.' : (bad.labels[0].firstChild.textContent.trim() + ': ' + (bad.value ? 'check this one.' : 'fill this in.')); bad.focus(); return; }
      const v = values(f); const pick = { pledge: ['giving', 'Choose at least one thing you would like to give.'], partner: ['how', 'Choose at least one way to work with us.'], volunteer: ['help', 'Choose at least one thing you can help with.'] }[k];
      if (pick && !v[pick[0]]) { say.textContent = pick[1]; return; }
      if (full) { say.className = 'say good'; say.textContent = 'This is the preview, so nothing was sent. On the live site this goes to your Google Sheet and your email.'; return; }
      const b = $('.btn', f); b.disabled = true; say.className = 'say'; say.textContent = 'Sending';
      try { await post(C.api, { fn: k, arg: v }); f.reset(); store.set(key, null); if (k === 'host') setRegion(''); say.className = 'say good'; say.textContent = LABEL[k]; }
      catch (e) { say.className = 'say bad'; say.textContent = e.said ? e.message : 'It did not send. Check your connection and try again. What you typed is still here.'; }
      b.disabled = false;
    });
  });
  $('#f-cert').addEventListener('submit', async e => {
    e.preventDefault(); const say = $('.say', e.target), v = $('#c-no').value.trim().toUpperCase();
    if (!/^DFA-\d{4}-[A-Z0-9]{5}$/.test(v)) { say.textContent = 'Type the ID exactly as printed, for example DFA-2027-7KQ4M.'; return; }
    say.textContent = 'Checking';
    try { const r = await post(C.academy, { fn: 'verifyCertificate', args: [v] }); say.textContent = r.ok ? `Valid. Issued to ${r.name}, Cohort ${r.year}, on ${r.issued}.` : r.message; }
    catch { say.textContent = full ? 'The check works on the live site. This preview is not allowed to call the Academy.' : 'We could not reach the Academy. Try again in a moment.'; }
  });

  drawSite(); drawCalendar(); drawAcademy(); show(true); live();
})();
