import {fighters, ranked, maps, modes, teams, pickOrder, other, advance, step, replay, stars} from './draft.mjs?v=2';
import {pickRanks, banRanks, guideUrl, weights, banWeights} from './engine.mjs?v=2';
import {GUIDE_RULES, GUIDE_PROFILES, SYNERGIES} from './data/guide.mjs';
import {ASH_SOURCE, ASH_TIERS} from './data/meta.mjs';
import {MAP_SOURCES} from './data/maps.mjs';
import {MATCHUP_DATA} from './data/matchups.mjs';

const paths = {
  swords:'M3 3h4l12 12-4 4L3 7V3zm13 13 5 5m-8-2 6-6M21 3h-4l-3 3m7-3v4l-3 3M3 21l5-5m-3-3 6 6',
  grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  book:'M12 6v15c-3-2-5-2-10-2V4c5 0 7 0 10 2 3-2 5-2 10-2v15c-5 0-7 0-10 2',
  reset:'M3 12a9 9 0 1 0 2.6-6.4L3 8m0-5v5h5',
  trophy:'M7 3h10v6a5 5 0 0 1-10 0V3zm5 11v5m-4 2h8M7 5H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4',
  x:'M6 6l12 12M18 6 6 18',
  check:'M4 12l5 5L20 6',
  shield:'M12 2 3 6v5c0 5 4 9 9 11 5-2 9-6 9-11V6L12 2zM8 11l3 3 5-5',
  target:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0zm-8-11v5m0 12v5M1 12h5m12 0h5M12 11v2',
  clipboard:'M9 3h6v4H9zM9 5H5v16h14V5h-4M9 12h6m-6 4h4',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-9-1v5m0-9v.3',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6',
  ban:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM6 6l12 12',
  plus:'M4 12h16M12 4v16',
  fire:'M13 2c1 4-1 6 3 8l2-3c2 3 3 6 2 9a8 8 0 0 1-16-3l3-5c0 2 1 3 2 3 0-3 1-6 4-9z',
};
function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
document.querySelectorAll('[data-icon]').forEach(node => node.outerHTML = icon(node.dataset.icon));
const workspace = document.querySelector('#workspace');
const dialog = document.querySelector('#dialog');
const dialogBody = document.querySelector('#dialog-body');
const key = 'brawl-helper.draft.v1';
function readEvents() {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return []; }
}
let {state, events} = replay(readEvents());
let picks, bans, picker;
const roles = {antiTank:'Антитанк',assassin:'Убийца',damage:'Урон',control:'Контроль',sniper:'Снайпер',thrower:'Метатель',support:'Поддержка',tank:'Танк'};
const parts = {guide:'Драфт по Bobby',matchup:'Матчап',map:'Карта',meta:'Мета',team:'Союзники',frequency:'Частота бана'};
const fmt = new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1});
const labels = ['Сторона','Режим','Карта','Драфт'];
const ink = side => side === 'us' ? 'our-ink' : 'their-ink';
const cursorTeam = () => pickOrder(state.first)[state.picks.length];
const modeImage = m => './assets/images/game_modes/' + m.id.replaceAll('-','_') + '.webp';
const mapImage = m => `./assets/maps/${m.gameId}.webp`;
const scoreText = n => fmt.format(n);
const rating = b => `<span class="rating" title="Мета AshBS, из 6 звёзд">★ ${stars.get(b.id)}/6</span>`;
const back = () => `<button class="sub-button" data-act="undo">${icon('reset')} Назад</button>`;
function avatar(b) {
  const pos = b.gameId - 16000000;
  return `<span class="avatar" aria-hidden="true" style="background-position:${100 * (pos % 12) / 11}% ${100 * Math.floor(pos / 12) / 9}%"></span>`;
}
function progress(current) {
  return `<ol class="progress" aria-label="Этапы выбора">${labels.map((label,i) => {
    const done = i < current;
    const text = `<span class="step-number">${done ? icon('check') : i+1}</span>${label}`;
    return `<li class="${done ? 'done' : i === current ? 'active' : ''}" ${i === current ? 'aria-current="step"' : ''}>${done
      ? `<button class="step-item" data-act="rewind" data-index="${i}" title="Вернуться на этот шаг">${text}</button>`
      : `<span class="step-item">${text}</span>`}</li>`;
  }).join('')}</ol>`;
}
function order() {
  const first = state.first || 'us';
  const a = state.first ? 'Мы' : 'Первый пик';
  const b = state.first ? 'Соперник' : 'Второй пик';
  return `<div class="order ${state.first ? '' : 'neutral'}">
    <span class="section-mini">Порядок пиков</span>
    <div class="sequence">${pickOrder(first).map((side,i) => `<span class="token ${side}" aria-label="${i+1} · ${side === 'us' ? a : b}">${i+1}</span>`).join('')}</div>
    <div class="legend"><span><i class="swatch us"></i>${a}</span><span><i class="swatch them"></i>${b}</span></div>
  </div>`;
}
function summary() {
  const values = [['Первый пик',teams[state.first]],['Режим',modes.get(state.mode)?.name],['Карта',maps.get(state.map)?.ru]];
  return `<aside class="panel summary"><div class="panel-heading">${icon('clipboard')}<h2>Текущий драфт</h2></div>
    <dl>${values.map(([name,val]) => `<div><dt>${name}</dt><dd class="${val ? '' : 'empty'}">${val || '—'}</dd></div>`).join('')}</dl>${order()}</aside>`;
}
function shelf() {
  return `<section class="panel shelf"><div class="shelf-head"><div class="panel-heading">${icon('fire')}<h2>Лидеры меты <span class="small-meta">AshBS · ноябрь 2026</span></h2></div>
    <button class="light-button" data-act="catalog">Все бойцы</button></div>
    <div class="hot-list">${ASH_TIERS[6].map(id => fighters.get(id)).filter(b => ranked.includes(b)).map(b =>
      `<button class="hot" data-act="profile" data-id="${b.id}">${avatar(b)}<span><strong>${b.ru}</strong>${rating(b)}</span></button>`).join('')}</div></section>`;
}
function setup(current) {
  let content;
  if (current === 0) {
    content = `<h2>Кто пикает первым?</h2><p class="intro">От первого хода зависит, кого лучше забанить.</p>
      <div class="side-options">${Object.entries(teams).map(([side,name]) =>
        `<button class="team-card ${side}" data-act="side" data-id="${side}">
          <img alt="" class="character" src="./assets/ui/${side === 'us' ? 'colt' : 'crow'}.webp">
          <span class="emblem">${icon(side === 'us' ? 'shield' : 'target')}</span>
          <span class="card-caption"><strong>${name}</strong><small>У нас пики ${side === 'us' ? '1, 4 и 5' : '2, 3 и 6'}</small></span>
        </button>`).join('')}</div>`;
  } else if (current === 1) {
    content = `<h2>Выбери режим</h2><div class="modes-grid">${[...modes.values()].map(m =>
      `<button class="mode-card" data-act="mode" data-id="${m.id}"><img src="${modeImage(m)}" alt=""><span><strong>${m.name}</strong><small>${m.english}</small></span></button>`).join('')}</div>`;
  } else {
    content = `<h2>Выбери карту</h2><p class="intro">${modes.get(state.mode).name}</p><div class="maps-grid">${[...maps.values()].filter(m => m.mode === state.mode).map(m =>
      `<button class="map-card" data-act="map" data-id="${m.id}"><span class="map-art"><img src="${mapImage(m)}" alt=""></span>
      <span class="map-name"><strong>${m.ru}</strong><small>${m.name}</small></span></button>`).join('')}</div>`;
  }
  return `<div class="layout"><section class="panel setup"><div class="eyebrow">Шаг ${current + 1} из 4</div>${content}
    ${current ? `<div class="setup-foot">${back()}</div>` : ''}</section>${summary()}</div>${current === 0 ? shelf() : ''}`;
}
function teamBoard(side) {
  const slots = pickOrder(state.first).map((who,i) => {
    if (who !== side) return '';
    const b = fighters.get(state.picks[i]);
    if (b) return `<button class="slot filled" data-act="profile" data-id="${b.id}" title="Пик ${i+1}">${avatar(b)}<strong>${b.ru}</strong></button>`;
    return `<span class="slot ${state.picks.length === i ? 'active' : ''}">Пик ${i+1}</span>`;
  }).join('');
  const chips = state.bans[side].map(id => {
    const name = fighters.get(id).ru;
    return `<button class="ban-chip" data-act="unban" data-team="${side}" data-id="${id}" aria-label="Снять бан ${name} · ${teams[side]}">${name}${icon('x')}</button>`;
  }).join('');
  return `<div class="team-board ${side}">
    <h3 class="board-title ${ink(side)}">${teams[side]}</h3><div class="slots">${slots}</div>
    <div class="ban-chips"><span class="ban-empty">Баны ${state.bans[side].length}/3</span>${chips}</div></div>`;
}
function board(m) {
  return `<section class="match-board panel" aria-label="Карта и составы">
    <button class="match-map" data-act="mapStats"><img src="${mapImage(m)}" alt=""><span>
      <small>${modes.get(m.mode).name}</small><strong>${m.ru}</strong><span>${m.name} · ${icon('info')}</span>
    </span></button>
    ${teamBoard('us') + teamBoard('them')}
  </section>`;
}
function shortReason(row) {
  const {b,duels,ban} = row;
  const best = duels[0];
  const role = roles[b.roles[0]];
  if (best && best.value > 57) return `Выгодный матчап · ${best.enemy.ru}`;
  const rank = maps.get(state.map).leaders.indexOf(b.id);
  if (rank >= 0) return `${role} · №${rank+1} на карте`;
  if (ban) return role + (state.first === 'them' ? ' · сильный старт' : row.rule === GUIDE_RULES.banLast ? ' · угроза на 6-м' : ' · ответ на 2–3');
  if (row.parts.team >= 80) return role + ' · связка с союзником';
  if (row.rule.turn) return role + ' · из примера Bobby';
  const map = maps.get(state.map);
  if (map.tags.includes('walls') && b.traits.includes('bounce') && b.id === 'rico') return role + ' · отскоки от стен';
  if (map.mode === 'heist' && b.traits.includes('safeDamage')) return role + ' · давление на сейф';
  if (map.mode === 'hot-zone' && GUIDE_PROFILES.zoneHold.includes(b.id)) return role + ' · удержание зоны';
  if (map.tags.includes('bush') && b.traits.includes('bushScout')) return role + ' · обзор кустов';
  if (b.roles.includes('antiTank') || GUIDE_PROFILES.antiTank.includes(b.id)) return role + ' · защита от врыва';
  if (GUIDE_PROFILES.flexibleSniper.includes(b.id)) return role + ' · гибкий дальний пик';
  if (b.traits.includes('spawn')) return role + ' · призыв помощников';
  if (b.traits.includes('wallBreak')) return role + ' · разрушение укрытий';
  if (b.traits.includes('sustain')) return role + ' · выживаемость';
  if (b.traits.includes('mobility')) return role + ' · мобильность';
  if (b.traits.includes('peel')) return role + ' · защита союзников';
  return role + ' · ' + b.name;
}
const rarities = {
  rare:'Редкие', 'super-rare':'Сверхредкие', epic:'Эпические',
  mythic:'Мифические', legendary:'Легендарные', 'ultra-legendary':'Ультралегендарные'
};
const groupOf = b => b.id === 'shelly' ? 'rare' : b.rarity;
const orderByRarity = Object.keys(rarities);
const roster = [...fighters.values()].sort((a,b) =>
  orderByRarity.indexOf(groupOf(a)) - orderByRarity.indexOf(groupOf(b)) || a.gameId-b.gameId);
