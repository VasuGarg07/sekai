const PAGE_DELAY = 3500;
const SLIDE_TIME = 5000;
const PER_PAGE = 30;

const FIELDS = `id title { english romaji } coverImage { extraLarge color } bannerImage description(asHtml: false) averageScore episodes duration genres format status season seasonYear startDate { year month day } synonyms isAdult`;
const LIST = `query ($page: Int, $perPage: Int, $search: String, $genreIn: [String], $genreNotIn: [String], $formatIn: [MediaFormat], $statusIn: [MediaStatus], $season: MediaSeason, $year: Int, $country: CountryCode, $sort: [MediaSort]) {
  Page(page: $page, perPage: $perPage) { pageInfo { currentPage lastPage } media(type: ANIME, isAdult: false, search: $search, genre_in: $genreIn, genre_not_in: $genreNotIn, format_in: $formatIn, status_in: $statusIn, season: $season, seasonYear: $year, countryOfOrigin: $country, sort: $sort) { ${FIELDS} } } }`;
const DETAIL = `query ($id: Int) { Media(id: $id, type: ANIME) { ${FIELDS} countryOfOrigin popularity favourites tags { name isGeneralSpoiler isMediaSpoiler } trailer { id site thumbnail }
  nextAiringEpisode { airingAt episode } relations { edges { relationType node { type ${FIELDS} } } } recommendations(perPage: 24, sort: RATING_DESC) { nodes { mediaRecommendation { ${FIELDS} } } } } }`;
const LISTS = {
  airing: { name: 'Top airing', sort: 'TRENDING_DESC', status: 'RELEASING', ranked: true },
  popular: { name: 'Most popular', sort: 'POPULARITY_DESC', ranked: true },
  favourite: { name: 'Most favourite', sort: 'FAVOURITES_DESC', ranked: true },
  recent: { name: 'Recently released', sort: 'UPDATED_AT_DESC', status: 'RELEASING' },
  completed: { name: 'Latest completed', sort: 'END_DATE_DESC', status: 'FINISHED' },
};
const HOME = `{ spotlight: Page(perPage: 10) { media(type: ANIME, isAdult: false, genre_not_in: ["Ecchi"], season: ${['WINTER', 'SPRING', 'SUMMER', 'FALL'][Math.floor(new Date().getMonth() / 3)]}, seasonYear: ${new Date().getFullYear()}, sort: POPULARITY_DESC) { ${FIELDS} } }
  ${Object.entries(LISTS).map(([k, l]) => `${k}: Page(perPage: ${k === 'recent' ? 30 : 5}) { media(type: ANIME, isAdult: false, genre_not_in: ["Ecchi"], sort: ${l.sort}${l.status ? `, status: ${l.status}` : ''}) { ${FIELDS} } }`).join(' ')} }`;

const STATUSES = { watching: 'Watching', 'plan-to-watch': 'Plan to watch', completed: 'Completed', 'on-hold': 'On hold', rewatch: 'Rewatch', dropped: 'Dropped' };
const FORMATS = { TV: 'TV series', MOVIE: 'Movie', OVA: 'OVA', ONA: 'ONA', SPECIAL: 'Special', MUSIC: 'Music' };
const TYPES = { ...FORMATS, TV_SHORT: 'TV short', MANGA: 'Manga', NOVEL: 'Novel', ONE_SHOT: 'One shot' };
const AIRING = { FINISHED: 'Finished', RELEASING: 'Releasing', NOT_YET_RELEASED: 'Upcoming', CANCELLED: 'Cancelled', HIATUS: 'Hiatus' };
const SEASONS = { WINTER: 'Winter', SPRING: 'Spring', SUMMER: 'Summer', FALL: 'Fall' };
const COUNTRIES = { JP: 'Japanese', CN: 'Chinese', KR: 'Korean', TW: 'Taiwanese' };
const SORTS = { SEARCH_MATCH: 'Best match', POPULARITY_DESC: 'Popularity', TRENDING_DESC: 'Trending', SCORE_DESC: 'Score', UPDATED_AT_DESC: 'Recently updated', START_DATE_DESC: 'Start date', TITLE_ROMAJI: 'Title A to Z', EPISODES_DESC: 'Episode count' };
const GENRE_SORTS = { POPULARITY_DESC: 'Popular', SCORE_DESC: 'Top rated', TRENDING_DESC: 'Trending', START_DATE_DESC: 'Newest' };
const GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mahou Shoujo', 'Mecha', 'Music', 'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller'];
const THEMES = { Rose: '#e11d48', Cyan: '#0e7490', Orange: '#c2410c', Emerald: '#047857', Fuchsia: '#c026d3' };
const RULES = [['At least 8 characters', p => p.length >= 8], ['An uppercase letter', p => /[A-Z]/.test(p)], ['A lowercase letter', p => /[a-z]/.test(p)], ['A number', p => /[0-9]/.test(p)], ['A special character', p => /[^A-Za-z0-9]/.test(p)]];
const SOCIALS = [['x', 'X (formerly Twitter)', 'https://x.com/_vasugarg_'], ['github', 'GitHub', 'https://github.com/VasuGarg07'], ['instagram', 'Instagram', 'https://www.instagram.com/_.vasugarg.07._'], ['portfolio', 'Portfolio', 'https://vasu-garg.vercel.app/']];
const COLUMNS = { title: 'Title', format: 'Type', episodes: 'Episodes', duration: 'Length', score: 'Score', status: 'Airing', watch: 'Watch status', season: 'Season', year: 'Year', genres: 'Genres', start: 'Start date', added: 'Added' };
const MESSAGES = ['Incorrect email or password.', 'An account with this email already exists. Sign in instead, or continue with Google.', 'Login canceled.', 'Too many attempts. Please wait a few minutes and try again.', 'Your watchlist is full (2,000 titles). Remove some to add more.', "Couldn't load the latest details from AniList. Showing saved info."];
const DEMO_USER = { name: 'Demo user', email: 'you@example.com', methods: ['Google'], verified: true };

const app = document.querySelector('#app');
const search = document.querySelector('.search');
const hits = document.querySelector('.hits');
const preview = document.querySelector('.preview');
const loading = document.querySelector('.loading');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const known = new Map();
const mine = new Map();
const pools = {};
const prefs = { theme: 'Rose', start: 'watching', adult: false };
const own = { tab: 'all', search: '', sort: 'added', view: localStorage.getItem('cinema-watchlist-view') ?? 'list', column: 'added', down: true, shown: 12 };
let user = DEMO_USER, page = 'home', param = '', query = new URLSearchParams(), extra;
let slide = 0, slideTimer, slidePaused = false, tiles = false, loginMode = 'signin', resetSent = '', afterLogin = '', spoilers = false;
let failure = '', verifyTries = 0;
let run = 0, listRun = 0, shownPath, shownHash, hitTimer, previewTimer;

