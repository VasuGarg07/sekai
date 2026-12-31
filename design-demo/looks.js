const PAGE_DELAY = 3500;
const FIELDS = `id title { english romaji } coverImage { extraLarge color } bannerImage description(asHtml: false) averageScore episodes genres format status seasonYear isAdult`;
const SAFE = 'type: ANIME, isAdult: false, genre_not_in: ["Ecchi"]';
const POOLS = {
  airing: ['Top airing', 'status: RELEASING, sort: TRENDING_DESC'],
  popular: ['Most popular', 'sort: POPULARITY_DESC'],
  favourite: ['Most favourite', 'sort: FAVOURITES_DESC'],
  completed: ['Latest completed', 'status: FINISHED, sort: END_DATE_DESC'],
  recent: ['Recently released', 'status: RELEASING, sort: UPDATED_AT_DESC'],
};
const HOME = `{ spotlight: Page(perPage: 6) { media(${SAFE}, season: FALL, seasonYear: 2026, sort: POPULARITY_DESC) { ${FIELDS} } }
  ${Object.entries(POOLS).map(([k, [, args]]) => `${k}: Page(perPage: ${k === 'recent' ? 12 : 6}) { media(${SAFE}, ${args}) { ${FIELDS} } }`).join(' ')} }`;
const LIST = `query ($search: String, $genre: String, $format: MediaFormat, $status: MediaStatus, $sort: [MediaSort]) {
  Page(perPage: 24) { media(${SAFE}, search: $search, genre: $genre, format: $format, status: $status, sort: $sort) { ${FIELDS} } } }`;
const DETAIL = `query ($id: Int) { Media(id: $id) { ${FIELDS} duration season studios(isMain: true) { nodes { name } } tags { name isGeneralSpoiler isMediaSpoiler } trailer { id site thumbnail }
  relations { edges { relationType node { type ${FIELDS} } } } recommendations(perPage: 6) { nodes { mediaRecommendation { ${FIELDS} } } } } }`;

const STATUSES = { watching: 'Watching', 'plan-to-watch': 'Plan to watch', completed: 'Completed', 'on-hold': 'On hold', rewatch: 'Rewatch', dropped: 'Dropped' };
const FORMATS = { TV: 'TV', MOVIE: 'Movie', OVA: 'OVA', ONA: 'ONA', SPECIAL: 'Special', TV_SHORT: 'TV short', MUSIC: 'Music' };
const AIRING = { RELEASING: 'Airing', FINISHED: 'Finished', NOT_YET_RELEASED: 'Upcoming' };
const SORTS = { POPULARITY_DESC: 'Popularity', TRENDING_DESC: 'Trending', SCORE_DESC: 'Score', START_DATE_DESC: 'Newest', FAVOURITES_DESC: 'Favourites', UPDATED_AT_DESC: 'Recently updated', END_DATE_DESC: 'Recently finished' };
const GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mecha', 'Music', 'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller'];
const START = { airing: { status: 'RELEASING', sort: 'TRENDING_DESC' }, popular: { sort: 'POPULARITY_DESC' }, favourite: { sort: 'FAVOURITES_DESC' }, completed: { status: 'FINISHED', sort: 'END_DATE_DESC' }, recent: { status: 'RELEASING', sort: 'UPDATED_AT_DESC' }, explore: { sort: 'POPULARITY_DESC' } };

const app = document.querySelector('#app');
const loading = document.querySelector('.loading');
const toast = document.querySelector('.toast');
const known = new Map();
const mine = new Map();
const pools = {};
let page = 'home', slide = 0, tab = 'all', which = 'explore', filters = {}, detail, run = 0, listRun = 0, shownHash, toastTimer;

