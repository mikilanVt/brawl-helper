import {ranked, fighters, maps, stars, used, other, pickOrder, chosenBy} from './draft.mjs';
import {GUIDE_RULES, GUIDE_PROFILES, GUIDE_EXAMPLES, COUNTERS, SYNERGIES} from './data/guide.mjs';
import {MATCHUP_DATA} from './data/matchups.mjs';

const clamp = (n, min = 0, max = 100) => Math.min(max, Math.max(min, n));
const has = (b, group) => Boolean(GUIDE_PROFILES[group]?.includes(b.id) || b.roles.includes(group) || b.traits.includes(group));
const mobile = b => has(b, 'spaceMaker') || has(b, 'assassin') || has(b, 'mobility');
const diver = b => has(b, 'spaceMaker') || has(b, 'assassin');
const rangedSummoner = b => ['mr-p','eve','vince','najia'].includes(b.id);
const passive = map => ['knockout','bounty'].includes(map.mode);
const pairs = new Map();
for (const record of MATCHUP_DATA) {
  pairs.set([record.winner,record.loser].sort().join('/'), record);
}

export const weights = {
  open: {guide: 53, matchup: 0, map: 32, meta: 15, team: 0},
  middle: {guide: 43, matchup: 27, map: 16, meta: 9, team: 5},
  last: {guide: 40, matchup: 35, map: 13, meta: 7, team: 5}
};
export const banWeights = {
  them: {guide: 52, map: 27, meta: 13, frequency: 8},
  us: {guide: 42, matchup: 24, map: 18, meta: 10, frequency: 6}
};
const pickWeights = n => n === 1 ? weights.open : n === 6 ? weights.last : weights.middle;
const weighted = (values, w) => Object.keys(w).reduce((sum, key) => sum + values[key] * w[key] / 100, 0);
const dot = (part, seconds) => 'https://www.youtube.com/watch?v=' + (part === 1 ? 'Vn13u4Uggqc' : 'XHp3r_D9rAA') + '&t=' + seconds + 's';
export const guideUrl = rule => dot(rule.part, rule.seconds);

function terrain(b, m) {
  const on = t => m.tags.includes(t);
  let score = 50;
  if (on('open')) {
    if (has(b, 'sniper')) score += 21;
    if (has(b, 'tank') && !mobile(b)) score -= 15;
  }
  if (on('walls')) {
    if (has(b, 'thrower') || has(b, 'bounce')) score += 20;
    if (has(b, 'wallBreak')) score += 10;
  }
  if (on('bush') && (has(b, 'bushScout') || diver(b) || has(b, 'tank'))) score += 12;
  if (on('chokes') && (has(b, 'pierce') || has(b, 'control'))) score += 12;
  if (on('water') && has(b, 'water')) score += 16;
  if (on('lanes') && has(b, 'sniper')) score += 6;
  return clamp(score);
}
function mapScore(b, map) {
  const geo = terrain(b, map);
  const advantage = map.rankedAdvantage?.[b.id];
  if (Number.isFinite(advantage)) return clamp(0.75 * clamp(50 + 4.5 * advantage) + 0.25 * geo);
  const i = map.leaders.indexOf(b.id);
  return i < 0 ? geo : clamp(0.75 * (92 - i * 4) + 0.25 * geo);
}
const metaScore = b => stars.has(b.id) ? (stars.get(b.id) - 1) * 20 : 50;