const $ = selector => app.querySelector(selector);
const esc = text => String(text ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const has = id => Boolean(user) && mine.has(id);
const pressed = on => `aria-pressed="${Boolean(on)}"`;
const options = (items, chosen) => Object.entries(items).map(([k, v]) => `<option value="${k}" ${k === String(chosen) ? 'selected' : ''}>${v}</option>`).join('');
const score = s => s.score ? `<span class="score">★ ${(s.score / 10).toFixed(1)}</span>` : '';
const episodes = s => s.episodes && `${s.episodes} ${s.episodes === 1 ? 'episode' : 'episodes'}`;
const length = s => s.duration && (s.duration >= 60 ? `${Math.floor(s.duration / 60)}h ${s.duration % 60}m` : `${s.duration} min`);
const facts = s => [TYPES[s.format], episodes(s), s.year].filter(Boolean).join(', ');
const seasonOf = s => s.season ? `${SEASONS[s.season]} ${s.year ?? ''}` : '';

async function ask(text, variables, tries = 0) {
  const key = JSON.stringify([text, variables]);
  const kept = sessionStorage.getItem(key);
  if (kept) return JSON.parse(kept);
  const res = await fetch('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: text, variables }) }).catch(() => null);
  if ((!res || res.status === 429) && tries < 3) {
    await new Promise(done => setTimeout(done, 2000 * 2 ** tries));
    return ask(text, variables, tries + 1);
  }
  if (!res) throw new Error('AniList is busy or offline. Wait a minute, then try again.');
  const { data } = await res.json();
  if (res.status === 404) throw new Error('not-found');
  if (!res.ok || !data) throw new Error('AniList is busy. Wait a moment, then try again.');
  try { sessionStorage.setItem(key, JSON.stringify(data)); } catch { sessionStorage.clear(); }
  return data;
}

function dateText(d) {
  if (!d?.year) return '';
  return new Intl.DateTimeFormat('en', { year: 'numeric', ...(d.month && { month: 'short' }), ...(d.month && d.day && { day: 'numeric' }) }).format(new Date(d.year, (d.month ?? 1) - 1, d.day ?? 1));
}

function toShow(m) {
  const show = {
    id: m.id, title: m.title.english ?? m.title.romaji, romaji: m.title.romaji, cover: m.coverImage.extraLarge, color: m.coverImage.color ?? '#7f8db0', banner: m.bannerImage, score: m.averageScore,
    episodes: m.episodes, duration: m.duration, genres: m.genres, format: m.format, status: m.status, season: m.season, year: m.seasonYear, start: dateText(m.startDate), names: m.synonyms,
    story: new DOMParser().parseFromString(m.description ?? '', 'text/html').body.textContent.trim(),
  };
  known.set(show.id, show);
  return show;
}
const safe = m => m && !m.isAdult && !m.genres.includes('Ecchi');

const addButton = s => `<button class="main-button" data-toggle="${s.id}" ${pressed(has(s.id))}>${has(s.id) ? '✓ In watchlist' : '+ Add to watchlist'}</button>`;
const quickLabel = s => `${s.title}: ${has(s.id) ? 'remove from' : 'add to'} watchlist`;
const quick = s => `<button class="quick" data-toggle="${s.id}" ${pressed(has(s.id))} aria-label="${esc(quickLabel(s))}">${has(s.id) ? '✓' : '+'}</button>`;
const statusSelect = s => `<select class="status" data-status="${s.id}" aria-label="Watch status of ${esc(s.title)}">${options(STATUSES, mine.get(s.id)?.status)}</select>`;
const genreLinks = s => s.genres.map(g => `<a href="#/genre/${encodeURIComponent(g)}">${esc(g)}</a>`).join('');
const card = (s, below = '') => `<article class="card" data-card="${s.id}" style="--c:${s.color}"><a class="cover" href="#/anime/${s.id}" tabindex="-1" aria-hidden="true"><img src="${esc(s.cover)}" alt="" loading="lazy"></a>${quick(s)}
  <h3><a href="#/anime/${s.id}">${esc(s.title)}</a></h3><p>${score(s)} ${esc([TYPES[s.format], AIRING[s.status]].filter(Boolean).join(', '))}</p>${below}</article>`;
const tile = s => `<article class="tile" style="--c:${s.color}"><a class="cover" href="#/anime/${s.id}" tabindex="-1" aria-hidden="true"><img src="${esc(s.cover)}" alt="" loading="lazy"><span>${seasonOf(s)}</span></a>
  <div><h3><a href="#/anime/${s.id}">${esc(s.title)}</a></h3><p class="meta">${score(s)} ${esc([facts(s), AIRING[s.status]].filter(Boolean).join(', '))}</p><p class="tile-genres">${genreLinks(s)}</p><p class="clip">${esc(s.story || 'No synopsis yet.')}</p>${addButton(s)}</div></article>`;
const viewSwitch = () => `<div class="views" role="group" aria-label="View"><button data-tiles="" ${pressed(!tiles)}>Grid</button><button data-tiles="1" ${pressed(tiles)}>Tiles</button></div>`;
const state = (title, message, actions = '', bad = false) => `<div class="stage ${bad ? 'bad' : ''}" role="${bad ? 'alert' : 'status'}"><img src="../public/${bad ? 'not_found' : 'empty'}.png" alt=""><h2>${title}</h2><p>${message}</p><div class="buttons">${actions}</div></div>`;
const spinner = text => `<div class="stage"><div class="spin"></div><p>${text}</p></div>`;
const rules = value => RULES.map(([label, test]) => `<li class="${test(value) ? 'met' : ''}">${test(value) ? '✓' : '○'} ${label}</li>`).join('');
const strong = value => RULES.every(([, test]) => test(value));
const password = (label, name, withRules, complete) => `<label>${label}<span class="pass"><input type="password" name="${name}" autocomplete="${complete}" ${withRules ? 'data-rules' : ''}><button type="button" data-peek aria-label="Show password">Show</button></span></label>${withRules ? `<ul class="rules">${rules('')}</ul>` : ''}`;

function pager({ currentPage: now, lastPage: last }) {
  if (last <= 1) return '';
  const button = (to, text, label) => `<button data-page="${to}" aria-label="${label}" ${to === now ? 'aria-current="page"' : ''}>${text}</button>`;
  const pages = Array.from({ length: 5 }, (_, i) => now - 2 + i).filter(p => p >= 1 && p <= last);
  return `<nav class="pager" aria-label="Pages">${now > 2 ? button(1, '«', 'First page') : ''}${now > 1 ? button(now - 1, '‹', 'Previous page') : ''}${pages.map(p => button(p, p, `Page ${p}`)).join('')}${now < last ? button(now + 1, '›', 'Next page') : ''}${now < last - 1 ? button(last, '»', 'Last page') : ''}</nav>`;
}

const many = name => (query.get(name) ?? '').split(',').filter(Boolean);
const pageNumber = () => Math.max(1, Number(query.get('page')) || 1);

function listVariables() {
  const base = { page: pageNumber(), perPage: PER_PAGE, genreNotIn: ['Ecchi'] };
  if (page === 'list') return { ...base, sort: [LISTS[param].sort], statusIn: LISTS[param].status && [LISTS[param].status] };
  if (page === 'genre') return { ...base, genreIn: [param], sort: [GENRE_SORTS[query.get('sort')] ? query.get('sort') : 'POPULARITY_DESC'] };
  const some = name => many(name).length ? many(name) : undefined;
  return {
    ...base, search: query.get('q') || undefined, genreIn: some('genre'), genreNotIn: ['Ecchi', ...many('exclude')], formatIn: some('format'), statusIn: some('status'),
    season: query.get('season') || undefined, year: Number(query.get('year')) || undefined, country: query.get('country') || undefined, sort: query.get('sort') ? [query.get('sort')] : query.get('q') ? ['SEARCH_MATCH'] : undefined,
  };
}

async function results() {
  const box = $('.results'), now = ++listRun;
  if (!box.children.length) box.innerHTML = spinner(page === 'explore' ? 'Searching anime…' : 'Loading anime…');
  box.setAttribute('aria-busy', 'true');
  try {
    const { Page } = await ask(LIST, listVariables());
    if (now !== listRun || !box.isConnected) return;
    const shows = Page.media.map(toShow);
    if (!shows.length) box.innerHTML = state('No anime found', page === 'explore' ? 'Nothing matches these filters. Remove a few, or try a different title.' : 'Nothing matches here right now. Try another list.', page === 'explore' ? '<button class="main-button" data-reset>Reset filters</button>' : '<a class="main-button" href="#/">Go home</a>');
    else box.innerHTML = (tiles ? `<div class="tiles">${shows.map(tile).join('')}</div>` : page === 'list' ? ranking(shows) : `<div class="grid">${shows.map(s => card(s)).join('')}</div>`) + pager(Page.pageInfo);
    if (page === 'genre' && shows.length) {
      document.body.style.setProperty('--c', shows[0].color);
      const art = shows.find(s => s.banner);
      if (art) $('.marquee-art').innerHTML = `<img src="${esc(art.banner)}" alt="">`;
    }
  } catch (error) {
    if (now !== listRun || !box.isConnected) return;
    box.innerHTML = state("Couldn't load anime", error.message, '<button class="main-button" data-retry>Try again</button>', true);
  }
  box.removeAttribute('aria-busy');
}

function ranking(shows) {
  const { ranked } = LISTS[param], before = (pageNumber() - 1) * PER_PAGE;
  const lead = (s, n) => `<article class="lead" data-card="${s.id}" style="--c:${s.color}"><a href="#/anime/${s.id}"><img src="${esc(s.banner ?? s.cover)}" alt=""><span class="lead-text">${ranked ? `<b class="place">${n}</b>` : ''}<span><strong>${esc(s.title)}</strong><small>${score(s)} ${esc([facts(s), AIRING[s.status]].filter(Boolean).join(', '))}</small></span></span></a>${quick(s)}</article>`;
  const top = before ? 0 : 3;
  return `${top ? `<div class="leads">${shows.slice(0, 3).map((s, i) => lead(s, i + 1)).join('')}</div>` : ''}
    <ol class="ranks ${ranked ? '' : 'plain'}" start="${before + top + 1}">${shows.slice(top).map((s, i) => `<li>${ranked ? `<span class="rank" aria-hidden="true">${before + top + i + 1}</span>` : ''}${card(s)}</li>`).join('')}</ol>`;
}

function spotlight() {
  const s = pools.spotlight[slide];
  return `<section class="spot" style="--c:${s.color}" aria-label="Spotlight"><div class="spot-art"><img src="${esc(s.banner ?? '../public/default-banner.jpg')}" alt=""></div>
        <div class="spot-text"><h1><a href="#/anime/${s.id}">${esc(s.title)}</a></h1><p class="meta">${score(s)} ${esc([FORMATS[s.format], length(s), episodes(s), s.start].filter(Boolean).join(', '))}</p><p class="story">${esc(s.story || 'No synopsis yet.')}</p>
          <div class="buttons">${addButton(s)}<a class="other-button" href="#/anime/${s.id}">Details</a></div></div>
        <div class="strip" role="group" aria-label="Choose a spotlight show">${pools.spotlight.map((x, i) => `<button data-slide="${i}" aria-label="${esc(x.title)}" ${pressed(i === slide)}><img src="${esc(x.cover)}" alt=""></button>`).join('')}</div></section>`;
}

const detailButtons = ({ show: s, media: m }) => `${addButton(s)}${has(s.id) ? statusSelect(s) : ''}${m.trailer ? '<button class="other-button" data-jump="trailer">Trailer</button>' : ''}`;
function tagBox(tags) {
  const isSpoiler = t => t.isGeneralSpoiler || t.isMediaSpoiler, hidden = tags.filter(isSpoiler).length;
  return `<h2>Tags</h2><ul class="tags">${tags.filter(t => spoilers || !isSpoiler(t)).map(t => `<li>${esc(t.name)}</li>`).join('')}</ul>${hidden ? `<button class="text-button" data-spoilers>${spoilers ? 'Hide' : 'Show'} ${hidden} spoiler ${hidden === 1 ? 'tag' : 'tags'}</button>` : ''}`;
}

const pages = {
  home() {
    if (!pools.spotlight?.length) return state('Nothing to show yet', "We couldn't find any spotlight anime. Try again later.", '<button class="main-button" data-again>Try again</button>');
    return `${spotlight()}
      <div class="lists">${['airing', 'popular', 'favourite', 'completed'].map(k => `<section class="list"><div class="heading"><h2>${LISTS[k].name}</h2><a href="#/list/${k}">View all</a></div>
        <ol>${pools[k].map(x => `<li><a class="row" href="#/anime/${x.id}"><img src="${esc(x.cover)}" alt="" loading="lazy"><span><b>${esc(x.title)}</b><small>${esc([FORMATS[x.format], length(x), episodes(x)].filter(Boolean).join(', '))}</small></span></a></li>`).join('')}</ol></section>`).join('')}</div>
      <section class="block"><div class="heading"><h2>Recently released</h2><a href="#/list/recent">View all</a></div><div class="grid">${pools.recent.map(x => card(x)).join('')}</div></section>`;
  },

  list: () => `<section class="block first"><div class="bar-row"><nav class="tabs" aria-label="Lists">${Object.entries(LISTS).map(([k, l]) => `<a href="#/list/${k}" ${k === param ? 'aria-current="page"' : ''}>${l.name}</a>`).join('')}</nav>${viewSwitch()}</div><h1 class="sr">${LISTS[param].name}</h1><div class="results"></div></section>`,

  genre() {
    if (/hentai/i.test(param)) return pages.state('adultgenre');
    if (/ecchi/i.test(param)) return pages.state('leftout');
    const sort = query.get('sort') ?? 'POPULARITY_DESC';
    return `<section class="marquee"><div class="marquee-art"></div><h1>${esc(param)}</h1></section>
      <section class="block first"><div class="bar-row"><nav class="tabs" aria-label="Sort">${Object.entries(GENRE_SORTS).map(([k, v]) => `<a href="#/genre/${encodeURIComponent(param)}?sort=${k}" ${k === sort ? 'aria-current="true"' : ''}>${v}</a>`).join('')}</nav>${viewSwitch()}</div><div class="results"></div></section>`;
  },

  explore() {
    const group = (name, title, items) => `<fieldset><legend>${title}</legend><div class="pills">${Object.entries(items).map(([k, v]) => `<button data-many="${name}" data-value="${k}">${v}</button>`).join('')}</div></fieldset>`;
    const pick = (name, title, items, any) => `<label>${title}<select data-one="${name}"><option value="">${any}</option>${options(items)}</select></label>`;
    const years = Object.fromEntries(Array.from({ length: new Date().getFullYear() - 1979 }, (_, i) => [`y${1980 + i}`, 1980 + i]).reverse());
    return `<section class="finder"><aside class="panel" id="filters" popover aria-label="Filters"><div class="heading"><h2>Filters</h2><button data-reset>Reset</button></div>
        ${pick('sort', 'Sort by', SORTS, 'Default')}
        <fieldset><legend>Genres</legend><div class="genre-list">${GENRES.map(g => `<div><button data-genre-in="${g}">${g}</button><button data-genre-out="${g}" aria-label="Hide ${g}">Hide</button></div>`).join('')}</div></fieldset>
        ${group('format', 'Type', FORMATS)}${group('status', 'Airing status', AIRING)}
        <div class="pair">${pick('season', 'Season', SEASONS, 'All')}<label>Year<select data-one="year"><option value="">All</option>${Object.values(years).map(y => `<option>${y}</option>`).join('')}</select></label></div>
        ${pick('country', 'Country', COUNTRIES, 'All')}
        <button class="main-button done" popovertarget="filters" popovertargetaction="hide">Show results</button></aside>
      <div class="found"><div class="find-row"><input type="search" class="find" data-find placeholder="Search by title" aria-label="Search by title"><button class="other-button open-filters" popovertarget="filters">Filters</button></div>
        <div class="bar-row"><div class="chips"></div>${viewSwitch()}</div><div class="results"></div></div></section>`;
  },

  anime() {
    const { show: s, media: m, related, similar } = extra;
    const about = { Type: TYPES[s.format], Status: AIRING[s.status], Season: seasonOf(s), Episodes: s.episodes, Length: length(s), Country: COUNTRIES[m.countryOfOrigin], Popularity: m.popularity?.toLocaleString(), Favourites: m.favourites?.toLocaleString() };
    const t = m.trailer;
    const next = m.nextAiringEpisode;
    return `<article class="detail" style="--c:${s.color}"><div class="banner"><img src="${esc(s.banner ?? '../public/default-banner.jpg')}" alt=""></div>
      <div class="intro"><div class="big-cover"><img src="${esc(s.cover)}" alt=""></div>
        <div class="intro-text">${next ? `<p class="next">Episode ${next.episode} airs ${new Date(next.airingAt * 1000).toLocaleString('en', { weekday: 'long', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })}</p>` : ''}
          <h1>${esc(s.title)}</h1>${s.romaji && s.romaji !== s.title ? `<p class="romaji">${esc(s.romaji)}</p>` : ''}<p class="meta">${score(s)}</p><p class="pills">${genreLinks(s)}</p>
          <div class="buttons">${detailButtons(extra)}</div></div></div>
      <dl class="facts">${Object.entries(about).filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <section class="block about"><div><h2>Story</h2><p class="story">${esc(s.story || 'No synopsis yet.')}</p></div>${m.tags.length ? `<div class="tag-box">${tagBox(m.tags)}</div>` : ''}</section>
      ${t ? `<section class="screen" id="trailer">${t.site === 'youtube' ? `<button data-play="${esc(t.id)}" class="screen-box"><img src="${esc(t.thumbnail)}" alt=""><span class="play"><i></i>Play trailer</span></button>` : `<a class="screen-box" href="https://www.dailymotion.com/video/${encodeURIComponent(t.id)}" target="_blank" rel="noopener noreferrer"><img src="${esc(t.thumbnail)}" alt=""><span class="play"><i></i>Watch on ${esc(t.site)}</span></a>`}</section>` : ''}
      ${related.length ? `<section class="block"><div class="heading"><h2>Relations</h2></div><div class="series">${related.map(([type, x, watchable]) => `<${watchable ? `a href="#/anime/${x.id}"` : 'div'} style="--c:${x.color}"><img src="${esc(x.cover)}" alt="" loading="lazy"><span><small>${type}</small><strong>${esc(x.title)}</strong><small>${esc([TYPES[x.format], AIRING[x.status]].filter(Boolean).join(', '))}</small></span></${watchable ? 'a' : 'div'}>`).join('')}</div></section>` : ''}
      ${similar.length ? `<section class="block"><div class="heading"><h2>Recommendations</h2></div><div class="grid">${similar.map(x => card(x)).join('')}</div></section>` : ''}</article>`;
  },

  watchlist() {
    const all = [...mine.keys()].map(id => known.get(id));
    const hello = all.find(s => mine.get(s.id).status === 'watching' && s.banner) ?? all.find(s => s.banner);
    const head = `<section class="hello">${hello ? `<img src="${esc(hello.banner)}" alt="">` : ''}<span class="avatar" aria-hidden="true">${esc(user.name[0])}</span><div><h1>${esc(user.name)}'s watchlist</h1><p>${all.length} ${all.length === 1 ? 'show' : 'shows'}</p></div><button class="other-button" data-refresh>Refresh</button></section>`;
    if (!all.length) return head + state('Your watchlist is empty', 'Shows you add will appear here. Find something to watch and choose "Add to watchlist".', '<a class="main-button" href="#/explore">Explore anime</a>');
    return `${head}<section class="block first">
      <div class="bar-row"><div class="tabs" role="group" aria-label="Status">${Object.entries({ all: 'All', ...STATUSES }).map(([k, v]) => `<button data-tab="${k}" ${pressed(k === own.tab)}>${v} ${k === 'all' ? all.length : all.filter(s => mine.get(s.id).status === k).length}</button>`).join('')}</div>
        <div class="views" role="group" aria-label="View">${['list', 'grid', 'table'].map(v => `<button data-view="${v}" ${pressed(own.view === v)}>${v[0].toUpperCase() + v.slice(1)}</button>`).join('')}</div></div>
      <div class="own-tools"><input type="search" data-own value="${esc(own.search)}" placeholder="Search your list" aria-label="Search your list">${own.view === 'table' ? '' : `<select data-own-sort aria-label="Sort your list">${options({ added: 'Recently added', title: 'Title A to Z', score: 'Highest score' }, own.sort)}</select>`}</div>
      <div class="own-list">${ownList(all)}</div></section>`;
  },

  settings: () => `<section class="prefs"><h1>Settings</h1>
      <div class="pref wide"><span class="avatar" aria-hidden="true">${esc(user.name[0])}</span><div><h2>${esc(user.name)}</h2><p>${esc(user.email)}<br>Signs in with ${user.methods.join(' and ')}</p></div><button class="other-button" data-signout>Sign out</button></div>
      ${user.verified ? '' : `<div class="pref wide note"><span aria-hidden="true">✉</span><div><h2>Verify your email</h2><p>We sent you a link when you signed up. It makes sure you can reset your password. It's optional, and everything works without it.</p><div class="buttons"><button class="other-button" data-resend>Resend email</button><button class="other-button" data-verified>I've verified it</button></div></div></div>`}
      <div class="pref"><h2>App theme</h2><p>The colour of buttons and highlights.</p><div class="dots">${Object.entries(THEMES).map(([k, v]) => `<button data-theme="${k}" style="--dot:${v}" ${pressed(prefs.theme === k)}>${k}</button>`).join('')}</div></div>
      <div class="pref"><h2>Default watch status</h2><p>The status a show gets when you add it.</p><div class="pills">${Object.entries(STATUSES).map(([k, v]) => `<button data-start="${k}" ${pressed(prefs.start === k)}>${v}</button>`).join('')}</div></div>
      <div class="pref"><h2>18+ mode</h2><p>Show adult titles and genres in browse, search and recommendations. You must be 18 or older.</p><button class="toggle" role="switch" aria-checked="${prefs.adult}" data-adult aria-label="Show adult content"><i></i></button></div>
      <div class="pref"><h2>Export watchlist</h2><p>Download all ${mine.size} shows.</p><div class="buttons">${['CSV', 'JSON', 'XML'].map(f => `<button class="other-button" data-export="${f}">${f}</button>`).join('')}</div></div>
      ${user.methods.includes('Email and password') ? '' : `<form class="pref wide-form" data-form="password"><h2>Set a password</h2><p>Also sign in with ${esc(user.email)}, for example in the mobile app.</p>${password('New password', 'password', true, 'new-password')}<button class="main-button" disabled>Set password</button></form>`}</section>`,

  login() {
    const wall = [...known.values()].slice(0, 30);
    const link = (mode, text) => `<button type="button" class="text-button" data-mode="${mode}">${text}</button>`;
    const forms = {
      signin: () => `<label>Email<input type="email" name="email" autocomplete="email"></label>${password('Password', 'password', false, 'current-password')}${link('reset', 'Forgot password?')}<button class="main-button">Sign in</button><p>New here? ${link('signup', 'Create an account')}</p>`,
      signup: () => `<label>Name<input name="name" autocomplete="name" maxlength="50"></label><label>Email<input type="email" name="email" autocomplete="email"></label>${password('Password', 'password', true, 'new-password')}<button class="main-button">Create account</button><p>Already have an account? ${link('signin', 'Sign in')}</p>`,
      reset: () => resetSent ? `<p>If an account exists for <strong>${esc(resetSent)}</strong>, we've sent it a link to choose a new password.</p><p>It can take a minute. Check your spam folder too.</p>${link('signin', 'Back to sign in')}` : `<p>Enter the email you signed up with and we'll send you a link to choose a new password.</p><label>Email<input type="email" name="email" autocomplete="email"></label><button class="main-button">Send reset link</button>${link('signin', 'Back to sign in')}`,
    };
    return `<section class="door"><div class="wall" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => { const part = wall.slice(i * 6, i * 6 + 6); return `<div>${[...part, ...part].map(s => `<img src="${esc(s.cover)}" alt="">`).join('')}</div>`; }).join('')}</div>
      <form data-form="login" novalidate><img class="door-logo" src="../public/logo_white.png" alt=""><h1>${{ signin: 'Log in to Sekai', signup: 'Create your account', reset: resetSent ? 'Check your email' : 'Reset your password' }[loginMode]}</h1>
        ${loginMode === 'reset' ? '' : `<button type="button" class="google" data-provider="Google"><img src="../public/icons/google.svg" alt="">Continue with Google</button><button type="button" class="other-button" data-provider="GitHub"><img src="../public/icons/github.svg" alt="">Continue with GitHub</button><p class="or">or</p>`}
        ${forms[loginMode]()}<p class="form-error" role="alert"></p><p class="small">This is a demo. Nothing you type is sent or saved.</p></form></section>`;
  },

  state(kind = param) {
    return {
      adultgenre: () => state('This genre is 18+', user && prefs.adult ? 'This demo leaves adult titles out even when 18+ mode is on.' : user ? 'Turn on 18+ mode in Settings to browse this genre.' : 'Log in and turn on 18+ mode in Settings to browse this genre.', user ? '<a class="main-button" href="#/settings">Open Settings</a>' : '<a class="main-button" href="#/login">Log in</a>'),
      leftout: () => state('Left out of this demo', 'This genre works in the real app, but its artwork is not shown here.', '<a class="main-button" href="#/explore">Explore anime</a>'),
      oops: () => state('Something went wrong', esc(failure), '<button class="main-button" data-again>Try again</button>', true),
      adult: () => state('This title is 18+', user && prefs.adult ? 'This demo leaves adult titles out even when 18+ mode is on.' : user ? 'Turn on 18+ mode in Settings to view adult titles.' : 'Log in and turn on 18+ mode in Settings to view adult titles.', user ? '<a class="main-button" href="#/settings">Open Settings</a>' : '<a class="main-button" href="#/login">Log in</a>'),
      missing: () => state('Not available', "The title you're looking for isn't available.", '<a class="main-button" href="#/">Go home</a>', true),
      badlink: () => state("That link doesn't look right", "The anime ID in the address isn't valid.", '<a class="main-button" href="#/">Go home</a>', true),
      error: () => state("Couldn't load your watchlist", 'Network error. Check your connection.', '<a class="main-button" href="#/watchlist">Try again</a>', true),
      loading: () => spinner('Loading anime…'),
    }[kind]?.() ?? pages.state('missing');
  },
};

function ownList(all) {
  const term = own.search.toLowerCase();
  const shown = all.filter(s => (own.tab === 'all' || mine.get(s.id).status === own.tab) && s.title.toLowerCase().includes(term));
  if (!shown.length) return state(term ? 'No match' : 'Nothing here yet', term ? 'No show in your list matches that search.' : `You have no shows marked ${STATUSES[own.tab]}.`);
  if (own.view === 'table') return table(shown);
  shown.sort((a, b) => own.sort === 'title' ? a.title.localeCompare(b.title) : own.sort === 'score' ? b.score - a.score : mine.get(b.id).added - mine.get(a.id).added);
  const now = own.tab === 'all' && !term ? shown.filter(s => mine.get(s.id).status === 'watching') : [];
  const rest = shown.filter(s => !now.includes(s)), part = rest.slice(0, own.shown);
  return `${now.length ? `<h2>Watching now</h2><div class="now">${now.map(s => `<article class="ticket" style="--c:${s.color}"><a href="#/anime/${s.id}"><img src="${esc(s.banner ?? s.cover)}" alt=""><strong>${esc(s.title)}</strong></a><div>${statusSelect(s)}<button class="remove" data-toggle="${s.id}" aria-label="Remove ${esc(s.title)}">×</button></div></article>`).join('')}</div>${rest.length ? '<h2>Everything else</h2>' : ''}` : ''}
    ${own.view === 'grid' ? `<div class="grid">${part.map(s => card(s, statusSelect(s))).join('')}</div>` : `<ul class="lines">${part.map(s => `<li class="line" style="--c:${s.color}"><a class="thumb" href="#/anime/${s.id}" tabindex="-1" aria-hidden="true"><img src="${esc(s.cover)}" alt="" loading="lazy"></a><div class="line-text"><a href="#/anime/${s.id}">${esc(s.title)}</a><p>${genreLinks(s)}</p><p class="line-story">${esc(s.story || 'No synopsis yet.')}</p></div><p class="line-facts">${esc([TYPES[s.format], episodes(s), seasonOf(s) || s.year, AIRING[s.status]].filter(Boolean).join(', '))}</p><p class="line-score">${score(s)}</p>${statusSelect(s)}<button class="remove" data-toggle="${s.id}" aria-label="Remove ${esc(s.title)}">×</button></li>`).join('')}</ul>`}
    ${rest.length > part.length ? '<div class="more"><div class="spin"></div></div>' : ''}`;
}

function table(shows) {
  const value = (s, k) => k === 'watch' ? STATUSES[mine.get(s.id).status] : k === 'added' ? mine.get(s.id).added : k === 'genres' ? s.genres.join() : s[k];
  shows.sort((a, b) => {
    const x = value(a, own.column), y = value(b, own.column);
    if (x == null || y == null) return (x == null) - (y == null);
    return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * (own.down ? -1 : 1);
  });
  return `<div class="table" tabindex="0" role="region" aria-label="Watchlist table"><table><thead><tr>${Object.entries(COLUMNS).map(([k, v]) => `<th aria-sort="${own.column !== k ? 'none' : own.down ? 'descending' : 'ascending'}"><button data-column="${k}">${v} <span aria-hidden="true">${own.column !== k ? '↕' : own.down ? '↓' : '↑'}</span></button></th>`).join('')}<th>Remove</th></tr></thead>
    <tbody>${shows.map(s => `<tr><td><a href="#/anime/${s.id}"><img src="${esc(s.cover)}" alt="" loading="lazy">${esc(s.title)}</a></td><td>${TYPES[s.format] ?? s.format ?? '-'}</td><td>${s.episodes ?? '-'}</td><td>${length(s) || '-'}</td><td>${score(s) || '-'}</td><td>${AIRING[s.status] ?? '-'}</td><td>${statusSelect(s)}</td><td>${SEASONS[s.season] ?? '-'}</td><td>${s.year ?? '-'}</td><td>${esc(s.genres.slice(0, 3).join(', '))}${s.genres.length > 3 ? ` +${s.genres.length - 3}` : ''}</td><td>${s.start || '-'}</td><td>${new Date(mine.get(s.id).added).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric' })}</td><td><button class="remove" data-toggle="${s.id}" aria-label="Remove ${esc(s.title)}">×</button></td></tr>`).join('')}</tbody></table></div>`;
}

function morph(kind, change) {
  if (!document.startViewTransition || calm.matches) return change();
  document.documentElement.dataset.motion = kind;
  const move = document.startViewTransition(change);
  move.ready.catch(() => {});
  move.finished.finally(() => { delete document.documentElement.dataset.motion; });
}

function shell() {
  document.body.dataset.page = page;
  document.body.style.setProperty('--accent', THEMES[prefs.theme]);
  document.body.style.setProperty('--c', page === 'home' && pools.spotlight ? pools.spotlight[slide].color : page === 'anime' && extra ? extra.show.color : THEMES[prefs.theme]);
  document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.querySelector('.account').innerHTML = user
    ? `<button class="face" popovertarget="me" aria-label="Profile menu">${esc(user.name[0])}</button><div id="me" popover><p><strong>${esc(user.name)}</strong><br>${esc(user.email)}</p><a href="#/watchlist">My watchlist</a><a href="#/settings">Settings</a><button data-signout>Sign out</button></div>`
    : '<a class="log-in" href="#/login">Log in</a>';
  document.querySelector('.foot').innerHTML = `<div class="foot-main"><div><a class="logo" href="#/"><img src="../public/logo_white.png" alt=""><span>Sekai</span></a><p>Discover anime, explore thousands of titles and keep track of what you watch.</p><div class="socials">${SOCIALS.map(([icon, label, href]) => `<a href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${label}"><img src="../public/icons/${icon}.svg" alt=""></a>`).join('')}</div></div>
    <nav aria-label="Quick links"><h2>Quick links</h2>${Object.entries(LISTS).map(([k, l]) => `<a href="#/list/${k}">${l.name}</a>`).join('')}<a href="#/explore">Explore</a></nav></div>
    <p class="small">© ${new Date().getFullYear()} Sekai. Anime data and images come from <a href="https://anilist.co" target="_blank" rel="noopener noreferrer">AniList</a>. Sekai is a fan project and isn't affiliated with AniList or any studio. All titles and artwork belong to their respective owners.</p>`;
  document.querySelector('#demo').innerHTML = `<h2>Demo options</h2><p>These are only for reviewing the design.</p><button data-demo="user">${user ? 'View as logged out' : 'View as logged in'}</button><button data-demo="empty">Empty the watchlist</button><label>Show a message<select data-message><option value="">Choose one</option>${MESSAGES.map(m => `<option>${esc(m)}</option>`).join('')}</select></label>
    <a href="#/state/loading">Loading screen</a><a href="#/state/error">Error screen</a><a href="#/state/missing">Not found</a><a href="#/state/badlink">Bad link</a><a href="#/state/adult">18+ block</a>`;
}

function draw(focus) {
  hidePreview();
  const scrolled = $('.strip')?.scrollLeft, tabs = $('.tabs')?.scrollLeft;
  shell();
  app.innerHTML = pages[page]();
  if (scrolled) $('.strip').scrollLeft = scrolled;
  if (tabs && $('.tabs')) $('.tabs').scrollLeft = tabs;
  const chosen = $('.tabs [aria-pressed=true], .tabs [aria-current]');
  if (chosen) { const row = $('.tabs'), over = chosen.getBoundingClientRect().right - row.getBoundingClientRect().right; if (over > 0) row.scrollLeft += over + 16; }
  if ($('.results')) results();
  if (page === 'explore') syncFilters();
  watchMore();
  playSlides();
  if (focus) $(focus)?.focus({ preventScroll: true });
}

function watchMore() {
  const more = $('.more');
  if (!more) return;
  const seen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    seen.disconnect();
    own.shown += 12;
    $('.own-list').innerHTML = ownList([...mine.keys()].map(id => known.get(id)));
    watchMore();
  });
  seen.observe(more);
}

function goSlide(to) {
  const n = pools.spotlight.length, target = (to + n) % n, focused = document.activeElement?.dataset?.slide;
  if (target === slide || !$('.spot')) return;
  morph(to > slide ? 'next' : 'previous', () => {
    slide = target;
    const left = $('.strip').scrollLeft;
    $('.spot').outerHTML = spotlight();
    $('.strip').scrollLeft = left;
    document.body.style.setProperty('--c', pools.spotlight[slide].color);
    if (focused !== undefined) $(`[data-slide="${target}"]`).focus({ preventScroll: true });
    playSlides();
  });
}
function playSlides() {
  clearTimeout(slideTimer);
  if (page === 'home' && !calm.matches) slideTimer = setTimeout(() => slidePaused || document.hidden || scrollY > 500 || $('.spot')?.contains(document.activeElement) ? playSlides() : goSlide(slide + 1), SLIDE_TIME);
}

function syncFilters() {
  if (document.activeElement !== $('[data-find]')) $('[data-find]').value = query.get('q') ?? '';
  app.querySelectorAll('[data-one]').forEach(s => { s.value = query.get(s.dataset.one) ?? ''; });
  app.querySelectorAll('[data-many]').forEach(b => b.setAttribute('aria-pressed', many(b.dataset.many).includes(b.dataset.value)));
  app.querySelectorAll('[data-genre-in]').forEach(b => b.setAttribute('aria-pressed', many('genre').includes(b.dataset.genreIn)));
  app.querySelectorAll('[data-genre-out]').forEach(b => b.setAttribute('aria-pressed', many('exclude').includes(b.dataset.genreOut)));
  const names = { format: FORMATS, status: AIRING, season: SEASONS, country: COUNTRIES };
  const chips = ['genre', 'exclude', 'format', 'status', 'season', 'year', 'country'].flatMap(k => many(k).map(v => [k, v, k === 'exclude' ? `Hiding ${v}` : names[k]?.[v] ?? v]));
  $('.chips').innerHTML = `${query.get('q') ? `<h1>Results for “${esc(query.get('q'))}”</h1>` : '<h1>Explore</h1>'}${chips.map(([k, v, label]) => `<button data-drop="${k}" data-value="${esc(v)}" aria-label="Remove ${esc(label)}">${esc(label)} ×</button>`).join('')}`;
  $('.open-filters').textContent = chips.length ? `Filters (${chips.length})` : 'Filters';
}

function setQuery(changes) {
  clearTimeout(hitTimer);
  if (page === 'explore' && !('q' in changes)) changes.q = $('[data-find]').value.trim();
  const next = new URLSearchParams(query);
  next.delete('page');
  for (const [k, v] of Object.entries(changes)) v && v.length ? next.set(k, v) : next.delete(k);
  location.hash = `#/${page}${param ? `/${encodeURIComponent(param)}` : ''}${next.size ? `?${next}` : ''}`;
}
const flip = (name, value) => many(name).includes(value) ? many(name).filter(v => v !== value).join() : [...many(name), value].join();

async function loadAnime(id) {
  const { Media: media } = await ask(DETAIL, { id });
  if (media.isAdult) throw new Error('adult');
  if (media.genres.includes('Ecchi')) throw new Error('leftout');
  const label = type => type[0] + type.slice(1).toLowerCase().replace('_', ' ');
  return { media, show: toShow(media), related: media.relations.edges.filter(e => safe(e.node)).map(e => [label(e.relationType), toShow(e.node), e.node.type === 'ANIME']), similar: media.recommendations.nodes.map(n => n.mediaRecommendation).filter(safe).map(toShow) };
}

async function route(event) {
  const hash = location.hash || '#/';
  if (!hash.startsWith('#/')) return;
  const now = ++run, [path, search] = hash.slice(2).split('?');
  let [name, value = ''] = path.split('/').map(decodeURIComponent);
  if (!pages[name]) name = 'home';
  if (name === 'list' && !LISTS[value]) value = 'airing';
  if (['watchlist', 'settings'].includes(name) && !user) { afterLogin = hash; location.replace('#/login'); return; }
  if (name === 'login' && user) { location.replace('#/'); return; }
  document.querySelector('#me')?.hidePopover();
  document.querySelector('#demo').hidePopover();
  closeSearch();
  hidePreview();
  query = new URLSearchParams(search);
  if (event && path === shownPath) {
    loading.hidden = true;
    app.removeAttribute('aria-busy');
    playSlides();
    shownHash = hash;
    if (page === 'explore') { syncFilters(); results(); } else draw();
    if (query.get('page')) scrollTo(0, 0);
    return;
  }
  if (event) {
    clearTimeout(slideTimer);
    loading.hidden = true;
    loading.getBoundingClientRect();
    loading.textContent = `Opening ${name === 'anime' ? known.get(Number(value))?.title ?? 'show' : name === 'list' ? LISTS[value].name : name === 'genre' ? value : name === 'login' ? 'log in' : name === 'state' ? 'screen' : name}…`;
    loading.style.setProperty('--wait', `${PAGE_DELAY}ms`);
    loading.hidden = false;
    app.setAttribute('aria-busy', 'true');
  }
  if (name === 'login') document.querySelector('.toasts').replaceChildren();
  let loaded, failed;
  try {
    const work = name === 'anime' ? (Number(value) ? loadAnime(Number(value)) : Promise.reject(new Error('bad-link'))) : name === 'home' ? loadHome() : null;
    [loaded] = await Promise.all([work, event && new Promise(done => setTimeout(done, PAGE_DELAY))]);
  } catch (error) { failed = error; }
  if (now !== run) return;
  loading.hidden = true;
  app.removeAttribute('aria-busy');
  morph('page', () => {
    shownPath = path;
    shownHash = hash;
    const kinds = { 'bad-link': 'badlink', 'not-found': 'missing', adult: 'adult', leftout: 'leftout' };
    failure = failed?.message ?? '';
    page = failed ? 'state' : name;
    param = failed ? kinds[failure] ?? 'oops' : value;
    extra = loaded;
    spoilers = false;
    draw();
    scrollTo(0, 0);
    app.focus({ preventScroll: true });
  });
}

async function loadHome() {
  if (pools.spotlight) return;
  const data = await ask(HOME);
  for (const key in data) pools[key] = data[key].media.map(toShow);
  if (mine.size) return;
  let when = Date.now() - 86400000;
  const sample = (shows, status) => shows.forEach(s => { if (!mine.has(s.id)) mine.set(s.id, { status, added: when -= 86400000 * 3 }); });
  sample(pools.airing.slice(0, 4), 'watching');
  sample(pools.spotlight.slice(1, 6), 'plan-to-watch');
  sample(pools.popular, 'completed');
  sample(pools.favourite, 'on-hold');
  sample(pools.recent.slice(8, 12), 'dropped');
}

function say(message, type = 'info', action, label = 'Undo') {
  const box = document.querySelector('.toasts'), item = document.createElement('div');
  item.className = `toast ${type}`;
  item.innerHTML = `<i></i><span>${esc(message)}</span>${action ? `<button>${label}</button>` : ''}<button aria-label="Close notification">×</button>`;
  const close = () => item.remove();
  item.lastElementChild.onclick = close;
  if (action) item.querySelector('button').onclick = () => { close(); action(); };
  box.append(item);
  if (box.children.length > 3) box.firstElementChild.remove();
  setTimeout(close, 5000);
}

function refresh(id) {
  document.querySelectorAll(`[data-toggle="${id}"]`).forEach(b => {
    if (b.matches('.quick')) { b.setAttribute('aria-pressed', has(id)); b.textContent = has(id) ? '✓' : '+'; b.setAttribute('aria-label', quickLabel(known.get(id))); }
    if (b.matches('.main-button')) { b.setAttribute('aria-pressed', has(id)); b.textContent = has(id) ? '✓ In watchlist' : '+ Add to watchlist'; }
  });
  const same = document.activeElement?.dataset.status ? `[data-status="${id}"]` : `[data-toggle="${id}"]`;
  if (page === 'anime' && extra.show.id === id) $('.intro .buttons').innerHTML = detailButtons(extra);
  else if (page === 'watchlist') draw();
  else return;
  ($(same) ?? app).focus({ preventScroll: true });
}

function setStatus(id, status) {
  if (!user) return say('Log in to add anime to your watchlist.', 'info', () => { afterLogin = location.hash; location.hash = '#/login'; }, 'Log in');
  const { title } = known.get(id), before = mine.get(id);
  status ? mine.set(id, { status, added: before?.added ?? Date.now() }) : mine.delete(id);
  refresh(id);
  say(!status ? `${title} removed from watchlist.` : before ? `${title} moved to ${STATUSES[status]}.` : `${title} added to watchlist.`, 'success', () => { before ? mine.set(id, before) : mine.delete(id); refresh(id); });
}

function signIn(next, message) {
  user = next;
  loginMode = 'signin';
  shell();
  say(message, 'success');
  location.hash = afterLogin || '#/';
  afterLogin = '';
}
function signOut() {
  user = null;
  say('Logged out.', 'success');
  if (!['watchlist', 'settings'].includes(page)) return draw();
  run++;
  page = 'home';
  param = shownPath = '';
  shownHash = '#/';
  history.replaceState(null, '', '#/');
  draw();
  scrollTo(0, 0);
}

function exportList(format) {
  if (!mine.size) return say('Your watchlist is empty, so there is nothing to export.', 'warning');
  const rows = [...mine].map(([id, { status, added }]) => { const s = known.get(id); return { id, title: s.title, titleRomaji: s.romaji, type: s.format, episodes: s.episodes, duration: s.duration, score: s.score && s.score / 10, status: s.status, watchStatus: STATUSES[status], season: s.season, seasonYear: s.year, genres: s.genres.join(', '), synopsis: s.story, addedAt: new Date(added).toISOString(), image: s.cover }; });
  const keys = Object.keys(rows[0]);
  const text = {
    JSON: () => JSON.stringify(rows, null, 2),
    CSV: () => [keys.join(), ...rows.map(r => keys.map(k => `"${String(r[k] ?? 'N/A').replaceAll('"', '""')}"`).join())].join('\n'),
    XML: () => `<?xml version="1.0" encoding="UTF-8"?>\n<watchlist>\n${rows.map(r => `  <anime>${keys.map(k => `<${k}>${esc(r[k] ?? 'N/A')}</${k}>`).join('')}</anime>`).join('\n')}\n</watchlist>`,
  }[format]();
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text]));
  link.download = `sekai-watchlist.${format.toLowerCase()}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  say(`Exported ${rows.length} titles as ${format}.`, 'success');
}

function closeSearch() {
  search.q.value = '';
  hits.innerHTML = '';
  hits.hidden = true;
  document.body.classList.remove('searching');
}
async function showHits() {
  const q = search.q.value.trim();
  hits.hidden = !q;
  if (!q) return;
  if (q.length < 3) { hits.innerHTML = '<p>Type at least 3 characters to search</p>'; return; }
  if (!hits.querySelector('.hit')) hits.innerHTML = '<p>Searching…</p>';
  try {
    const { Page } = await ask(LIST, { search: q, perPage: 5, page: 1, genreNotIn: ['Ecchi'], sort: ['POPULARITY_DESC'] });
    if (q !== search.q.value.trim()) return;
    hits.innerHTML = Page.media.length ? Page.media.map(toShow).map(s => `<div class="hit" style="--c:${s.color}"><a href="#/anime/${s.id}"><img src="${esc(s.cover)}" alt=""><span><strong>${esc(s.title)}</strong><small>${score(s)} ${esc([FORMATS[s.format], s.year, length(s)].filter(Boolean).join(', '))}</small><small class="clip">${esc(s.story || 'No synopsis yet.')}</small></span></a>${quick(s)}</div>`).join('') + `<a class="all" href="#/explore?q=${encodeURIComponent(q)}">View all results</a>` : '<p>No results found</p>';
  } catch { if (q === search.q.value.trim()) hits.innerHTML = '<p>Search is busy. Wait a moment, then try again.</p>'; }
}

function hidePreview() {
  clearTimeout(previewTimer);
  preview.hidden = true;
}
function showPreview(from) {
  const s = known.get(Number(from.dataset.card));
  const lines = { Season: seasonOf(s), Aired: s.start, Episodes: s.episodes, Length: length(s), 'Other names': s.names?.slice(0, 2).join(', ') };
  preview.style.setProperty('--c', s.color);
  preview.innerHTML = `<h3>${esc(s.title)}</h3><p>${score(s)} ${esc([FORMATS[s.format], AIRING[s.status]].filter(Boolean).join(', '))}</p><p class="clip">${esc(s.story || 'No synopsis yet.')}</p><dl>${Object.entries(lines).filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><p class="pills">${genreLinks(s)}</p>${addButton(s)}`;
  preview.hidden = false;
  const box = from.getBoundingClientRect(), size = preview.getBoundingClientRect();
  preview.style.left = `${box.right + size.width + 14 < innerWidth ? box.right + 6 : Math.max(8, box.left - size.width - 6)}px`;
  preview.style.top = `${Math.max(74, Math.min(box.top, innerHeight - size.height - 12))}px`;
}

document.addEventListener('click', e => {
  if (!e.target.closest('.search, .find-open')) closeSearch();
  const link = e.target.closest('main a[href^="#/anime/"]');
  if (link) {
    app.querySelectorAll('.cover, .big-cover').forEach(x => { x.style.viewTransitionName = 'none'; });
    const from = link.closest('.card')?.querySelector('.cover') ?? link.querySelector('img');
    if (from) from.style.viewTransitionName = 'poster';
  }
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset, is = k => k in d;
  if (b.matches('.find-open')) { document.body.classList.toggle('searching'); search.q.focus(); }
  if (is('toggle')) { e.preventDefault(); const id = Number(d.toggle); setStatus(id, has(id) ? undefined : prefs.start); }
  if (is('slide')) goSlide(Number(d.slide));
  if (is('tiles')) { tiles = Boolean(d.tiles); app.querySelectorAll('[data-tiles]').forEach(x => x.setAttribute('aria-pressed', x === b)); results(); }
  if (is('page')) setQueryPage(Number(d.page));
  if (is('retry')) results();
  if (is('again')) { shownPath = null; route(true); }
  if (is('reset')) location.hash = '#/explore';
  if (is('many')) setQuery({ [d.many]: flip(d.many, d.value) });
  if (is('genreIn')) setQuery({ genre: flip('genre', d.genreIn), exclude: many('exclude').filter(g => g !== d.genreIn).join() });
  if (is('genreOut')) setQuery({ exclude: flip('exclude', d.genreOut), genre: many('genre').filter(g => g !== d.genreOut).join() });
  if (is('drop')) setQuery({ [d.drop]: many(d.drop).filter(v => v !== d.value).join() });
  if (is('jump')) document.getElementById(d.jump).scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' });
  if (is('spoilers')) { spoilers = !spoilers; $('.tag-box').innerHTML = tagBox(extra.media.tags); $('[data-spoilers]').focus({ preventScroll: true }); }
  if (is('play')) b.outerHTML = `<iframe class="screen-box" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(d.play)}?autoplay=1" title="Trailer" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  if (is('tab')) { own.tab = d.tab; own.shown = 12; draw(`[data-tab="${d.tab}"]`); }
  if (is('view')) { own.view = d.view; localStorage.setItem('cinema-watchlist-view', d.view); draw(`[data-view="${d.view}"]`); }
  if (is('column')) { own.down = own.column === d.column ? !own.down : false; own.column = d.column; draw(`[data-column="${d.column}"]`); }
  if (is('refresh')) { b.disabled = true; b.textContent = 'Refreshing…'; setTimeout(() => { if (page === 'watchlist') draw('[data-refresh]'); say('Watchlist is up to date.', 'success'); }, 900); }
  if (is('theme')) { prefs.theme = d.theme; draw(`[data-theme="${d.theme}"]`); say(`Theme changed to ${d.theme}.`, 'success'); }
  if (is('start')) { prefs.start = d.start; draw(`[data-start="${d.start}"]`); say(`Default watch status set to ${STATUSES[d.start]}.`, 'success'); }
  if (is('adult')) { prefs.adult = !prefs.adult; b.setAttribute('aria-checked', prefs.adult); say(`18+ mode turned ${prefs.adult ? 'on' : 'off'}. The demo still leaves adult titles out.`, 'success'); }
  if (is('export')) exportList(d.export);
  if (is('signout')) signOut();
  if (is('resend')) { b.disabled = true; b.textContent = 'Email sent'; say('Verification email sent. Check your spam folder too.', 'success'); }
  if (is('verified') && !verifyTries++) return say('Not verified yet. Open the link in the email, then try again.', 'info');
  if (is('verified')) { user = { ...user, verified: true }; draw(); say('Email verified. Thanks!', 'success'); }
  if (is('mode')) { loginMode = d.mode; resetSent = ''; draw('form input'); }
  if (is('provider')) signIn({ ...DEMO_USER, methods: [d.provider] }, 'Logged in.');
  if (is('peek')) { const input = b.previousElementSibling, show = input.type === 'password'; input.type = show ? 'text' : 'password'; b.textContent = show ? 'Hide' : 'Show'; b.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); }
  if (d.demo === 'user') { document.querySelector('#demo').hidePopover(); user ? signOut() : (user = DEMO_USER, page === 'login' ? location.hash = '#/' : draw()); }
  if (d.demo === 'empty') { mine.clear(); document.querySelector('#demo').hidePopover(); page === 'watchlist' ? draw() : say('The sample watchlist is now empty.', 'info'); }
});

