(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], API = window.DF_CONFIG.api, DEMO = window.DF_DEMO;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const see = v => { v = String(v || '').trim(); const id = /(drive|docs)\.google\.com/.test(v) && (/[-\w]{25,}/.exec(v) || [])[0]; return id ? 'https://lh3.googleusercontent.com/d/' + id + '=w600' : /^(https:|data:image|blob:)/.test(v) ? v : /^\/img\//.test(v) ? v.slice(1) : ''; };
  // the sections, in the words of the site rather than the spreadsheet
  const INFO = {
    Team: ['Staff and board', 'People on the site. Upload the sharpest portrait you have: a cut-out PNG looks best.', 'person'], Gallery: ['Photo albums', 'One album for each activity. Get permission before you publish photos, and for children, from a parent or the school.', 'album'],
    Camps: ['Regional camps', 'When a host is confirmed, fill in the date and venue here.', 'camp'], News: ['News', 'The newest four show on the home page.', 'story'], Drives: ['Foster Drive reports', 'What was collected, and where it went.', 'drive'],
    Stories: ['Alumni stories', 'Graduates in their own words. The list of graduates itself comes from the Academy.', 'alumni story'], Flagships: ['Flagship tournaments', 'Editions and people are counted from the African Debate Calendar, using "Name on the calendar".', 'tournament'],
    Partners: ['Organisations', 'Everyone you have worked with. "Also written as" helps the site find them on the Calendar.', 'organisation'], Videos: ['YouTube videos', 'Paste the link. They show under the gallery.', 'video'],
    Values: ['Values', 'Untick Show to hide one.', 'value'], Journey: ['Our story, by year', '', 'year'], Plans: ['Where we are going', '', 'plan'], Settings: ['Words, links and settings', 'The Executive Director’s note, vision, mission, social links, giving details and counters.', '']
  };
  const LONG = ['HeroText', 'Vision', 'Mission', 'Letter', 'Thanks', 'BankDetails', 'Quote'];
  let token = '', D = null, tab = 'Team';
  const keep = { get() { try { return sessionStorage.getItem('df-manager') || ''; } catch { return ''; } }, set(v) { try { v ? sessionStorage.setItem('df-manager', v) : sessionStorage.removeItem('df-manager'); } catch { /* private mode */ } } };
  let timer; function say(t, bad) { const m = $('#msg'); m.textContent = t; m.className = bad ? 'bad' : ''; m.hidden = false; clearTimeout(timer); timer = setTimeout(() => { m.hidden = true; }, bad ? 7000 : 3000); }
  async function call(fn, arg) {
    if (DEMO) return demo(fn, arg);
    if (!API) throw new Error('config.js has no Apps Script address yet. See the deployment guide.');
    let r; try { r = await (await fetch(API, { method: 'POST', credentials: 'omit', body: JSON.stringify({ fn, arg: { ...arg, token } }) })).json(); } catch { throw new Error('No connection. Nothing was saved. Try again.'); }
    if (r.error) { if (/sign in again/.test(r.error)) leave(); throw new Error(r.error); }
    return r.result;
  }
  // the preview keeps changes on this screen only
  async function demo(fn, a) {
    const T = a && D && D.tabs[a.tab];
    if (fn === 'manage') return window.DF_DEMO;
    if (fn === 'saveRow') { if (a.row) T.rows.find(r => r.row === a.row).v = a.now; else T.rows.push({ row: Date.now(), v: a.now }); return T; }
    if (fn === 'deleteRow') { T.rows = T.rows.filter(r => r.row !== a.row); return T; }
    if (fn === 'upload') return { url: a.data, show: a.data }; if (fn === 'makeAlbum') return 'preview-album'; if (fn === 'albumPhotos') return []; return true;
  }
  function leave() { token = ''; keep.set(''); D = null; $('#app').hidden = $('#who').hidden = true; $('#in').hidden = false; $('#f2').hidden = true; $('#f1').hidden = false; if ($('#ed').open) $('#ed').close(); }
  async function enter() { D = await call('manage', {}); $('#in').hidden = true; $('#app').hidden = $('#who').hidden = false; draw(); }

  const busy = async (b, f, err) => { b.disabled = true; const t = b.textContent; b.textContent = 'Working'; try { await f(); } catch (e) { if (err) err.textContent = e.message; else say(e.message, true); } b.disabled = false; b.textContent = t; };
  $('#f1').onsubmit = e => { e.preventDefault(); const er = $('.err', e.target); er.textContent = ''; const v = $('#em').value.trim(); if (!v) { er.textContent = 'Type your email.'; return; } busy($('.btn', e.target), async () => { await call('signIn', { email: v }); $('#sent').textContent = `If ${v} is on the Managers list, a code is on its way. It works for 10 minutes.`; $('#f1').hidden = true; $('#f2').hidden = false; $('#cd').focus(); }, er); };
  $('#f2').onsubmit = e => { e.preventDefault(); const er = $('.err', e.target); er.textContent = ''; busy($('.btn', e.target), async () => { const r = await call('checkCode', { email: $('#em').value.trim(), code: $('#cd').value.trim() }); token = r.token; keep.set(token); $('#cd').value = ''; await enter(); }, er); };
  $('#back').onclick = () => { $('#f2').hidden = true; $('#f1').hidden = false; };
  $('#out').onclick = () => { const t = token; if (DEMO) return say('You would be signed out here.'); call('signOut', { token: t }).catch(() => {}); leave(); };

  const at = (t, h) => D.tabs[t].cols.findIndex(c => c.h === h);
  function draw() {
    const fresh = t => D.tabs[t].rows.filter(r => r.v[at(t, 'Status')] === 'New').length, btn = (t, name, n) => `<button data-tab="${esc(t)}" ${t === tab ? 'aria-current="page"' : ''}>${esc(name)}${n ? `<i aria-label="${n} new">${n}</i>` : ''}</button>`;
    $('#side').innerHTML = '<h3>On the site</h3>' + Object.keys(INFO).map(t => btn(t, INFO[t][0])).join('') + '<h3>What people sent</h3>' + D.inbox.map(t => btn(t, t, fresh(t))).join('');
    const T = D.tabs[tab], inbox = D.inbox.includes(tab), i = INFO[tab] || [tab, 'Set a status and leave a note for the team. People are never emailed from here.', ''];
    const rows = inbox ? [...T.rows].reverse() : T.rows;
    $('#main').innerHTML = `<div class="head"><div><h2>${esc(i[0])}</h2><p>${esc(i[1])}</p></div>${i[2] ? `<button class="btn" data-add>Add ${/^[aeiou]/.test(i[2]) ? 'an' : 'a'} ${esc(i[2])}</button>` : ''}</div>` + (rows.map(r => line(T, r, inbox)).join('') || `<p class="mute">${inbox ? 'Nothing yet. New ones also arrive by email.' : 'Nothing here yet. This part stays hidden on the site until you add something.'}</p>`);
  }
  function line(T, r, inbox) {
    const get = h => { const k = T.cols.findIndex(c => c.h === h); return k < 0 ? '' : r.v[k]; };
    if (tab === 'Settings') return `<div class="item" style="grid-template-columns:minmax(0,1fr) auto"><div><b>${esc(get('Key').replace(/([a-z])([A-Z0-9])/g, '$1 $2'))}</b><p>${esc(get('Value') || 'Empty')}</p></div><button class="btn o s" data-row="${r.row}">Edit</button></div>`;
    const title = get('Name') || get('Title') || get('Region') || get('Organisation') || 'Untitled', sub = inbox ? [get('Organisation'), get('Region') || get('For') || get('Can help with') || get('About'), get('Received')] : [get('Role'), get('Year'), get('Status'), get('Text') || get('About') || get('Story') || get('Place')], ph = see(get('Photo') || get('Logo') || get('Photo folder').split(',')[0]);
    const off = T.cols[0].kind === 'tick' && !/^true$/i.test(r.v[0]);
    return `<div class="item${off ? ' off' : ''}">${ph ? `<img src="${esc(ph)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<div class="no" aria-hidden="true">${esc(title.split(/\s+/).slice(0, 2).map(w => w[0]).join(''))}</div>`}<div><b>${esc(title)}</b>${get('Group') || (inbox && get('Status')) ? `<span class="tag">${esc(get('Group') || get('Status'))}</span>` : ''}${off ? '<span class="tag">Hidden</span>' : ''}<p>${esc(sub.filter(Boolean).join(', '))}</p></div><button class="btn o s" data-row="${r.row}">${inbox ? 'Open' : 'Edit'}</button></div>`;
  }
  $('#side').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; draw(); scrollTo(0, 0); } };
  $('#main').onclick = e => { const b = e.target.closest('[data-row]'); if (b) edit(D.tabs[tab].rows.find(r => r.row === +b.dataset.row)); if (e.target.closest('[data-add]')) edit(null); };

  // a picture from a phone is often 8 MB: shrink it to 2000 pixels, which is still sharper than any screen here
  async function shrink(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error(file.name + ' is not a JPG, PNG or WebP picture. On an iPhone, share it as "Most compatible".');
    const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 2000 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    return file.type === 'image/jpeg' ? c.toDataURL('image/jpeg', .92) : c.toDataURL('image/webp', .92).startsWith('data:image/webp') ? c.toDataURL('image/webp', .92) : c.toDataURL('image/png'); // keeps see-through backgrounds
  }
  let open = null;
  function edit(r) {
    const T = D.tabs[tab], inbox = D.inbox.includes(tab), v = r ? [...r.v] : T.cols.map((c, i) => c.kind === 'tick' ? 'TRUE' : ''); open = { r, was: r && [...r.v] };
    const field = (c, i) => {
      const id = 'e' + i, name = esc(c.h);
      if (c.lock) return '';
      if (tab === 'Settings') { const key = v[0]; return `<label for="${id}">${esc(v[2] || key)}</label>${LONG.includes(key) ? `<textarea id="${id}" class="${key === 'Letter' ? 'xl' : ''}">${esc(v[i])}</textarea>` : `<input id="${id}" value="${esc(v[i])}">`}`; }
      if (c.kind === 'tick') return `<label class="tick"><input type="checkbox" id="${id}" ${/^true$/i.test(v[i]) ? 'checked' : ''}>Show on the site</label>`;
      if (c.list) return `<label>${name}<select id="${id}">${(v[i] && !c.list.includes(v[i]) ? [v[i], ...c.list] : ['', ...c.list]).map(o => `<option value="${esc(o)}" ${o === v[i] ? 'selected' : ''}>${esc(o || 'Choose')}</option>`).join('')}</select></label>`;
      if (c.kind === 'long') return `<label>${name}<textarea id="${id}">${esc(v[i])}</textarea></label>`;
      if (c.kind === 'date') return `<label>${name}<input id="${id}" ${!v[i] || /^\d{4}-\d\d-\d\d$/.test(v[i]) ? 'type="date"' : ''} value="${esc(v[i])}"></label>`;
      if (c.kind === 'photo') return `<div><label for="${id}f">${name}</label><div class="pick"><img id="${id}p" src="${esc(see(v[i]))}" alt="" ${see(v[i]) ? '' : 'hidden'} referrerpolicy="no-referrer"><div><input type="file" id="${id}f" data-photo="${id}" accept="image/jpeg,image/png,image/webp"><p class="mute" data-note>Large pictures are fine. They keep their sharpness.</p><input type="hidden" id="${id}" value="${esc(v[i])}">${v[i] ? `<button type="button" class="btn o s" data-clear="${id}" style="margin-top:8px">Remove picture</button>` : ''}</div></div></div>`;
      if (c.kind === 'album') return `<div><label for="${id}f">Photos</label><input type="file" id="${id}f" data-album="${id}" multiple accept="image/jpeg,image/png,image/webp"><p class="mute" data-note>Choose as many as you like. The first one shows largest, in order of file name.</p><input type="hidden" id="${id}" value="${esc(v[i])}"><div class="shots" id="${id}s"></div></div>`;
      return `<label>${name}<input id="${id}" value="${esc(v[i])}"></label>`;
    };
    $('#ed').innerHTML = `<form><h2 id="edt">${esc(r ? (tab === 'Settings' ? v[0].replace(/([a-z])([A-Z0-9])/g, '$1 $2') : inbox ? v[at(tab, 'Name')] : 'Edit ' + (INFO[tab] || ['', '', 'row'])[2]) : 'Add ' + INFO[tab][2])}</h2>${inbox ? `<dl class="read">${T.cols.map((c, i) => c.lock && v[i] ? `<dt>${esc(c.h)}</dt><dd>${esc(v[i].replace(/^'/, ''))}</dd>` : '').join('')}</dl>` : ''}${T.cols.map(field).join('')}<p class="err" role="alert"></p><div class="foot"><button class="btn" data-save>Save</button><button class="btn o" type="button" data-close>Cancel</button>${r && !inbox && tab !== 'Settings' ? '<button class="btn o del" type="button" data-del>Delete</button>' : ''}</div></form>`;
    $('#ed').showModal();
    const al = T.cols.findIndex(c => c.kind === 'album'); if (al >= 0 && v[al]) shots('e' + al, v[al]);
  }
  async function shots(id, folder) {
    const box = $('#' + id + 's'), own = /^\/img\//.test(folder), l = own ? folder.split(',').map(x => x.trim()) : await call('albumPhotos', { album: folder }).catch(e => { say(e.message, true); return []; });
    box.innerHTML = l.map(u => `<div><img src="${esc(own ? see(u) : u + '=w300')}" alt="" referrerpolicy="no-referrer"><button type="button" data-shot="${esc(u)}">Remove</button></div>`).join('');
  }
  const read = () => D.tabs[tab].cols.map((c, i) => { const e = $('#e' + i); return !e ? (open.was ? open.was[i] : '') : c.kind === 'tick' ? (e.checked ? 'TRUE' : 'FALSE') : e.value.trim(); });
  $('#ed').onchange = async e => {
    const f = e.target.files; if (!f || !f.length) return;
    const note = $('[data-note]', e.target.parentNode), save = $('[data-save]'), person = ($('#e' + Math.max(at(tab, 'Name'), at(tab, 'Title'))) || {}).value || 'photo'; save.disabled = true;
    try {
      if (e.target.dataset.photo) { const id = e.target.dataset.photo; note.textContent = 'Uploading'; const r = await call('upload', { data: await shrink(f[0]), name: person }); $('#' + id).value = r.url; const p = $('#' + id + 'p'); p.src = see(r.url) || r.show; p.hidden = false; note.textContent = 'Uploaded. Press Save to put it on the site.'; }
      else {
        const id = e.target.dataset.album, h = $('#' + id), box = $('#' + id + 's'); if (!h.value || /^\/img\//.test(h.value)) { if (person === 'photo') throw new Error('Type a title first, then add the photos.'); h.value = await call('makeAlbum', { name: person }); box.innerHTML = ''; }
        for (let i = 0; i < f.length; i++) { note.textContent = `Uploading ${i + 1} of ${f.length}`; const r = await call('upload', { data: await shrink(f[i]), name: f[i].name.replace(/\.\w+$/, ''), album: h.value }); box.insertAdjacentHTML('beforeend', `<div><img src="${esc(r.show)}" alt="" referrerpolicy="no-referrer"><button type="button" data-shot="${esc(r.show)}">Remove</button></div>`); }
        note.textContent = `${f.length} uploaded. Press Save to put them on the site.`;
      }
    } catch (x) { note.textContent = x.message; note.className = 'err'; }
    save.disabled = false; e.target.value = '';
  };
  $('#ed').onclick = async e => {
    const t = e.target, er = $('.err[role]', $('#ed'));
    if (t.closest('[data-close]')) { $('#ed').close(); return; }
    if (t.dataset.clear) { $('#' + t.dataset.clear).value = ''; $('#' + t.dataset.clear + 'p').hidden = true; t.remove(); return; }
    if (t.dataset.shot) { const h = $('#ed [data-album]').dataset.album, f = $('#' + h); if (/^\/img\//.test(f.value)) { f.value = f.value.split(',').map(x => x.trim()).filter(x => x !== t.dataset.shot).join(', '); t.parentNode.remove(); } else busy(t, async () => { await call('removePhoto', { album: f.value, photo: t.dataset.shot }); t.parentNode.remove(); }); return; }
    if (t.dataset.del !== undefined) { if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = 'Press again to delete'; return; } busy(t, async () => { D.tabs[tab] = await call('deleteRow', { tab, row: open.r.row, was: open.was }); $('#ed').close(); draw(); say('Deleted.'); }, er); }
  };
  $('#ed').addEventListener('submit', e => {
    e.preventDefault(); const er = $('.err[role]', $('#ed')), now = read(), k = Math.max(at(tab, 'Name'), at(tab, 'Title')); er.textContent = '';
    if (!open.r && k >= 0 && !now[k]) { er.textContent = 'Fill in the ' + D.tabs[tab].cols[k].h.toLowerCase() + '.'; return; }
    busy($('[data-save]'), async () => { D.tabs[tab] = await call('saveRow', { tab, row: open.r && open.r.row, was: open.was, now }); $('#ed').close(); draw(); say(D.inbox.includes(tab) ? 'Saved.' : 'Saved. The site shows it within about a minute.'); }, er);
  });
  if (DEMO) { $('#demo').hidden = false; enter(); } else { token = keep.get(); if (token) enter().catch(e => { leave(); if (!/sign in/.test(e.message)) say(e.message, true); }); }
})();