const sideName = side => side === 'us' ? 'Мы' : 'Соперник';
let banSide = 'us';
let rosterQuery = '';
let rosterGroup = '';

function toolsBar() {
  const next = cursorTeam();
  const turn = next ? `<span class="mouse-key">ЛКМ</span> Пик ${state.picks.length+1}/6 · <b class="${ink(next)}">${sideName(next)}</b>` :
    `${icon('check')} Драфт завершён`;
  return `<div class="draft-tools panel">
    <div class="turn" aria-live="polite">${turn}</div>
    <div class="ban-control">
      <span class="mouse-key">ПКМ</span> ${icon('ban')} Бан
      <div class="team-switch" role="group" aria-label="Чей бан записать">
        ${['us','them'].map(side=>`<button class="${side}" aria-pressed="${side === banSide}" data-act="banTeam" data-team="${side}">${sideName(side)} ${state.bans[side].length}/3</button>`).join('')}
      </div>
    </div>
    <div class="draft-links">
      <button data-act="draftTop">Топ-10</button>
      <button data-act="find" title="Поиск бойца (/)">${icon('search')} <span>Поиск</span></button>
      ${back()}
    </div>
  </div>`;
}

function fighterTile(b, row, index) {
  const turn = state.picks.indexOf(b.id);
  const blocked = state.bans.us.includes(b.id) || state.bans.them.includes(b.id);
  const tag = turn >= 0 ? 'Пик '+(turn+1) : blocked ? 'Бан' : '';
  const status = turn >= 0 ? pickOrder(state.first)[turn] : blocked ? 'banned' : '';
  const title = row ? shortReason(row) : b.name;
  const canPick = !tag && state.picks.length < 6;
  return `<article class="fighter-tile ${status}" data-fighter="${b.id}">
    <button class="fighter-hit" data-act="pick" data-id="${b.id}" aria-disabled="${!canPick}"
      aria-label="${tag || 'Выбрать'} ${b.ru}" title="${b.ru} · ${title} · ★ ${stars.get(b.id)}/6">
      ${avatar(b)}
      ${row ? `<span class="rank-num">${index+1}</span>` : ''}
      ${tag ? `<span class="used-tag">${tag}</span>` : ''}
      <strong>${b.ru}</strong>
    </button>
    ${row ? `<button class="tile-score" data-act="why" data-id="${b.id}" data-kind="${row.ban ? 'ban' : 'pick'}" title="Почему ${b.ru}?" aria-label="Почему ${b.ru}? ${scoreText(row.score)} из 100">${scoreText(row.score)} ${icon('info')}</button>` : ''}
    ${turn < 0 && state.bans[banSide].length < 3 ? `<button class="tile-ban" data-act="ban" data-id="${b.id}" title="В бан" aria-label="Забанить ${b.ru}">${icon('ban')}</button>` : ''}
  </article>`;
}