function archetypeEdge(a, b) {
  let edge = 0;
  if (has(a, 'antiTank') && (has(b, 'tank') || diver(b))) edge += 21;
  if (diver(a) && (has(b, 'sniper') || has(b, 'thrower'))) edge += 23;
  if (has(a, 'tank') && diver(b)) edge += 16;
  if (has(a, 'thrower') && has(b, 'control') && !mobile(b)) edge += 12;
  if (has(a, 'control') && has(b, 'antiTank') && !has(b, 'sniper')) edge += 10;
  if (has(a, 'sniper') && has(b, 'antiTank') && !diver(b)) edge += 14;
  if (has(a, 'wallBreak') && has(b, 'thrower')) edge += 9;
  if (has(a, 'pierce') && has(b, 'spawn')) edge += 8;
  if (rangedSummoner(a) && has(b, 'sniper') && !has(b, 'pierce')) edge += 12;
  return Math.min(34, edge);
}
function duel(candidate, enemy, mode) {
  const direct = (COUNTERS[candidate.id]?.includes(enemy.id) ? 1 : 0) - (COUNTERS[enemy.id]?.includes(candidate.id) ? 1 : 0);
  const edge = archetypeEdge(candidate, enemy) - archetypeEdge(enemy, candidate);
  const record = pairs.get([candidate.id,enemy.id].sort().join('/'));
  const modeStats = record?.byMode?.[mode];
  let score = 50 + (direct ? 30 * direct + 0.30 * edge : edge);
  if (record) {
    const sign = record.winner === candidate.id ? 1 : -1;
    const rate = modeStats ? modeStats.winRate : record.winRate;
    const observed = 50 + sign * clamp((rate - 50) * 4, -40, 40);
    // Opposing-team results also reflect maps and teammates. Keep mechanical evidence in the estimate.
    const evidence = record.scope === 'mixed' ? 0.25 : direct ? 0.35 : 0.62;
    score += evidence * (observed - score);
  }
  return {enemy, value: clamp(score), record, modeStats, direct};
}
function roleFit(b, map, n, allies, enemies) {
  const anti = has(b,'antiTank'), flexible = has(b,'flexibleSniper'), sniper = has(b,'sniper');
  const arty = has(b,'thrower'), dive = diver(b);
  const hasAnti = allies.some(x => has(x,'antiTank'));
  const alliedReach = allies.some(x => diver(x) || has(x,'wallBreak'));
  const enemyReach = enemies.some(x => diver(x) || has(x,'wallBreak'));
  let value = 52, rule, detail;
  if (n === 1) {
    if (passive(map)) {
      rule = GUIDE_RULES.passiveOpen;
      value = has(b,'passiveOpener') ? 96 : flexible ? 86 : sniper ? 57 : has(b,'control') ? 52 : 38;
      if (rangedSummoner(b)) value = Math.max(value, 74);
    } else {
      rule = GUIDE_RULES.aggroOpen;
      value = anti ? 88 : has(b,'control') ? 61 : 43;
    }
    if (arty && !anti) value -= 14;
  } else if (n <= 3) {
    if (passive(map)) {
      rule = GUIDE_RULES.passiveReply;
      value = has(b,'passiveReply') ? 91 : flexible ? 82 : sniper ? 76 : has(b,'control') ? 65 : 48;
      if (rangedSummoner(b)) value = Math.max(value, 75);
    } else {
      rule = GUIDE_RULES.aggroReply;
      value = anti && !hasAnti ? 89 : has(b,'aggroReply') ? 77 : has(b,'control') ? 75 : 55;
      if (hasAnti && dive && !enemies.some(x => has(x,'antiTank'))) value += 18;
    }
    if (arty && !anti && !allies.some(x => has(x,'antiTank'))) value -= 10;
  } else if (n <= 5) {
    rule = GUIDE_RULES.fill;
    value = 63;
    if (!hasAnti && anti && !passive(map)) value += 19;
    if (!alliedReach && (dive || has(b,'wallBreak')) && map.tags.includes('walls')) {
      value += 19; rule = GUIDE_RULES.denyLast;
    }
    if (passive(map) && sniper && !allies.some(x => has(x,'sniper'))) value += 16;
    if (arty && map.tags.includes('walls') && !enemyReach && hasAnti) {value += 14; rule = GUIDE_RULES.throwerCover;}
    if (arty && enemyReach && !hasAnti) value -= 14;
  } else {
    rule = GUIDE_RULES.last;
    value = 60;
    if (arty && map.tags.includes('walls') && !enemyReach) {value += 29; rule = GUIDE_RULES.thrower;}
    if (arty && enemyReach) value -= 17;
    if (sniper && map.tags.includes('open') && !enemies.some(diver)) value += 18;
    if (dive && enemies.some(x => has(x,'sniper') || has(x,'thrower')) && !enemies.some(x => has(x,'antiTank'))) value += 27;
    if (has(b,'tank') && enemies.some(diver) && !enemies.some(x => has(x,'antiTank'))) value += 22;
    if (anti && enemies.some(x => has(x,'tank') || diver(x))) value += 20;
  }
  if (map.mode === 'heist') {
    if (has(b,'safeDamage')) {value += allies.some(x => has(x,'safeDamage')) ? 7 : 17; detail = GUIDE_RULES.heist;}
    else if (allies.length >= 2 && !allies.some(x => has(x,'safeDamage'))) value -= 20;
    if (enemies.some(x => x.id === 'chuck') && ['crow','colette','nita','8-bit'].includes(b.id)) {value += 17; detail = GUIDE_RULES.chuckRace;}
  } else if (map.mode === 'hot-zone' && (has(b,'zoneHold') || has(b,'sustain'))) {value += 11; detail = GUIDE_RULES.zone;}
  else if (map.mode === 'brawl-ball' && (has(b,'wallBreak') || dive || has(b,'peel'))) {value += 7; detail = GUIDE_RULES.ball;}
  else if (map.mode === 'gem-grab' && has(b,'gemSteal') && n > 1) {value += 10; detail = GUIDE_RULES.gem;}
  else if (map.mode === 'bounty' && n > 1 && has(b,'blueStar')) {value += 8; detail = GUIDE_RULES.bounty;}
  else if (map.mode === 'knockout' && has(b,'knockoutHyper')) {value += 8; detail = GUIDE_RULES.knockout;}
  const example = GUIDE_EXAMPLES.find(e => e.map === map.id && e.turn === n && e.recommend.includes(b.id)
    && (e.allies || []).every(id => allies.some(x => x.id === id)) && (e.enemies || []).every(id => enemies.some(x => x.id === id)));
  if (example) return {value: 100, rule: example};
  return {value: clamp(value), rule: detail || rule};
}
function teamFit(b, allies) {
  if (!allies.length) return 50;
  let value = 52;
  if (allies.some(a => SYNERGIES[b.id]?.includes(a.id) || SYNERGIES[a.id]?.includes(b.id))) value += 32;
  if (has(b,'support') && allies.some(a => has(a,'tank') || has(a,'damage'))) value += 12;
  if (has(b,'antiTank') && allies.some(a => has(a,'thrower') || has(a,'sniper'))) value += 11;
  if (allies.every(a => a.roles[0] === b.roles[0])) value -= 12 * allies.length;
  return clamp(value);
}