function setQueryPage(to) {
  const next = new URLSearchParams(query);
  to > 1 ? next.set('page', to) : next.delete('page');
  scrollTo(0, 0);
  location.hash = `#/${page}${param ? `/${encodeURIComponent(param)}` : ''}${next.size ? `?${next}` : ''}`;
}

document.addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  if (form === search) {
    const q = form.q.value.trim();
    if (q) location.hash = `#/explore?q=${encodeURIComponent(q)}`;
    return;
  }
  if (form.dataset.form === 'password') { user = { ...user, methods: [...user.methods, 'Email and password'] }; draw(); return say('Password set. You can now also sign in with your email.', 'success'); }
  const email = form.email.value.trim(), fail = text => { form.querySelector('.form-error').textContent = text; };
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail("That email address doesn't look right.");
  if (loginMode === 'reset') { resetSent = email; return draw('.text-button'); }
  if (loginMode === 'signup' && !form.name.value.trim()) return fail('Enter your name.');
  if (loginMode === 'signup' && !strong(form.password.value)) return fail("That password doesn't meet the requirements.");
  if (!form.password.value) return fail('Enter your password.');
  const isNew = loginMode === 'signup';
  signIn({ name: isNew ? form.elements.name.value.trim() : email.split('@')[0], email, methods: ['Email and password'], verified: !isNew }, isNew ? "Account created. We've emailed you a link to verify your address." : 'Logged in.');
});