function recommendations(list,kind,title,note) {
  return `<section class="rank-panel panel ${kind}">
    <div class="rank-title"><h2>${icon(kind === 'bans' ? 'ban' : 'swords')}${title}</h2><p>${note}</p></div>
    <div class="rank-grid">${list.slice(0,10).map((row,i) => fighterTile(row.b,row,i)).join('')}</div>
  </section>`;
}
function inlineRoster() {
  return `<section class="panel inline-roster" id="inline-roster">
    <div class="roster-header"><h2>Все бойцы <span id="roster-count"></span></h2>
      <div class="filter-bar"><label class="search-box">${icon('search')}<input type="search" id="roster-query" placeholder="Имя RU / EN" aria-label="Поиск по всем бойцам" autocomplete="off"></label>
      <select id="roster-group" aria-label="Редкость"><option value="">Все редкости</option>
      ${Object.entries(rarities).map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select></div></div>
    <div id="roster-results"></div>
  </section>`;
}
function filterRoster() {
  const q = normalize(rosterQuery);
  const list = roster.filter(b => (!rosterGroup || rosterGroup === groupOf(b)) && matches(b,q));
  const groups = Object.entries(rarities).map(([group,label]) => {
    const members = list.filter(b => groupOf(b) === group);
    return members.length ? `<div class="rarity-group ${group}"><h3>${label}</h3>
      <div class="fighter-grid">${members.map(b=>fighterTile(b)).join('')}</div></div>` : '';
  });
  document.getElementById('roster-count').textContent = list.length;
  document.getElementById('roster-results').innerHTML = list.length ? groups.join('') :
    '<p class="no-results">Нет совпадений. <button class="light-button" data-act="clearRoster">Очистить фильтры</button></p>';
}
function draft() {
  const done = state.picks.length === 6;
  // Keep the sixth decision available for review after the last pick.
  picks = pickRanks(done ? {...state,picks:state.picks.slice(0,5)} : state);
  bans = banRanks(state);
  const banNote = bans.opener ?
    `${state.picks.length ? 'Наш первый пик' : 'Оставь для первого пика'} · <b>${bans.opener.ru}</b>` :
    'Для нашей команды · сильные первые пики соперника';
  const pickNote = done ? 'Рекомендации перед шестым пиком' :
    `Ход ${state.picks.length+1}/6 · <b class="${ink(cursorTeam())}">${cursorTeam() === 'us' ? 'Моя команда' : 'Варианты соперника'}</b>`;
  return `${board(maps.get(state.map))}${toolsBar()}
    <div class="draft-stack" id="draft-lists">
      ${recommendations(bans.list,'bans','Топ-10 банов',banNote)}
      ${recommendations(picks,'picks','Топ-10 пиков',pickNote)}
      ${inlineRoster()}
    </div>`;
}
function render() {
  const current = step(state);
  document.body.classList.toggle('in-draft',current === 3);
  if (current === 3 && state.bans[banSide].length === 3 && state.bans[other(banSide)].length < 3) banSide = other(banSide);
  workspace.innerHTML = progress(current) + (current < 3 ? setup(current) : draft());
  if (current === 3) {
    const query = document.getElementById('roster-query'), group = document.getElementById('roster-group');
    query.value = rosterQuery;
    group.value = rosterGroup;
    query.oninput = () => {rosterQuery = query.value; filterRoster();};
    group.onchange = () => {rosterGroup = group.value; filterRoster();};
    filterRoster();
  }
}
function modal(title,html) {
  document.getElementById('dialog-title').textContent = title;
  dialogBody.innerHTML = html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
const link = (url,title) => `<a class="data-link" href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>`;
function head(b) {
  return `<div class="profile-head">${avatar(b)}<div><strong>${b.ru} ${rating(b)}</strong>
    <p>${b.name} · ${b.roles.map(r => roles[r]).join(' / ')}</p></div></div>`;
}
function mechanism(b) {
  if (!b.profile) return '';
  return `<p class="profile-note">${b.profile} ${link(b.source,'Supercell')}</p>`;
}
function mapNote(b, m) {
  const advantage = m.rankedAdvantage[b.id];
  const index = m.leaders.indexOf(b.id);
  if (Number.isFinite(advantage)) return `Винрейт относительно среднего на карте ${advantage > 0 ? '+' : ''}${fmt.format(advantage)} п. п.`;
  if (index >= 0) return `№${index + 1} среди лидеров SeeMeta на этой карте.`;
  return 'Оценка карты основана на расположении укрытий и линий.';
}
function why(row) {
  const {b, rule, duels} = row;
  const m = maps.get(state.map);
  const meters = Object.entries(row.weights).filter(([,w]) => w > 0).map(([name,w]) => {
    const value = row.parts[name];
    return `<div class="meter"><span>${parts[name]} · ${w}%</span><span class="track"><i style="width:${value}%"></i></span><b>${scoreText(value)}</b></div>`;
  }).join('');
  const battles = duels.map(d => {
    const {record,modeStats,enemy} = d;
    let text;
    if (record) {
      const stats = modeStats || record;
      const rate = record.winner === b.id ? stats.winRate : 100 - stats.winRate;
      const scope = modeStats ? modes.get(m.mode).name : 'Все режимы';
      text = `${link(record.source,record.bracket)} · ${scope}. Победы команды с этим бойцом — ${fmt.format(rate)}% из ${fmt.format(stats.games)} боёв.`;
    } else {
      text = d.direct ? 'Пример контрпика из гайда Bobby.' : 'Оценка по боевым ролям и способностям.';
    }
    return `<p class="profile-note"><b>${b.ru} vs ${enemy.ru} · ${scoreText(d.value)} / 100</b><br>${text}</p>`;
  }).join('');
  const seconds = rule.seconds;
  const stamp = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2,'0');
  const banRate = m.banRates[b.id];
  const order = pickOrder(state.first);
  const turn = Math.min(state.picks.length,order.length-1);
  const pairs = !row.ban && state.picks.filter((id,i) => i < turn && order[i] === order[turn]
    && (SYNERGIES[b.id]?.includes(id) || SYNERGIES[id]?.includes(b.id)));
  modal(`${row.ban ? 'Бан' : 'Пик'} · ${scoreText(row.score)} из 100`, `${head(b)}
    <div class="reason"><p>${rule.text}</p>${link(guideUrl(rule),'Bobby · часть '+rule.part+' · '+stamp)}</div>
    ${mechanism(b)}
    <h3 class="dialog-sub">Из чего складывается балл</h3>
    <p class="muted">Слева вес фактора, справа его оценка по шкале от 0 до 100.</p>
    <div class="meters">${meters}</div>
    <p class="profile-note"><b>${m.ru}</b> · ${mapNote(b,m)} ${row.ban && banRate != null ? `Банят в ${fmt.format(banRate)}% боёв.` : ''} ${link(m.source,'Данные карты')}</p>
    ${pairs?.length ? `<p class="profile-note">Связка с союзником · ${pairs.map(id => fighters.get(id).ru).join(', ')}</p>` : ''}
    ${battles ? `<h3 class="dialog-sub">${row.ban ? 'Угроза нашему первому пику' : 'Против выбранных бойцов'}</h3>${battles}` : ''}`);
}
function profile(b, fromCatalog) {
  const top = [...maps.values()].filter(m => m.leaders.includes(b.id)).sort((a,c) => a.leaders.indexOf(b.id)-c.leaders.indexOf(b.id));
  const guideRoles = Object.entries(roles).filter(([id]) => GUIDE_PROFILES[id]?.includes(b.id)).map(([,v]) => v);
  if (GUIDE_PROFILES.spaceMaker.includes(b.id)) guideRoles.push('Давление');
  modal('Боец',`${head(b)}${mechanism(b)}
    ${b.rankedSample === false ? `<p class="hint">В выборке Ranked пока нет боёв. Доступен ручной ввод. ${link(b.rankedSampleSource,'Brawl Planet')}</p>` : ''}
    ${guideRoles.length ? `<p class="profile-note">Роли по Bobby · ${guideRoles.join(' / ')}</p>` : ''}
    ${state.map ? `<p class="reason"><b>${maps.get(state.map).ru}</b> · ${mapNote(b,maps.get(state.map))}</p>` : ''}
    ${top.length ? `<h3 class="dialog-sub">В топ-8 на картах</h3>${top.map(m => `<p class="profile-note">№${m.leaders.indexOf(b.id)+1} · ${m.ru} · ${modes.get(m.mode).name}</p>`).join('')}` : ''}
    ${fromCatalog ? '<button class="sub-button" data-act="catalogBack">К списку бойцов</button>' : ''}`);
}
function mapStats() {
  const m = maps.get(state.map);
  modal(m.ru + ' · ' + m.name,`<div class="map-stats"><img src="${mapImage(m)}" alt="${m.ru}"><div>
    <p>${m.note}</p><p class="profile-note">${fmt.format(m.sample)} рейтинговых боёв на карте. ${link(m.source,'Источник')}</p></div></div>
    <h3 class="dialog-sub">Лидеры карты до начала драфта</h3>
    <div class="rec-list">${m.leaders.map((id,i) => {
      const b = fighters.get(id);
      return `<div class="rec"><span class="place">${i+1}</span>${avatar(b)}<div class="rec-copy"><b>${b.ru}</b><small>${mapNote(b,m)}</small></div>${rating(b)}</div>`;
    }).join('')}</div>`);
}
function sources() {
  const urls = [
    [guideUrl({part:1,seconds:0}), 'Bobby · часть 1','Роли, цели режимов, порядок пиков и примеры составов.'],
    [guideUrl({part:2,seconds:0}), 'Bobby · часть 2','Баны за обе стороны и разбор боевых ролей.'],
    [ASH_SOURCE.url,'AshBS · 14 ноября 2026','Тир-лист из шести уровней. Внутри уровня бойцы получают одинаковый балл.'],
    ['./assets/ui/ash-november.webp','Открыть оригинал тир-листа', '109 бойцов со звёздами AshBS.'],
    [MAP_SOURCES.ranked,'Brawl Time Ninja · Ranked','Преимущество по винрейту на 23 картах и частота банов.'],
    [MAP_SOURCES.additional,'SeeMeta · Живописный утёс','На этой карте используем место в топ-8 и особенности местности.'],
    ['https://brawlzone.net/ranked','BrawlZone · сезон 51','Ротация из шести режимов по четыре карты.'],
    ['https://draftmeta.com/games/brawl-stars/brawlers','DraftMeta · Masters+','800 пар бойцов. Для отдельных режимов есть своя выборка.'],
    ['https://brawllab.gg/','BrawlLab · Ranked','29 дополнительных пар бойцов.'],
    ['https://www.brawlpick.app/','BrawlPick','19 пар из смешанной выборки с пониженным весом.'],
    ['https://supercell.com/brawlstars/en/blog/game-updates/release-notes-november-2026/','Supercell · обновления','Механики новых бойцов. В карточках есть ссылки на соответствующие обновления.'],
    ['https://www.brawlplanet.com/powerleague/masters','Brawl Planet','Громожабы доступны вручную. В рейтинговой выборке на дату среза за них нет боёв.'],
    ['https://brawlify.com/brawlers','Brawlify · редкость','Шелли входит в группу редких для удобства выбора.'],
    ['https://powerleagueprodigy.com/plprodigy','PL Prodigy','Пример управления банами правой кнопкой мыши.'],
    ['https://github.com/Brawlify/CDN','Brawlify','Портреты бойцов и схемы карт.'],
    ['https://creators.supercell.com/en/features/fankit','Supercell Fan Kit','Игровые иллюстрации.']
  ];
  const formula = (name,w) => `<p class="profile-note"><b>${name}</b><br>${Object.entries(w).filter(([,percent])=>percent).map(([k,percent]) => `${parts[k]} ${percent}%`).join(' · ')}</p>`;
  modal('Данные и методика',`<p>Срез на 1 декабря 2026 года. Подсказки пересчитываются после каждого хода. Балл от 0 до 100 показывает приоритет выбора в текущем драфте.</p>
    <h3 class="dialog-sub">Пики</h3><p class="profile-note">Итог — сумма оценок, умноженных на их веса. Правила Bobby определяют подходящую роль для номера пика, задачи режима и состава команды. Веса подобраны для этой версии.</p>
    ${formula('Первый пик',weights.open)}${formula('Пики 2–5',weights.middle)}${formula('Шестой пик',weights.last)}
    <p class="profile-note">Для ${MATCHUP_DATA.length} пар учитываем результаты команд. Для остальных используем примеры Bobby и взаимодействие ролей. Оценка против всей тройки складывается из среднего матчапа (80%) и самого трудного (20%).</p>
    <p class="profile-note">Мета даёт по 20 баллов за каждую звезду выше первой. При наличии статистики карты на неё приходится 75% оценки карты, на местность — 25%.</p>
    <h3 class="dialog-sub">Баны</h3><p class="profile-note">Если начинаем мы, лучший доступный первый пик остаётся открытым. Пикер ищет ответы на него и угрозы на шестом ходу. Если начинает соперник, цель — убрать его лучшие открытия.</p>
    ${formula('Мы выбираем первыми',banWeights.us)}${formula('Соперник выбирает первым',banWeights.them)}
    <h3 class="dialog-sub">Источники</h3>${urls.map(([url,name,text])=>`<a class="source-item" href="${url}" target="_blank" rel="noopener noreferrer"><strong>${name}</strong><small>${text}</small></a>`).join('')}
    <p class="profile-note">Независимый фан-проект без одобрения Supercell. ${link('https://supercell.com/en/fan-content-policy/','Правила для фан-контента')}</p>`);
}

