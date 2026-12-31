const PAGE_DELAY = 3500;
const FIELDS = `id title { english romaji native } coverImage { extraLarge color } bannerImage description(asHtml: false)
  averageScore episodes genres format status seasonYear nextAiringEpisode { episode airingAt }`;
const SAFE = 'type: ANIME, isAdult: false, genre_not_in: ["Ecchi"]';
const HOME_QUERY = `{
  season: Page(perPage: 14) { media(${SAFE}, season: FALL, seasonYear: 2026, sort: POPULARITY_DESC) { ${FIELDS} } }
  airing: Page(perPage: 14) { media(${SAFE}, status: RELEASING, sort: TRENDING_DESC) { ${FIELDS} } }
  popular: Page(perPage: 14) { media(${SAFE}, sort: POPULARITY_DESC) { ${FIELDS} } }
  favourite: Page(perPage: 14) { media(${SAFE}, sort: FAVOURITES_DESC) { ${FIELDS} } }
}`;
const SEARCH_QUERY = `query ($search: String, $in: [String], $out: [String], $format: MediaFormat, $status: MediaStatus, $year: Int, $sort: [MediaSort]) {
  Page(perPage: 24) { media(type: ANIME, isAdult: false, search: $search, genre_in: $in, genre_not_in: $out, format: $format, status: $status, seasonYear: $year, sort: $sort) { ${FIELDS} } }
}`;
const DETAIL_QUERY = `query ($id: Int) { Media(id: $id) { ${FIELDS} duration season studios(isMain: true) { nodes { name } }
  tags { name isGeneralSpoiler isMediaSpoiler } trailer { id site thumbnail }
  relations { edges { relationType node { type isAdult ${FIELDS} } } }
  recommendations(perPage: 10) { nodes { mediaRecommendation { isAdult ${FIELDS} } } } } }`;

const STATUSES = { watching: 'Watching', 'plan-to-watch': 'Plan to watch', completed: 'Completed', 'on-hold': 'On hold', rewatch: 'Rewatch', dropped: 'Dropped' };
const POOLS = { airing: 'Top airing', season: 'This season', popular: 'Most popular', favourite: 'Most favourite' };
const GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mecha', 'Music', 'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller'];
const FORMATS = { TV: 'TV series', MOVIE: 'Movie', OVA: 'OVA', ONA: 'ONA', SPECIAL: 'Special', MUSIC: 'Music', TV_SHORT: 'TV short' };
const AIRING = { RELEASING: 'Airing now', FINISHED: 'Finished', NOT_YET_RELEASED: 'Upcoming', HIATUS: 'On hiatus', CANCELLED: 'Cancelled' };
const SORTS = { POPULARITY_DESC: 'Most popular', TRENDING_DESC: 'Trending', SCORE_DESC: 'Highest score', START_DATE_DESC: 'Newest' };
const ACCENTS = { cover: ['Match the artwork', 'conic-gradient(#fe286b, #e4a128, #5dbbe4, #fe286b)'], rose: ['Rose', '#f43f5e'], cyan: ['Cyan', '#06b6d4'], emerald: ['Emerald', '#10b981'], orange: ['Orange', '#f97316'] };