document.addEventListener('change', e => {
  const d = e.target.dataset;
  if ('message' in d && e.target.value) { const box = $('.form-error'); box ? box.textContent = e.target.value : say(e.target.value, 'error'); document.querySelector('#demo').hidePopover(); }
  if ('status' in d) setStatus(Number(d.status), e.target.value);
  if ('one' in d) setQuery({ [d.one]: e.target.value });
  if ('ownSort' in d) { own.sort = e.target.value; draw('[data-own-sort]'); }
});
document.addEventListener('input', e => {
  const d = e.target.dataset;
  if (e.target === search.q) { clearTimeout(hitTimer); hitTimer = setTimeout(showHits, 300); }
  if ('find' in d) { clearTimeout(hitTimer); hitTimer = setTimeout(() => page === 'explore' && setQuery({ q: e.target.value.trim() }), 400); }
  if ('own' in d) { own.search = e.target.value; own.shown = 12; $('.own-list').innerHTML = ownList([...mine.keys()].map(id => known.get(id))); watchMore(); }
  if ('rules' in d) {
    const form = e.target.form;
    form.querySelector('.rules').innerHTML = rules(e.target.value);
    if (form.dataset.form === 'password') form.querySelector('.main-button').disabled = !strong(e.target.value);
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeSearch(); hidePreview(); } });