const normalize = s => s.toLocaleLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]/g,'');
const aliases = {'shelly':'шели шелли','mr-p':'мистер п мр п','8-bit':'8 бит','r-t':'рт','glowy':'глоуберт glowbert','surge':'сурж сердж','crow':'кроу','rico':'рикошет','ruffs':'раффс','starr-nova':'стар нова','el-primo':'эльпримо','emz':'эмз','larry-lawrie':'ларри лори лоурии'};
const matches = (b,q) => [b.name,b.ru,b.id,aliases[b.id] || ''].some(name => normalize(name).includes(q));
function refreshCatalog() {
  const q = normalize(picker.query);
  const found = roster.filter(b => (!picker.role || b.roles.includes(picker.role) || GUIDE_PROFILES[picker.role]?.includes(b.id)) && matches(b,q));
  const results = document.getElementById('results');
  results.innerHTML = found.length ? `<div class="catalog-grid">${found.map(b => `<button class="catalog-item" data-act="profile" data-id="${b.id}">
    ${avatar(b)}<span><strong>${b.ru}</strong><small>${b.name} · ★${stars.get(b.id)}${b.rankedSample === false ? ' · вручную' : ''}</small></span></button>`).join('')}</div>` :
    '<p class="no-results">Бойцов с таким именем и ролью нет.</p>';
}
function catalog(restore = false) {
  if (!restore) picker = {role:'',query:''};
  const title = 'Все бойцы';
  modal(title,`<div class="filter-bar"><label class="search-box">${icon('search')}<input id="query" type="search" aria-label="Поиск бойца" placeholder="Имя RU / EN" autocomplete="off"></label>
    <select id="role" aria-label="Фильтр ролей"><option value="">Все роли</option>${Object.entries(roles).map(([id,r]) => `<option value="${id}">${r}</option>`).join('')}</select></div>
    <div id="results"></div>`);
  const query = document.getElementById('query'), role = document.getElementById('role');
  query.value = picker.query;
  role.value = picker.role;
  query.oninput = () => {picker.query = query.value; refreshCatalog();};
  role.onchange = () => {picker.role = role.value; refreshCatalog();};
  query.onkeydown = e => {
    if (e.key === 'Enter') document.querySelector('#results .catalog-item')?.click();
  };
  refreshCatalog();
  if (matchMedia('(pointer: fine)').matches) query.focus();
}