const NOTES = {
  home: ['Home (/)', ['One show at a time gets the whole screen, and the page takes its colour.', 'The row of posters replaces ten small dots, so you can see what you are choosing.', 'Everything fits on one screen. Today the phone homepage is about nine screens long.']],
  browse: ['Browse (/top-airing, /popular, /favourite, /recents, /completed)', ['Those lists are separate pages today, and Favourite is missing from the menu. Here they are tabs on one page.', 'Genre narrows any list without leaving it.']],
  explore: ['Explore (/explore, /search, /genre)', ['Results update as you choose. There is no Apply button.', 'Filters sit beside the results on desktop and in a sheet on phones. Today the first result on a phone is below the screen.', 'Include and Hide are separate buttons, so nobody needs the tooltip about clicking twice.', 'Every poster has an add button that works by touch. Today it only appears on hover.']],
  anime: ['Details (/anime/:id)', ['You can change the watch status here. Today you can only remove the show and must go to the watchlist to edit it.', 'The section bar stays in view, so related shows are one tap away on a long page.', 'Six coloured badges became one readable line, and spoiler tags are left out.']],
  watchlist: ['Watchlist (/watchlist)', ['Next episodes come first, because that is the usual reason to open this page.', 'Status tabs show counts. Search and sort are new.', 'Changing a status takes one dropdown instead of a dialog with four steps.', 'Removing a show offers Undo instead of asking for confirmation first.', 'Two layouts to compare: List is quickest to scan, Board is best for reorganising.', 'The shows in this list are sample data.']],
  settings: ['Settings (/settings)', ['The 300px banner is gone, so the settings start at the top.', '"Match the artwork" sits beside your fixed colours, so both approaches can live together.']],
  login: ['Log in (/login)', ['The page says what an account gives you.', 'The artwork replaces the spinning sparkles, which pull attention from the form.']],
};

const app = document.querySelector('#app');
const notes = document.querySelector('#notes');
const toast = document.querySelector('.toast');
const loading = document.querySelector('.loading');
const known = new Map();
const list = new Map();
const pools = {};
const filters = { search: '', in: [], out: [], format: '', status: '', year: '', sort: 'POPULARITY_DESC' };
const own = { layout: 'list', tab: 'all', search: '', sort: 'added' };
const settings = { accent: 'cover', start: 'plan-to-watch', adult: false };
let view = 'home', param, current = 0, pool = 'airing', genre = 'All', toastTimer, searchTimer, searchRun = 0, routeRun = 0, shownHash;