let lit;
app.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || calm.matches) return;
  const now = e.target.closest('.cover, .big-cover, .lead, .ticket, .pref, .line, .tile');
  if (lit && lit !== now) ['--mx', '--my', '--tx', '--ty', '--lit'].forEach(p => lit.style.removeProperty(p));
  lit = now;
  if (!now) return;
  const box = now.getBoundingClientRect(), x = (e.clientX - box.left) / box.width, y = (e.clientY - box.top) / box.height;
  for (const [k, v] of Object.entries({ '--mx': `${x * 100}%`, '--my': `${y * 100}%`, '--tx': x - .5, '--ty': y - .5, '--lit': 1 })) now.style.setProperty(k, v);
});
app.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return;
  slidePaused = Boolean(e.target.closest('.spot'));
  const from = e.target.closest('[data-card]');
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => from ? showPreview(from) : hidePreview(), from ? 400 : 200);
});
app.addEventListener('pointerleave', () => { slidePaused = false; });
app.addEventListener('focusin', e => {
  const from = e.target.closest('[data-card]');
  if (from && e.target.matches('a:focus-visible')) showPreview(from);
});
app.addEventListener('focusout', e => { if (e.target.closest('[data-card]')) hidePreview(); });
preview.addEventListener('pointerenter', () => clearTimeout(previewTimer));
preview.addEventListener('pointerleave', () => { previewTimer = setTimeout(hidePreview, 200); });
addEventListener('scroll', hidePreview, { passive: true });
let swipe;
app.addEventListener('pointerdown', e => { swipe = e.target.closest('.spot') && !e.target.closest('.strip') ? e.clientX : null; });
addEventListener('pointerup', e => { if (swipe != null && Math.abs(e.clientX - swipe) > 60) goSlide(slide + (e.clientX < swipe ? 1 : -1)); swipe = null; });

async function start() {
  shell();
  app.innerHTML = spinner('Fetching spotlight anime…');
  try { await loadHome(); } catch {}
  addEventListener('hashchange', route);
  route();
}
start();