function save() {
  try { localStorage.setItem(key,JSON.stringify(events)); } catch { /* Private browsing can restrict storage. */ }
}
let notification;
function notify(text) {
  const bar = document.getElementById('announcement');
  clearTimeout(notification);
  bar.textContent = text;
  if (text) notification = setTimeout(() => {bar.textContent = '';},2400);
}
function move(type,id,team) {
  const event = {type,id,team};
  const next = advance(state,event);
  if (next === state) {
    if (state.picks.includes(id)) return notify('Этот боец уже выбран.');
    if (type === 'ban') return notify(state.bans[team].length === 3 ? 'У этой команды три бана. Сними один в составе команды.' : 'Этот бан уже записан.');
    if (type === 'pick') return notify(state.picks.length === 6 ? 'Драфт завершён. Нажми «Назад», чтобы изменить пик.' : 'У этого бойца есть бан. Его можно снять в составе команды.');
    return;
  }
  const inDraft = step(state) === 3;
  const previousSide = banSide;
  const who = type === 'pick' ? cursorTeam() : team;
  state = next;
  events.push(event);
  if (dialog.open) dialog.close();
  save();
  if (type === 'unban') banSide = team;
  render();
  if (inDraft) {
    const action = type === 'ban' ? 'Бан' : type === 'pick' ? 'Пик '+state.picks.length : 'Бан снят';
    const change = type === 'ban' && previousSide !== banSide ? `. Следующий бан · ${sideName(banSide)}` : '';
    notify(`${action} · ${sideName(who)} · ${fighters.get(id).ru}${change}`);
    if (type === 'pick' && state.picks.length === 6) workspace.scrollIntoView();
    return;
  }
  workspace.focus({preventScroll:true});
  if (state.map || matchMedia('(max-width:760px)').matches) workspace.scrollIntoView();
}
function rewind(count) {
  if (dialog.open) dialog.close();
  const undone = events[count];
  ({state,events} = replay(events.slice(0,Math.max(count,0))));
  if (!state.map) {
    banSide = 'us';
    rosterQuery = '';
    rosterGroup = '';
    notify('');
  } else {
    if (undone.team) banSide = undone.team;
    notify('Отменено · ' + fighters.get(undone.id).ru);
  }
  save();
  render();
  workspace.focus({preventScroll:true});
  if (count === 0) window.scrollTo(0,0);
  else if (!state.map) workspace.scrollIntoView();
}
function focusSearch() {
  document.getElementById('inline-roster').scrollIntoView();
  const field = document.getElementById('roster-query');
  field.focus({preventScroll:true});
  field.select();
}
document.addEventListener('contextmenu', e => {
  const tile = e.target.closest('[data-fighter]');
  if (!tile) return;
  e.preventDefault();
  move('ban',tile.dataset.fighter,banSide);
});
document.addEventListener('keydown', e => {
  if (!state.map || dialog.open || e.key !== '/' || e.target.matches('input,select')) return;
  e.preventDefault();
  focusSearch();
});
document.addEventListener('click', e => {
  const button = e.target.closest('button[data-act]');
  if (!button) return;
  const {act,id,team,index,kind} = button.dataset;
  switch (act) {
    case 'reset': return rewind(0);
    case 'rewind': return rewind(Number(index));
    case 'undo': return rewind(events.length - 1);
    case 'draft': return workspace.focus();
    case 'close': return dialog.close();
    case 'catalog': return catalog();
    case 'catalogBack': return catalog(true);
    case 'sources': return sources();
    case 'find': return focusSearch();
    case 'draftTop': return workspace.scrollIntoView();
    case 'clearRoster':
      rosterQuery = rosterGroup = '';
      render();
      return focusSearch();
    case 'banTeam':
      if (state.bans[team].length === 3) return notify('Три бана заполнены. Нажми × рядом с бойцом в составе команды.');
      banSide = team;
      button.parentElement.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item === button)));
      return;
    case 'ban': return move('ban',id,banSide);
    case 'profile': return profile(fighters.get(id),button.classList.contains('catalog-item'));
    case 'mapStats': return mapStats();
    case 'why': return why((kind === 'ban' ? bans.list : picks).find(r => r.b.id === id));
    default: move(act,id,team);
  }
});
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
render();