function evaluate(b, map, n, allies, enemies) {
  const guide = roleFit(b,map,n,allies,enemies);
  const duels = enemies.map(e => duel(b,e,map.mode)).sort((a,c) => c.value - a.value);
  const mean = duels.length ? duels.reduce((s,d) => s + d.value, 0) / duels.length : 50;
  const matchup = duels.length ? 0.8 * mean + 0.2 * duels.at(-1).value : 50;
  const parts = {guide: guide.value, matchup, map: mapScore(b,map), meta: metaScore(b), team: teamFit(b,allies)};
  const w = pickWeights(n);
  return {b, score: weighted(parts,w), parts, weights: w, rule: guide.rule, duels};
}
const ordered = list => list.sort((a,b) => b.score - a.score || a.b.name.localeCompare(b.b.name,'en'));
export function pickRanks(state) {
  if (!state.map || state.picks.length >= 6) return [];
  const n = state.picks.length + 1, side = pickOrder(state.first)[n - 1], map = maps.get(state.map);
  const allies = chosenBy(state,side).map(id => fighters.get(id));
  const enemies = chosenBy(state,other(side)).map(id => fighters.get(id));
  const gone = used(state);
  return ordered(ranked.filter(b => !gone.has(b.id)).map(b => evaluate(b,map,n,allies,enemies)));
}

export function banRanks(state) {
  if (!state.map) return {list: [], opener: null};
  const map = maps.get(state.map);
  const gone = new Set([...state.bans.us, ...state.bans.them]);
  const openers = ordered(ranked.filter(b => !gone.has(b.id)).map(b => evaluate(b,map,1,[],[])));
  const opener = state.first === 'us' ? openers[0]?.b : null;
  const list = [];
  for (const opening of openers) {
    const b = opening.b;
    if (opener?.id === b.id) continue;
    const side = opener ? 'first' : 'second';
    const example = GUIDE_EXAMPLES.find(e => e.map === map.id && e.bansFor === side && e.recommend.includes(b.id));
    const rate = map.banRates?.[b.id];
    const pressure = Number.isFinite(rate) ? clamp(45 + rate * 0.85) : 50;
    const w = banWeights[state.first];
    let parts, rule, clash;
    if (!opener) {
      parts = {guide: clamp(opening.parts.guide + (example ? 16 : 0)), map: opening.parts.map, meta: opening.parts.meta, frequency: pressure};
      rule = example || GUIDE_RULES.banEnemyFirst;
    } else {
      clash = duel(b,opener,map.mode);
      const response = roleFit(b,map,2,[],[opener]).value;
      let late = 48;
      if (map.tags.includes('walls') && (has(b,'wallThreat') || has(b,'thrower'))) late = 84;
      if (diver(b) && (has(opener,'sniper') || has(opener,'thrower'))) late = 85;
      if (has(b,'safeDamage') && map.mode === 'heist') late += 12;
      parts = {guide: clamp(Math.max(response,late) + (example ? 18 : 0)), matchup: clash.value, map: opening.parts.map, meta: opening.parts.meta, frequency: pressure};
      rule = example || (late > response ? GUIDE_RULES.banLast : GUIDE_RULES.banReply);
    }
    list.push({b, parts, weights: w, score: weighted(parts,w), rule, duels: clash ? [clash] : [], ban: true});
  }
  return {opener, list: ordered(list)};
}