const $ = selector => app.querySelector(selector);
const esc = text => String(text ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const pressed = on => `aria-pressed="${Boolean(on)}"`;
const options = (items, chosen) => Object.entries(items).map(([k, v]) => `<option value="${k}" ${k === chosen ? 'selected' : ''}>${v}</option>`).join('');
const when = time => new Intl.DateTimeFormat('en', { weekday: 'long', hour: 'numeric', minute: '2-digit' }).format(time * 1000);

async function ask(query, variables) {
  const key = JSON.stringify([query, variables]);
  const saved = sessionStorage.getItem(key);
  if (saved) return JSON.parse(saved);
  const res = await fetch('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) });
  const { data } = await res.json();
  if (!res.ok || !data) throw new Error('AniList request failed');
  sessionStorage.setItem(key, JSON.stringify(data));
  return data;
}

function toShow(m) {
  const show = {
    id: m.id, title: m.title.english ?? m.title.romaji, native: m.title.native ?? m.title.romaji,
    cover: m.coverImage.extraLarge, color: m.coverImage.color ?? '#8892b0', banner: m.bannerImage,
    synopsis: new DOMParser().parseFromString(m.description ?? '', 'text/html').body.textContent,
    score: m.averageScore, episodes: m.episodes, genres: m.genres, format: m.format, status: m.status, year: m.seasonYear, next: m.nextAiringEpisode,
  };
  known.set(show.id, show);
  return show;
}

function morph(change) {
  if (!document.startViewTransition) return change();
  document.startViewTransition(change).ready.catch(() => {});
}

const facts = s => [FORMATS[s.format], s.episodes && `${s.episodes} ${s.episodes === 1 ? 'episode' : 'episodes'}`, s.year, s.score && `rated ${s.score / 10}`].filter(Boolean).join(', ');
const statusSelect = s => `<select class="status" data-status="${s.id}" aria-label="Watch status of ${esc(s.title)}">${options(STATUSES, list.get(s.id))}</select>`;
const quickAdd = s => `<button class="add" data-toggle="${s.id}" ${pressed(list.has(s.id))} aria-label="${esc(s.title)}: ${list.has(s.id) ? 'in' : 'add to'} watchlist">${list.has(s.id) ? '✓' : '+'}</button>`;
const card = (s, note) => `<article class="card"><a class="poster-box" href="#/anime/${s.id}" tabindex="-1" aria-hidden="true"><img src="${esc(s.cover)}" alt="" loading="lazy"></a>${quickAdd(s)}<a class="name" href="#/anime/${s.id}">${esc(s.title)}</a><p>${esc(note ?? facts(s))}</p></article>`;
const listControl = s => list.has(s.id)
  ? `${statusSelect(s)}<button class="quiet" data-toggle="${s.id}">Remove</button>`
  : `<button class="solid" data-toggle="${s.id}">Add to watchlist</button>`;

const pages = {
  home() {
    const s = pools.season[current];
    return `<section class="aura">
      <div class="backdrop">${s.banner ? `<img src="${esc(s.banner)}" alt="">` : ''}</div>
      <div class="native" lang="ja" aria-hidden="true">${esc(s.native)}</div>
      <div class="hero"><div>
        <h1>${esc(s.title)}</h1><p class="facts">${esc(facts(s))}</p><p class="synopsis">${esc(s.synopsis)}</p>
        <div class="actions">${listControl(s)}<a class="quiet" href="#/anime/${s.id}">Details</a></div>
      </div><div class="poster"><img src="${esc(s.cover)}" alt=""></div></div>
      <div class="rail">${pools.season.map((x, i) => `<button data-pick="${i}" aria-label="${esc(x.title)}" ${pressed(i === current)}><img src="${esc(x.cover)}" alt=""></button>`).join('')}</div>
    </section>`;
  },

  browse() {
    const shows = pools[pool].filter(s => genre === 'All' || s.genres.includes(genre));
    const genres = ['All', ...new Set(pools[pool].flatMap(s => s.genres))].slice(0, 10);
    const sizes = innerWidth < 760 ? [2, 1] : [3, 4, 2, 3, 2];
    const strips = [];
    for (let i = 0, n = 0; i < shows.length; i += sizes[n++ % sizes.length]) strips.push(shows.slice(i, i + sizes[n % sizes.length]));
    return `<section class="panels">
      <div class="switch scroll">${Object.entries(POOLS).map(([k, v]) => `<button data-pool="${k}" ${pressed(k === pool)}>${v}</button>`).join('')}</div>
      <div class="genres">${genres.map(g => `<button data-genre="${esc(g)}" ${pressed(g === genre)}>${esc(g)}</button>`).join('')}</div>
      ${strips.map((strip, i) => `<div class="strip ${i % 2 ? 'flip' : ''}">${strip.map(s => `<a class="panel" href="#/anime/${s.id}" style="view-transition-name:show-${s.id}"><img src="${esc(strip.length < 3 && innerWidth >= 760 && s.banner || s.cover)}" alt=""><span>${esc(s.title)}</span></a>`).join('')}</div>`).join('')}
    </section>`;
  },

  explore() {
    const years = Object.fromEntries(Array.from({ length: 47 }, (_, i) => [`${2026 - i} `, 2026 - i]));
    const select = (name, label, items, any) => `<label>${label}<select class="field" data-filter="${name}">${any ? `<option value="">${any}</option>` : ''}${options(items, filters[name])}</select></label>`;
    return `<section class="page"><div class="explore">
      <aside class="filters" id="filters" popover aria-label="Filters">
        ${select('sort', 'Sort by', SORTS)}
        ${select('format', 'Type', FORMATS, 'Any type')}
        ${select('status', 'Airing', AIRING, 'Any')}
        ${select('year', 'Year', years, 'Any year')}
        <fieldset><legend>Genres</legend>${GENRES.map(g => `<div class="genre"><button data-in="${g}">${g}</button><button data-out="${g}" aria-label="Hide ${g}">Hide</button></div>`).join('')}</fieldset>
        <button class="solid done" popovertarget="filters" popovertargetaction="hide">Show results</button>
      </aside>
      <div>
        <input class="field big-search" type="search" data-search value="${esc(filters.search)}" placeholder="Search by title" aria-label="Search by title">
        <button class="quiet open-filters" popovertarget="filters">Filters</button>
        <div class="chips"></div>
        <div class="grid"></div>
      </div>
    </div></section>`;
  },

  watchlist() {
    const all = [...list.keys()].map(id => known.get(id)).reverse();
    const next = all.filter(s => ['watching', 'rewatch'].includes(list.get(s.id)) && s.next).sort((a, b) => a.next.airingAt - b.next.airingAt).slice(0, 4);
    return `<section class="page">
      <div class="head"><h1>Watchlist</h1><div class="switch" role="group" aria-label="Layout">
        <button data-layout="list" ${pressed(own.layout === 'list')}>List</button><button data-layout="board" ${pressed(own.layout === 'board')}>Board</button></div></div>
      ${next.length && own.layout === 'list' ? `<div class="strip soon">${next.map(s => `<a class="panel" href="#/anime/${s.id}"><img src="${esc(s.banner ?? s.cover)}" alt=""><span><b>${when(s.next.airingAt)}</b>Episode ${s.next.episode}, ${esc(s.title)}</span></a>`).join('')}</div>` : ''}
      ${own.layout === 'list' ? listLayout(all) : boardLayout(all)}
    </section>`;
  },

  settings: () => `<section class="page settings"><h1>Settings</h1>
    <div class="setting"><div><h2>Colour</h2><p>Used on pages that are not about one show.</p></div>
      <div class="swatches">${Object.entries(ACCENTS).map(([k, [label, dot]]) => `<button data-accent="${k}" style="--dot:${dot}" ${pressed(settings.accent === k)}>${label}</button>`).join('')}</div></div>
    <div class="setting"><div><h2>New shows start as</h2><p>The status a show gets when you add it.</p></div>
      <select class="field" data-start aria-label="New shows start as">${options(STATUSES, settings.start)}</select></div>
    <div class="setting"><div><h2>18+ titles</h2><p>You must be 18 or older to turn this on.</p></div>
      <div class="switch"><button data-adult="" ${pressed(!settings.adult)}>Hidden</button><button data-adult="1" ${pressed(settings.adult)}>Shown</button></div></div>
    <div class="setting"><div><h2>Export watchlist</h2><p>Download all ${list.size} shows.</p></div>
      <div class="actions" style="margin:0">${['CSV', 'JSON', 'XML'].map(f => `<button class="quiet" data-off="Export">${f}</button>`).join('')}</div></div>
    <div class="setting"><div><h2>Account</h2><p>How you sign in to Sekai.</p></div>
      <div><button class="quiet" data-off="Sign-out">Sign out</button></div></div>
  </section>`,

  login: () => `<section class="login"><form>
      <h1>Log in to Sekai</h1><p>Keep your watchlist on every device and see when your next episodes air.</p>
      <button type="button" class="solid" data-off="Sign-in">Continue with Google</button>
      <button type="button" class="quiet" data-off="Sign-in">Continue with GitHub</button>
      <p>or use your email</p>
      <label>Email<input class="field" type="email" autocomplete="off"></label>
      <label>Password<input class="field" type="password" autocomplete="off"></label>
      <button type="button" class="quiet" data-off="Sign-in">Log in</button>
    </form>
    <div class="strip wall" aria-hidden="true">${pools.season.slice(1, 5).map(s => `<div class="panel"><img src="${esc(s.cover)}" alt=""></div>`).join('')}</div>
  </section>`,

  anime() {
    const { show: s, media: m, related, similar } = param;
    const about = { Studio: m.studios.nodes[0]?.name, Status: AIRING[m.status], Season: m.season && `${m.season[0]}${m.season.slice(1).toLowerCase()} ${m.seasonYear}`, Length: m.duration && `${m.duration} min per episode`, Japanese: s.native };
    const trailer = m.trailer?.site === 'youtube' && m.trailer;
    const tags = m.tags.filter(t => !t.isGeneralSpoiler && !t.isMediaSpoiler).slice(0, 8);
    return `<article class="page detail">
      <div class="backdrop">${s.banner ? `<img src="${esc(s.banner)}" alt="">` : ''}</div>
      <div class="top"><div class="poster"><img src="${esc(s.cover)}" alt=""></div><div>
        ${s.next ? `<p class="next">Episode ${s.next.episode} airs ${when(s.next.airingAt)}</p>` : ''}
        <h1>${esc(s.title)}</h1><p class="facts">${esc(facts(s))}</p>
        <div class="actions">${listControl(s)}</div></div></div>
      <nav class="jump" aria-label="On this page"><a href="#about">About</a>${trailer ? '<a href="#trailer">Trailer</a>' : ''}${related.length ? '<a href="#related">Related</a>' : ''}${similar.length ? '<a href="#similar">More like this</a>' : ''}</nav>
      <section id="about"><div class="about"><div><p class="synopsis">${esc(s.synopsis || 'No synopsis yet.')}</p>
        <div class="chips">${s.genres.map(g => `<button data-find="${esc(g)}">${esc(g)}</button>`).join('')}</div><p class="facts">${esc(tags.map(t => t.name).join(', '))}</p></div>
        <dl>${Object.entries(about).filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div></section>
      ${trailer ? `<section id="trailer"><h2>Trailer</h2><a class="trailer" href="https://www.youtube.com/watch?v=${encodeURIComponent(trailer.id)}" target="_blank" rel="noopener"><img src="${esc(trailer.thumbnail)}" alt=""><span class="solid">Watch on YouTube</span></a></section>` : ''}
      ${related.length ? `<section id="related"><h2>Related</h2><div class="shelf-row">${related.map(([type, x]) => card(x, type)).join('')}</div></section>` : ''}
      ${similar.length ? `<section id="similar"><h2>More like this</h2><div class="shelf-row">${similar.map(x => card(x)).join('')}</div></section>` : ''}
    </article>`;
  },
};

function listLayout(all) {
  const count = k => all.filter(s => list.get(s.id) === k).length;
  return `<div class="switch scroll" role="group" aria-label="Status">${Object.entries({ all: 'All', ...STATUSES }).map(([k, v]) => `<button data-tab="${k}" ${pressed(own.tab === k)}>${v} ${k === 'all' ? all.length : count(k)}</button>`).join('')}</div>
    <div class="tools"><input class="field" type="search" data-own-search value="${esc(own.search)}" placeholder="Search your watchlist" aria-label="Search your watchlist">
      <select class="field" data-own-sort aria-label="Sort">${options({ added: 'Recently added', title: 'Title A to Z', score: 'Highest score' }, own.sort)}</select></div>
    <div class="own">${rows(all)}</div>`;
}

function rows(all) {
  const term = own.search.toLowerCase();
  const shown = all.filter(s => (own.tab === 'all' || list.get(s.id) === own.tab) && s.title.toLowerCase().includes(term));
  if (own.sort === 'title') shown.sort((a, b) => a.title.localeCompare(b.title));
  if (own.sort === 'score') shown.sort((a, b) => b.score - a.score);
  if (!shown.length) return `<div class="empty"><p>${term ? 'No show in this list matches your search.' : 'Nothing here yet.'}</p><a class="solid" href="#/explore">Find a show</a></div>`;
  return `<ul class="list">${shown.map(s => `<li class="item" style="--own:${s.color};view-transition-name:show-${s.id}">
    <a class="poster-box" href="#/anime/${s.id}" tabindex="-1" aria-hidden="true"><img src="${esc(s.cover)}" alt="" loading="lazy"></a>
    <div><a class="name" href="#/anime/${s.id}">${esc(s.title)}</a><p>${esc(facts(s))}</p></div>
    ${statusSelect(s)}<button class="remove" data-toggle="${s.id}" aria-label="Remove ${esc(s.title)}">×</button></li>`).join('')}</ul>`;
}

const boardLayout = all => `<p class="facts drag-tip" style="margin:0">Drag a show to another column, or use its dropdown.</p><div class="board">${Object.entries(STATUSES).map(([k, v]) => {
  const shows = all.filter(s => list.get(s.id) === k);
  return `<section class="column" data-column="${k}"><h2>${v} <span>${shows.length}</span></h2>${shows.map(s => `<div class="tile" draggable="true" data-id="${s.id}" style="view-transition-name:show-${s.id}">
    <a class="poster-box" href="#/anime/${s.id}" tabindex="-1" aria-hidden="true" draggable="false"><img src="${esc(s.cover)}" alt="" draggable="false"></a>
    <a class="name" href="#/anime/${s.id}" draggable="false">${esc(s.title)}</a>${statusSelect(s)}</div>`).join('') || '<p>No shows here yet.</p>'}</section>`;
}).join('')}</div>`;

function render() {
  const scrolls = ['.rail', '.board', '.scroll', '.genres'].map(s => [s, $(s)?.scrollLeft]);
  document.body.dataset.view = view;
  const main = pools.season[current].color;
  const page = settings.accent === 'cover' ? main : ACCENTS[settings.accent][1];
  document.body.style.setProperty('--c', view === 'anime' ? param.show.color : view === 'home' ? main : page);
  app.innerHTML = pages[view]();
  scrolls.forEach(([s, left]) => { if (left && $(s)) $(s).scrollLeft = left; });
  app.querySelectorAll('.scroll, .genres').forEach(row => { const on = row.querySelector('[aria-pressed=true]'); if (on && on.offsetLeft + on.offsetWidth > row.offsetLeft + row.scrollLeft + row.clientWidth) row.scrollLeft = on.offsetLeft - row.offsetLeft; });
  document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const [title, points] = NOTES[view];
  notes.innerHTML = `<h2>${title}</h2><ul>${points.map(p => `<li>${p}</li>`).join('')}</ul>`;
  if (view === 'explore') { showFilters(); runSearch(); }
}

function update(focus) {
  morph(() => { render(); $(focus)?.focus({ preventScroll: true }); });
}

function showFilters() {
  app.querySelectorAll('[data-in]').forEach(b => b.setAttribute('aria-pressed', filters.in.includes(b.dataset.in)));
  app.querySelectorAll('[data-out]').forEach(b => b.setAttribute('aria-pressed', filters.out.includes(b.dataset.out)));
  app.querySelectorAll('[data-filter]').forEach(s => { s.value = filters[s.dataset.filter]; });
  const active = [
    ...filters.in.map(g => ['in', g, g]), ...filters.out.map(g => ['out', g, `Hiding ${g}`]),
    ...[['format', FORMATS], ['status', AIRING]].filter(([k]) => filters[k]).map(([k, names]) => [k, '', names[filters[k]]]),
    ...(filters.year ? [['year', '', filters.year.trim()]] : []),
  ];
  $('.chips').innerHTML = active.length
    ? active.map(([k, v, label]) => `<button data-drop="${k}" data-value="${esc(v)}" aria-label="Remove filter: ${esc(label)}">${esc(label)} ×</button>`).join('') + '<button data-clear>Clear all</button>'
    : 'No filters. Showing everything.';
  $('.open-filters').textContent = active.length ? `Filters (${active.length})` : 'Filters';
}

async function runSearch() {
  const run = ++searchRun, grid = $('.grid');
  grid.setAttribute('aria-busy', 'true');
  const search = filters.search.trim();
  try {
    const data = await ask(SEARCH_QUERY, {
      search: search || undefined, in: filters.in.length ? filters.in : undefined, out: ['Ecchi', ...filters.out],
      format: filters.format || undefined, status: filters.status || undefined, year: Number(filters.year) || undefined,
      sort: search && filters.sort === 'POPULARITY_DESC' ? ['SEARCH_MATCH'] : [filters.sort],
    });
    if (run !== searchRun || !grid.isConnected) return;
    const shows = data.Page.media.map(toShow);
    grid.innerHTML = shows.length ? shows.map(s => card(s)).join('') : '<div class="empty" style="grid-column:1/-1"><p>No anime matches these filters.</p><button class="solid" data-clear>Clear all filters</button></div>';
  } catch {
    if (run !== searchRun || !grid.isConnected) return;
    grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><p>AniList did not respond. Wait a moment, then try again.</p><button class="solid" data-retry>Try again</button></div>';
  }
  grid.removeAttribute('aria-busy');
}

function filtersChanged(delay = 0) {
  showFilters();
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => view === 'explore' && runSearch(), delay);
}

function say(message, undo) {
  clearTimeout(toastTimer);
  toast.innerHTML = `<span>${esc(message)}</span>${undo ? '<button>Undo</button>' : ''}`;
  toast.hidden = false;
  if (undo) toast.querySelector('button').onclick = () => { undo(); toast.hidden = true; };
  toastTimer = setTimeout(() => { toast.hidden = true; }, 7000);
}

function setStatus(id, status) {
  const before = [...list], { title } = known.get(id);
  if (list.get(id) === status) return;
  const refresh = () => {
    if (view === 'explore') app.querySelectorAll(`.add[data-toggle="${id}"]`).forEach(b => { b.outerHTML = quickAdd(known.get(id)); });
    else update(`[data-status="${id}"], [data-toggle="${id}"]`);
  };
  const isNew = !list.has(id);
  status ? list.set(id, status) : list.delete(id);
  refresh();
  say(!status ? `Removed ${title}` : isNew ? `Added ${title} to ${STATUSES[status]}` : `Moved ${title} to ${STATUSES[status]}`, () => {
    list.clear();
    before.forEach(([k, v]) => list.set(k, v));
    refresh();
  });
}

async function loadAnime(id) {
  const { Media: media } = await ask(DETAIL_QUERY, { id });
  const safe = m => m && !m.isAdult && !m.genres.includes('Ecchi');
  const label = type => type[0] + type.slice(1).toLowerCase().replace('_', ' ');
  return {
    media, show: toShow(media),
    related: media.relations.edges.filter(e => e.node.type === 'ANIME' && safe(e.node)).map(e => [label(e.relationType), toShow(e.node)]),
    similar: media.recommendations.nodes.map(n => n.mediaRecommendation).filter(safe).map(toShow),
  };
}

async function route(event) {
  const hash = location.hash;
  if (hash && !hash.startsWith('#/')) return;
  const [name, id] = hash.slice(2).split('/');
  const nextView = pages[name] ? name : 'home';
  const run = ++routeRun;
  let loaded, failed;
  if (event) {
    const label = nextView === 'anime' ? known.get(Number(id))?.title ?? 'show' : nextView === 'login' ? 'log in' : nextView;
    loading.textContent = `Opening ${label}…`;
    loading.style.setProperty('--wait', `${PAGE_DELAY}ms`);
    loading.hidden = true;
    loading.getBoundingClientRect();
    loading.hidden = false;
    app.setAttribute('aria-busy', 'true');
  }
  try {
    [loaded] = await Promise.all([nextView === 'anime' && loadAnime(Number(id)), event && new Promise(done => setTimeout(done, PAGE_DELAY))]);
  } catch { failed = true; }
  if (run !== routeRun) return;
  loading.hidden = true;
  app.removeAttribute('aria-busy');
  if (failed) {
    say('That show did not load. Wait a moment, then try again.');
    if (shownHash) history.replaceState(null, '', shownHash);
    else location.hash = '#/';
    return;
  }
  shownHash = hash || '#/';
  morph(() => { view = nextView; param = loaded; render(); scrollTo(0, 0); app.focus({ preventScroll: true }); });
}

document.addEventListener('click', e => {
  const link = e.target.closest('main a[href^="#/anime/"]');
  if (link) {
    app.querySelectorAll('.poster').forEach(p => { p.style.viewTransitionName = 'none'; });
    const box = link.matches('.panel') ? link : link.closest('.card, .item, .tile')?.querySelector('.poster-box');
    if (box) box.style.viewTransitionName = 'poster';
    else $('.poster')?.style.removeProperty('view-transition-name');
  }
  const jump = e.target.closest('.jump a');
  if (jump) {
    e.preventDefault();
    document.querySelector(jump.getAttribute('href')).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  const b = e.target.closest('main button');
  if (!b) return;
  const d = b.dataset, has = key => key in d;
  if (has('pick')) { b.style.viewTransitionName = 'poster'; $('.poster').style.viewTransitionName = 'none'; current = Number(d.pick); update(`[data-pick="${d.pick}"]`); }
  if (has('pool')) { pool = d.pool; genre = 'All'; update(`[data-pool="${d.pool}"]`); }
  if (has('genre')) { genre = d.genre; update('.genres [aria-pressed=true]'); }
  if (has('toggle')) { const id = Number(d.toggle); setStatus(id, list.has(id) ? undefined : settings.start); }
  if (has('layout')) { own.layout = d.layout; update(`[data-layout="${d.layout}"]`); }
  if (has('tab')) { own.tab = d.tab; update(`[data-tab="${d.tab}"]`); }
  if (has('accent')) { settings.accent = d.accent; update(`[data-accent="${d.accent}"]`); }
  if (has('adult')) { settings.adult = Boolean(d.adult); update(`[data-adult="${d.adult}"]`); }
  if (has('off')) say(`${d.off} is switched off in this demo.`);
  if (has('retry')) runSearch();
  if (has('find')) { Object.assign(filters, { search: '', in: [d.find], out: [], format: '', status: '', year: '' }); location.hash = '#/explore'; }
  if (has('in') || has('out')) {
    const [side, other] = has('in') ? ['in', 'out'] : ['out', 'in'], g = d[side];
    filters[other] = filters[other].filter(x => x !== g);
    filters[side] = filters[side].includes(g) ? filters[side].filter(x => x !== g) : [...filters[side], g];
    filtersChanged();
  }
  if (has('drop')) { filters[d.drop] = d.value ? filters[d.drop].filter(x => x !== d.value) : ''; filtersChanged(); }
  if (has('clear')) { Object.assign(filters, { in: [], out: [], format: '', status: '', year: '' }); filtersChanged(); }
});

app.addEventListener('change', e => {
  const { dataset: d, value } = e.target;
  if ('status' in d) setStatus(Number(d.status), value);
  if ('filter' in d) { filters[d.filter] = value; filtersChanged(); }
  if ('ownSort' in d) { own.sort = value; update('[data-own-sort]'); }
  if ('start' in d) settings.start = value;
});

app.addEventListener('input', e => {
  if ('search' in e.target.dataset) { filters.search = e.target.value; filtersChanged(350); }
  if ('ownSearch' in e.target.dataset) { own.search = e.target.value; $('.own').innerHTML = rows([...list.keys()].map(id => known.get(id)).reverse()); }
});

app.addEventListener('dragstart', e => e.dataTransfer.setData('text/plain', e.target.closest('.tile')?.dataset.id ?? ''));
app.addEventListener('dragover', e => {
  const column = e.target.closest('.column');
  app.querySelectorAll('.over').forEach(c => c !== column && c.classList.remove('over'));
  if (column) { e.preventDefault(); column.classList.add('over'); }
});
app.addEventListener('drop', e => {
  const column = e.target.closest('.column'), id = Number(e.dataTransfer.getData('text/plain'));
  if (!column) return;
  e.preventDefault();
  column.classList.remove('over');
  if (list.has(id)) setStatus(id, column.dataset.column);
});

app.addEventListener('pointermove', e => {
  const poster = $('.aura .poster');
  if (!poster || e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  poster.style.setProperty('--ry', `${(e.clientX / innerWidth - .5) * 16}deg`);
  poster.style.setProperty('--rx', `${(.5 - e.clientY / innerHeight) * 12}deg`);
});

async function start() {
  try {
    const data = await ask(HOME_QUERY);
    for (const key in POOLS) pools[key] = data[key].media.map(toShow);
  } catch {
    app.innerHTML = '<p class="message">AniList is busy or offline. Wait a minute, then reload the page.</p>';
    return;
  }
  const sample = (shows, status) => shows.forEach(s => list.has(s.id) || list.set(s.id, status));
  sample(pools.popular.slice(0, 5), 'completed');
  sample(pools.popular.slice(5, 6), 'rewatch');
  sample(pools.popular.slice(6, 7), 'dropped');
  sample(pools.popular.slice(7, 9), 'on-hold');
  sample(pools.season.slice(1, 5), 'plan-to-watch');
  sample(pools.airing.filter(s => s.next).slice(0, 5), 'watching');
  addEventListener('hashchange', route);
  route();
}
start();
