import {BRAWLERS} from './data/roster.mjs';
import {MAPS, MODES} from './data/maps.mjs';
import {ASH_TIERS} from './data/meta.mjs';

export const fighters = new Map(BRAWLERS.map(b => [b.id, b]));
export const ranked = BRAWLERS.filter(b => b.ranked !== false && b.rankedSample !== false);
export const maps = new Map(MAPS.map(m => [m.id, m]));
export const modes = new Map(MODES.map(m => [m.id, m]));
export const stars = new Map(Object.entries(ASH_TIERS).flatMap(([n, ids]) => ids.map(id => [id, Number(n)])));
export const teams = {us: 'Моя команда', them: 'Противники'};
export const other = side => side === 'us' ? 'them' : 'us';
export const pickOrder = first => [first, other(first), other(first), first, first, other(first)];
export const initial = () => ({first: null, mode: null, map: null, bans: {us: [], them: []}, picking: false, picks: []});
export const used = s => new Set([...s.bans.us, ...s.bans.them, ...s.picks]);
export const step = s => !s.first ? 0 : !s.mode ? 1 : !s.map ? 2 : 3;
export const chosenBy = (s, side) => s.picks.filter((_, n) => pickOrder(s.first)[n] === side);

// Replay also validates restored sessions. Invalid moves leave the prior state unchanged.
export function advance(s, event) {
  if (!event || typeof event !== 'object') return s;
  const {type, id, team} = event;
  switch (type) {
    case 'side': return !s.first && (id === 'us' || id === 'them') ? {...s, first: id} : s;
    case 'mode': return s.first && !s.mode && modes.has(id) ? {...s, mode: id} : s;
    case 'map': return s.mode && !s.map && maps.get(id)?.mode === s.mode ? {...s, map: id} : s;
    case 'start': return s.map && !s.picking ? {...s, picking: true} : s;
  }
  const b = fighters.get(id);
  if (!s.map || !b || b.ranked === false) return s;
  if (type === 'pick') {
    return s.picking && s.picks.length < 6 && !used(s).has(id) ? {...s, picks: [...s.picks, id]} : s;
  }
  if (s.picking || (team !== 'us' && team !== 'them')) return s;
  const list = s.bans[team];
  if (type === 'ban' && list.length < 3 && !list.includes(id)) {
    return {...s, bans: {...s.bans, [team]: [...list, id]}};
  }
  if (type === 'unban' && list.includes(id)) {
    return {...s, bans: {...s.bans, [team]: list.filter(x => x !== id)}};
  }
  return s;
}
export function replay(events) {
  let state = initial();
  const valid = [];
  if (Array.isArray(events)) {
    for (const event of events) {
      const next = advance(state, event);
      if (next === state) break;
      state = next;
      valid.push(event);
    }
  }
  return {state, events: valid};
}
