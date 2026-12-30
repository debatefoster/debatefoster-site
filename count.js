/* The counting rule for the reach counter, in one place.
   A tournament on the African Debate Calendar counts when Debate Foster is named among its organisers or staff,
   when it ran on one of our own tab accounts (OurTabs in Settings), or when it is one of our flagships.
   Tabber training rooms are not tournaments, so they never count. */
window.DF_COUNT = (() => {
  const low = v => String(v || '').trim().toLowerCase(), list = v => low(v).split(',').map(x => x.trim()).filter(Boolean);
  const staff = t => [t.org, t.tabTeam, t.cap, t.equity].filter(Boolean).join(' | ').toLowerCase();
  const isFlag = (f, name) => list(f.match).some(m => low(name).startsWith(m));
  const host = t => (/^https:\/\/([\w-]+)\.calicotab\.com/.exec(low(t.url)) || [])[1];
  const ours = (t, site) => !/tabber training/i.test(t.name) && (staff(t).includes('debate foster') || list(site.settings.OurTabs || 'debatefoster').includes(host(t)) || (site.flagships || []).some(f => isFlag(f, t.name)));
  const slim = (t, site) => {
    const who = staff(t), f = (site.flagships || []).find(x => x.partner && isFlag(x, t.name));
    const w = (site.partners || []).filter(p => [low(p.name), ...list(p.alias)].some(x => who.includes(x)) || (f && low(f.partner) === low(p.name))).map(p => p.name);
    const o = { year: String(t.year), name: t.name, format: t.format, location: t.location, people: t.people, url: t.url }; if (w.length) o.with = w; return o;
  };
  const people = l => l.reduce((s, x) => s + (+x.people || 0), 0);
  return { ours, slim, isFlag, people };
})();