const $ = selector => app.querySelector(selector);
const esc = text => String(text ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const pressed = on => `aria-pressed="${Boolean(on)}"`;
const options = (items, chosen) => Object.entries(items).map(([k, v]) => `<option value="${k}" ${k === chosen ? 'selected' : ''}>${v}</option>`).join('');
const facts = s => [FORMATS[s.format], s.episodes && `${s.episodes} ep`, s.year].filter(Boolean).join(', ');
const score = s => s.score ? `<span class="score">★ ${s.score / 10}</span>` : '';

async function ask(query, variables) {
  const key = JSON.stringify([query, variables]);
  const kept = sessionStorage.getItem(key);
  if (kept) return JSON.parse(kept);
  const res = await fetch('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) });
  const { data } = await res.json();
  if (!res.ok || !data) throw new Error('AniList request failed');
  try { sessionStorage.setItem(key, JSON.stringify(data)); } catch { sessionStorage.clear(); }
  return data;
}

function toShow(m) {
  const show = {
    id: m.id, title: m.title.english ?? m.title.romaji, cover: m.coverImage.extraLarge, color: m.coverImage.color ?? '#7f8db0', banner: m.bannerImage, score: m.averageScore, episodes: m.episodes,
    genres: m.genres, format: m.format, status: m.status, year: m.seasonYear, story: new DOMParser().parseFromString(m.description ?? '', 'text/html').body.textContent,
  };
  known.set(show.id, show);
  return show;
}

const addButton = s => `<button class="main-button" data-toggle="${s.id}" ${pressed(mine.has(s.id))}>${mine.has(s.id) ? 'In watchlist' : 'Add to watchlist'}</button>`;
const statusSelect = s => `<select class="status" data-status="${s.id}" aria-label="Watch status of ${esc(s.title)}">${options(STATUSES, mine.get(s.id))}</select>`;
const card = (s, extra = '') => `<article class="card" style="--c:${s.color}"><a class="cover" href="#/anime/${s.id}" tabindex="-1" aria-hidden="true"><img src="${esc(s.cover)}" alt="" loading="lazy"></a>
  <button class="quick" data-toggle="${s.id}" ${pressed(mine.has(s.id))} aria-label="${esc(s.title)}: ${mine.has(s.id) ? 'remove from' : 'add to'} watchlist">${mine.has(s.id) ? '✓' : '+'}</button>
  <h3><a href="#/anime/${s.id}">${esc(s.title)}</a></h3><p>${score(s)} ${esc(facts(s))}</p>${extra}</article>`;

const pages = {
  home() {
    const s = pools.spotlight[slide];
    return `<section class="spot" style="--c:${s.color}" aria-label="Spotlight"><div class="spot-art"><img src="${esc(s.banner ?? s.cover)}" alt=""></div>
        <a class="spot-cover" href="#/anime/${s.id}" tabindex="-1" aria-hidden="true"><img src="${esc(s.cover)}" alt=""></a>
        <div class="spot-text"><h1>${esc(s.title)}</h1><p class="meta">${score(s)} ${esc(facts(s))}</p><p class="story">${esc(s.story)}</p>
          <div class="buttons">${addButton(s)}<a class="other-button" href="#/anime/${s.id}">Details</a></div></div>
        <div class="slides"><button data-slide="${slide - 1}" aria-label="Previous show">‹</button><span>${slide + 1} of ${pools.spotlight.length}</span><button data-slide="${slide + 1}" aria-label="Next show">›</button></div></section>
      <div class="lists">${['airing', 'popular', 'favourite', 'completed'].map(k => `<section class="list"><div class="heading"><h2>${POOLS[k][0]}</h2><a href="#/list/${k}">View all</a></div>
        <ol>${pools[k].map(x => `<li><a class="row" href="#/anime/${x.id}"><img src="${esc(x.cover)}" alt="" loading="lazy"><span><b>${esc(x.title)}</b><small>${score(x)} ${esc(facts(x))}</small></span></a></li>`).join('')}</ol></section>`).join('')}</div>
      <section class="block"><div class="heading"><h2>Recently released</h2><a href="#/list/recent">View all</a></div><div class="grid">${pools.recent.map(x => card(x)).join('')}</div></section>`;
  },
  list() {
    const select = (name, label, items, any) => `<label>${label}<select data-filter="${name}">${any ? `<option value="">${any}</option>` : ''}${options(items, filters[name])}</select></label>`;
    const title = filters.search ? `Results for “${esc(filters.search)}”` : POOLS[which]?.[0] ?? 'Explore';
    return `<section class="block first"><h1>${title}</h1>
      <div class="filters">${select('genre', 'Genre', Object.fromEntries(GENRES.map(g => [g, g])), 'All genres')}${select('format', 'Type', FORMATS, 'All types')}${select('status', 'Airing', AIRING, 'Any')}${select('sort', 'Sort by', SORTS)}</div>
      <div class="grid results"></div></section>`;
  },
  watchlist() {
    const all = [...mine.keys()].map(id => known.get(id)).reverse();
    const shown = all.filter(s => tab === 'all' || mine.get(s.id) === tab);
    return `<section class="block first"><h1>My watchlist</h1><div class="tabs" role="group" aria-label="Status">${Object.entries({ all: 'All', ...STATUSES }).map(([k, v]) => `<button data-tab="${k}" ${pressed(k === tab)}>${v} <span>${k === 'all' ? all.length : all.filter(s => mine.get(s.id) === k).length}</span></button>`).join('')}</div>
      ${shown.length ? `<div class="grid">${shown.map(s => card(s, statusSelect(s))).join('')}</div>` : '<p class="message">No shows here yet. Use the + button on any show to add it.</p>'}</section>`;
  },
  anime() {
    const { show: s, media: m, related, similar } = detail;
    const about = { Type: FORMATS[s.format], Status: AIRING[s.status], Season: m.season && `${m.season[0]}${m.season.slice(1).toLowerCase()} ${s.year}`, Episodes: s.episodes, Length: m.duration && `${m.duration} min`, Studio: m.studios.nodes[0]?.name };
    const trailer = m.trailer?.site === 'youtube' && m.trailer;
    const tags = m.tags.filter(t => !t.isGeneralSpoiler && !t.isMediaSpoiler).slice(0, 8).map(t => t.name).join(', ');
    return `<article class="detail" style="--c:${s.color}"><div class="banner"><img src="${esc(s.banner ?? s.cover)}" alt=""></div>
      <div class="intro"><div class="big-cover"><img src="${esc(s.cover)}" alt=""></div>
        <div class="intro-text"><h1>${esc(s.title)}</h1><p class="meta">${score(s)} ${esc(s.genres.join(', '))}</p><div class="buttons">${addButton(s)}${mine.has(s.id) ? statusSelect(s) : ''}</div><p class="story">${esc(s.story || 'No synopsis yet.')}</p></div>
        <dl>${Object.entries(about).filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}${tags ? `<div class="wide"><dt>Tags</dt><dd>${esc(tags)}</dd></div>` : ''}</dl></div>
      ${trailer ? `<section class="block"><div class="heading"><h2>Trailer</h2></div><a class="trailer" href="https://www.youtube.com/watch?v=${encodeURIComponent(trailer.id)}" target="_blank" rel="noopener"><img src="${esc(trailer.thumbnail)}" alt=""><span class="main-button">Watch on YouTube</span></a></section>` : ''}
      ${related.length ? `<section class="block"><div class="heading"><h2>Related</h2></div><div class="grid">${related.map(x => card(x)).join('')}</div></section>` : ''}
      ${similar.length ? `<section class="block"><div class="heading"><h2>Recommendations</h2></div><div class="grid">${similar.map(x => card(x)).join('')}</div></section>` : ''}</article>`;
  },
};

const calm = matchMedia('(prefers-reduced-motion: reduce)');
function morph(kind, change) {
  if (!document.startViewTransition || calm.matches) { change(); return; }
  document.documentElement.dataset.motion = kind;
  const move = document.startViewTransition(change);
  move.ready.catch(() => {});
  move.finished.finally(() => { delete document.documentElement.dataset.motion; });
  return move;
}

function draw(focus) {
  document.body.style.setProperty('--c', page === 'home' ? pools.spotlight[slide].color : page === 'anime' ? detail.show.color : '#e11d48');
  document.body.dataset.page = page;
  app.innerHTML = pages[page]();
  const here = page === 'list' ? which : page;
  document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === here ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (page === 'list') fill();
  if (focus) $(focus)?.focus({ preventScroll: true });
}

async function fill() {
  const box = $('.results'), now = ++listRun;
  box.setAttribute('aria-busy', 'true');
  try {
    const data = await ask(LIST, { search: filters.search || undefined, genre: filters.genre || undefined, format: filters.format || undefined, status: filters.status || undefined, sort: [filters.search && filters.sort === 'POPULARITY_DESC' ? 'SEARCH_MATCH' : filters.sort] });
    if (now !== listRun || !box.isConnected) return;
    box.innerHTML = data.Page.media.map(toShow).map(s => card(s)).join('') || '<p class="message">No anime matches. Try fewer filters or another title.</p>';
  } catch {
    if (now !== listRun || !box.isConnected) return;
    box.innerHTML = '<p class="message">AniList is busy. Wait a moment, then change a filter to try again.</p>';
  }
  box.removeAttribute('aria-busy');
}

async function loadAnime(id) {
  const { Media: media } = await ask(DETAIL, { id });
  const safe = m => m && !m.isAdult && !m.genres.includes('Ecchi');
  return { media, show: toShow(media), related: media.relations.edges.map(e => e.node).filter(n => n.type === 'ANIME' && safe(n)).slice(0, 6).map(toShow), similar: media.recommendations.nodes.map(n => n.mediaRecommendation).filter(safe).map(toShow) };
}

function say(message, undo) {
  clearTimeout(toastTimer);
  toast.innerHTML = `<span>${esc(message)}</span>${undo ? '<button>Undo</button>' : ''}`;
  toast.hidden = false;
  if (undo) toast.querySelector('button').onclick = () => { undo(); toast.hidden = true; };
  toastTimer = setTimeout(() => { toast.hidden = true; }, 6000);
}

function setStatus(id, status) {
  const before = [...mine], { title } = known.get(id), isNew = !mine.has(id);
  status ? mine.set(id, status) : mine.delete(id);
  const refresh = () => page === 'list'
    ? app.querySelectorAll(`.quick[data-toggle="${id}"]`).forEach(b => { b.setAttribute('aria-pressed', mine.has(id)); b.textContent = mine.has(id) ? '✓' : '+'; })
    : draw(`[data-toggle="${id}"]`);
  refresh();
  say(!status ? `Removed ${title}` : isNew ? `Added ${title}` : `Moved ${title} to ${STATUSES[status]}`, () => { mine.clear(); before.forEach(([k, v]) => mine.set(k, v)); refresh(); });
}

async function route(event) {
  const hash = location.hash || '#/', now = ++run;
  const [name, id] = hash.slice(2).split('/');
  const wanted = pages[name] ? name : 'home';
  if (event) {
    loading.hidden = true;
    loading.getBoundingClientRect();
    loading.textContent = `Opening ${wanted === 'anime' ? known.get(Number(id))?.title ?? 'show' : wanted === 'list' ? POOLS[id]?.[0] ?? 'Explore' : wanted}…`;
    loading.style.setProperty('--wait', `${PAGE_DELAY}ms`);
    loading.hidden = false;
    app.setAttribute('aria-busy', 'true');
  }
  let loaded, failed;
  try { [loaded] = await Promise.all([wanted === 'anime' && loadAnime(Number(id)), event && new Promise(done => setTimeout(done, PAGE_DELAY))]); } catch { failed = true; }
  if (now !== run) return;
  loading.hidden = true;
  app.removeAttribute('aria-busy');
  if (failed) {
    say('That show did not load. Wait a moment, then try again.');
    if (shownHash) history.replaceState(null, '', shownHash); else location.hash = '#/';
    return;
  }
  shownHash = hash;
  page = wanted;
  detail = loaded;
  if (page === 'list') { which = START[id] ? id : 'explore'; filters = { genre: '', format: '', status: '', ...START[which], search: which === 'explore' ? decodeURIComponent(hash.split('/')[3] ?? '') : '' }; }
  morph('page', () => { draw(); scrollTo(0, 0); app.focus({ preventScroll: true }); });
}

function setLook(look) {
  document.body.dataset.look = look;
  sessionStorage.setItem('look', look);
  document.querySelectorAll('[data-look-pick]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lookPick === look));
}

document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const { lookPick, slide: to, toggle, tab: picked } = b.dataset;
  if (lookPick && lookPick !== document.body.dataset.look) {
    const at = `${e.clientX || innerWidth / 2}px ${e.clientY || 0}px`;
    morph('look', () => setLook(lookPick))?.ready.then(() => document.documentElement.animate(
      { clipPath: [`circle(0 at ${at})`, `circle(150vmax at ${at})`] },
      { duration: 750, easing: 'cubic-bezier(.3, .7, .2, 1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  }
  if (to) { const n = pools.spotlight.length, step = Number(to) > slide ? 'last' : 'first'; morph(step === 'last' ? 'next' : 'previous', () => { slide = (Number(to) + n) % n; draw(`.slides button:${step}-of-type`); }); }
  if (toggle) setStatus(Number(toggle), mine.has(Number(toggle)) ? undefined : 'plan-to-watch');
  if (picked) { tab = picked; draw(`[data-tab="${picked}"]`); }
});
let lit;
app.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || calm.matches) return;
  const now = e.target.closest('.cover, .spot-cover, .big-cover, .list');
  if (lit && lit !== now) lit.style = '';
  lit = now;
  if (!now) return;
  const box = now.getBoundingClientRect(), x = (e.clientX - box.left) / box.width, y = (e.clientY - box.top) / box.height;
  now.style.cssText = `--mx:${x * 100}%;--my:${y * 100}%;--tx:${x - .5};--ty:${y - .5};--lit:1`;
});
app.addEventListener('pointerleave', () => { if (lit) lit.style = ''; });
app.addEventListener('click', e => {
  const link = e.target.closest('a[href^="#/anime/"]');
  if (!link) return;
  app.querySelectorAll('.cover, .spot-cover, .big-cover, .row img').forEach(x => { x.style.viewTransitionName = 'none'; });
  const from = link.closest('.card')?.querySelector('.cover') ?? link.querySelector('img') ?? $('.spot-cover');
  if (from) from.style.viewTransitionName = 'poster';
});
app.addEventListener('change', e => {
  const { filter, status } = e.target.dataset;
  if (filter) { filters[filter] = e.target.value; fill(); }
  if (status) setStatus(Number(status), e.target.value);
});
document.querySelector('.search').addEventListener('submit', e => {
  e.preventDefault();
  const q = new FormData(e.target).get('q').trim();
  if (q) location.hash = `#/list/explore/${encodeURIComponent(q)}`;
});

async function start() {
  setLook(sessionStorage.getItem('look') ?? 'cinema');
  try {
    const data = await ask(HOME);
    for (const key in data) pools[key] = data[key].media.map(toShow);
  } catch {
    app.innerHTML = '<p class="message">AniList is busy or offline. Wait a minute, then reload the page.</p>';
    return;
  }
  const sample = (shows, status) => shows.forEach(s => mine.has(s.id) || mine.set(s.id, status));
  sample(pools.popular.slice(0, 4), 'completed');
  sample(pools.popular.slice(4), 'on-hold');
  sample(pools.spotlight.slice(1, 5), 'plan-to-watch');
  sample(pools.airing.slice(0, 4), 'watching');
  addEventListener('hashchange', route);
  route();
}
start();
